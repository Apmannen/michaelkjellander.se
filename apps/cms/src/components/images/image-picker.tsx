'use client';

import { useParams } from 'next/navigation';
import { type DragEvent, useRef, useState, useTransition } from 'react';

import {
  IMAGE_ACCEPT,
  MAX_IMAGE_SIZE,
  type UploadedImage,
  imageUrl,
} from '@/lib/images';

import { uploadImage } from './actions';

// Read in the browser, so the server doesn't need to decode images.
const measureImage = async (file: File) => {
  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    bitmap.close();
    return { width, height };
  } catch {
    return undefined;
  }
};

export function ImagePreview({
  image,
  alt = '',
  className,
}: {
  image: UploadedImage;
  alt?: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Previews in the cms don't need next/image.
    <img
      src={imageUrl(image.path)}
      alt={alt}
      width={image.width}
      height={image.height}
      className={className}
    />
  );
}

// Only drags that carry files from the file system, not dragged text or
// elements on the page.
const hasFiles = (event: DragEvent) =>
  event.dataTransfer.types.includes('Files');

// Uploads the chosen file right away, to the site in the URL. id goes on the
// button, so a <label> can point at it. With droppable, a file can also be
// dragged onto the picker from the file explorer.
export function ImagePicker({
  id,
  value,
  onChange,
  onRemove,
  droppable = false,
}: {
  id?: string;
  value?: UploadedImage;
  onChange: (image: UploadedImage) => void;
  onRemove?: () => void;
  droppable?: boolean;
}) {
  // Read from the URL rather than passed down, since the body editor's image
  // blocks have one too.
  const { site } = useParams<{ site: string }>();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | undefined>(undefined);
  const [isUploading, startUploading] = useTransition();
  // dragenter and dragleave also fire when moving over child elements, so
  // they're counted rather than toggled.
  const dragDepth = useRef(0);
  const [isDragOver, setIsDragOver] = useState(false);

  const upload = (file: File) => {
    setError(undefined);
    if (file.size > MAX_IMAGE_SIZE) {
      setError('Bilden får vara högst 1 MB.');
      return;
    }

    startUploading(async () => {
      const size = await measureImage(file);
      if (!size) {
        setError('Kunde inte läsa bilden.');
        return;
      }

      const formData = new FormData();
      formData.append('file', file);
      try {
        const result = await uploadImage(site, formData);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        onChange({ path: result.path, ...size });
      } catch (error) {
        console.error('uploadImage failed', error);
        setError('Kunde inte ladda upp bilden.');
      }
    });
  };

  const dropHandlers = droppable
    ? {
        onDragEnter: (event: DragEvent) => {
          if (!hasFiles(event)) {
            return;
          }
          event.preventDefault();
          dragDepth.current += 1;
          setIsDragOver(true);
        },
        onDragOver: (event: DragEvent) => {
          if (!hasFiles(event)) {
            return;
          }
          // Required for the element to accept the drop.
          event.preventDefault();
          event.dataTransfer.dropEffect = isUploading ? 'none' : 'copy';
        },
        onDragLeave: (event: DragEvent) => {
          if (!hasFiles(event)) {
            return;
          }
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) {
            setIsDragOver(false);
          }
        },
        onDrop: (event: DragEvent) => {
          if (!hasFiles(event)) {
            return;
          }
          // Keeps the browser from opening the file instead.
          event.preventDefault();
          dragDepth.current = 0;
          setIsDragOver(false);
          if (isUploading) {
            return;
          }
          const files = Array.from(event.dataTransfer.files);
          if (files.length > 1) {
            setError('Släpp en bild i taget.');
            return;
          }
          const file = files[0];
          if (!file) {
            return;
          }
          if (!IMAGE_ACCEPT.split(',').includes(file.type)) {
            setError('Bilden måste vara JPEG, PNG, WebP eller GIF.');
            return;
          }
          upload(file);
        },
      }
    : {};

  return (
    <div
      {...dropHandlers}
      className={
        droppable
          ? `flex flex-col gap-2 rounded-md border-2 border-dashed p-3 transition-colors ${
              isDragOver
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40'
                : 'border-zinc-300 dark:border-zinc-700'
            }`
          : 'flex flex-col gap-2'
      }
    >
      {value && (
        <ImagePreview
          image={value}
          className='h-auto max-h-80 w-auto max-w-full self-start rounded-md border border-zinc-200 dark:border-zinc-800'
        />
      )}
      <div className='flex flex-wrap items-center gap-2'>
        <button
          id={id}
          type='button'
          onClick={() => input.current?.click()}
          disabled={isUploading}
          className='shrink-0 rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800'
        >
          {isUploading ? 'Laddar upp…' : value ? 'Byt bild' : 'Välj bild'}
        </button>
        {value && onRemove && (
          <button
            type='button'
            onClick={onRemove}
            disabled={isUploading}
            className='shrink-0 rounded-md px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-red-400 dark:hover:bg-red-950'
          >
            Ta bort bild
          </button>
        )}
        <span className='text-xs text-zinc-500'>
          {droppable &&
            (isDragOver ? 'Släpp för att ladda upp. ' : 'Eller dra hit en bild. ')}
          JPEG, PNG, WebP eller GIF, högst 1 MB.
        </span>
      </div>
      {error && (
        <p role='alert' className='text-xs text-red-600 dark:text-red-400'>
          {error}
        </p>
      )}
      <input
        ref={input}
        type='file'
        accept={IMAGE_ACCEPT}
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Cleared, so choosing the same file again still triggers a change.
          event.target.value = '';
          if (file) {
            upload(file);
          }
        }}
      />
    </div>
  );
}
