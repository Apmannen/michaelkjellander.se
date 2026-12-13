import {
  type Body,
  type BodyBlock,
  type BodyFeature,
  ICON_PLACEHOLDER,
  newBlockId,
  parseBody,
} from '@/lib/body';
import { RATING_MAX } from '@/lib/rating';

// Blocks copied from a body editor, so they can be pasted with their marks
// and widgets into another one.
const BODY_TYPE = 'application/x-cms-body+json';

// Not every browser keeps custom clipboard types, so the blocks are also
// stored in an attribute of the copied HTML.
const HTML_ATTRIBUTE = 'data-cms-body';

const escapeHtml = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

// How a block reads as plain text, e.g. when pasted into another program.
const blockText = (block: BodyBlock): string => {
  switch (block.type) {
    case 'paragraph':
    case 'heading':
      return block.text.replaceAll(ICON_PLACEHOLDER, '').trim();
    case 'quote':
      return block.author
        ? `”${block.text}” – ${block.author}`
        : `”${block.text}”`;
    case 'list':
      return block.items.map((item) => `• ${item.text}`).join('\n');
    case 'image':
      return block.caption ?? block.alt;
    case 'rating':
      return [
        block.title,
        block.rating !== undefined
          ? `${block.rating}/${RATING_MAX}`
          : undefined,
        ...(block.pros ?? []).map((line) => `+ ${line}`),
        ...(block.cons ?? []).map((line) => `− ${line}`),
      ]
        .filter((line) => !!line)
        .join('\n');
    case 'divider':
      return '―';
  }
};

const blockHtml = (block: BodyBlock) => {
  const text = escapeHtml(blockText(block)).replaceAll('\n', '<br>');
  switch (block.type) {
    case 'heading':
      return `<h${block.level + 1}>${text}</h${block.level + 1}>`;
    case 'quote':
      return `<blockquote>${text}</blockquote>`;
    case 'list':
      return `<ul>${block.items
        .map((item) => `<li>${escapeHtml(item.text)}</li>`)
        .join('')}</ul>`;
    case 'divider':
      return '<hr>';
    default:
      return `<p>${text}</p>`;
  }
};

// Empty paragraphs are only room to type in, so they aren't copied.
const copiedBlocks = (blocks: Body) =>
  blocks.filter((block) => block.type !== 'paragraph' || !!block.text.trim());

export const toPlainText = (blocks: Body) =>
  copiedBlocks(blocks)
    .map(blockText)
    .filter((text) => !!text)
    .join('\n\n');

export const writeBlocks = (data: DataTransfer, blocks: Body) => {
  const copied = copiedBlocks(blocks);
  const json = JSON.stringify(copied);
  data.setData('text/plain', toPlainText(copied));
  data.setData(BODY_TYPE, json);
  data.setData(
    'text/html',
    `<div ${HTML_ATTRIBUTE}="${escapeHtml(json)}">${copied
      .map(blockHtml)
      .join('')}</div>`,
  );
};

const readJson = (data: DataTransfer) => {
  const json = data.getData(BODY_TYPE);
  if (json) {
    return json;
  }
  const html = data.getData('text/html');
  if (!html.includes(HTML_ATTRIBUTE)) {
    return undefined;
  }
  return (
    new DOMParser()
      .parseFromString(html, 'text/html')
      .querySelector(`[${HTML_ATTRIBUTE}]`)
      ?.getAttribute(HTML_ATTRIBUTE) ?? undefined
  );
};

// The copied blocks, sanitized and limited to the editor's features, or
// undefined if the clipboard has none. Every block gets a new id, so the same
// blocks can be pasted more than once.
export const readBlocks = (
  data: DataTransfer,
  features: readonly BodyFeature[],
): Body | undefined => {
  const json = readJson(data);
  if (!json) {
    return undefined;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return undefined;
  }
  const blocks = parseBody(raw, features).map((block) => ({
    ...block,
    id: newBlockId(),
  }));
  return blocks.length ? blocks : undefined;
};
