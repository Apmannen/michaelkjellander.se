import { db } from '@/lib/db';
import { paths } from '@/lib/paths';
import { notFound, permanentRedirect } from 'next/navigation';

export const instant = false;

/**
 * Redirects of legacy URLs
 */
export default async function CatchRestPage({
  params,
}: {
  params: Promise<{ paramsArr?: string }>;
}) {
  const paramsArr = (await params).paramsArr;
  const slug = paramsArr?.length ? paramsArr[paramsArr.length - 1] : '';
  if (!slug) {
    return notFound();
  }

  const article = (await db.articles({ slug })).at(0);
  if (article) {
    return permanentRedirect(paths.article(article));
  }
  const tag = (await db.tags({ slug })).at(0);
  if (tag) {
    return permanentRedirect(paths.tag(tag));
  }

  return notFound();
}
