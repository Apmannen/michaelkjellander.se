import { Metadata } from 'next';
import { storage } from '@/lib/db/storage';

const createNotFoundMetadata = (): Metadata => {
  return {
    title: 'Sidan hittades inte - michaelkjellander.se',
    description: 'Sidan du försökte nå finns inte på michaelkjellander.se',
    alternates: { canonical: `${process.env.NEXT_PUBLIC_SITE_URL}/error` },
  };
};

const createMetadata = ({
  description,
  imagePath,
  path,
  titleParts,
}: {
  description?: string;
  imagePath?: string;
  path: string;
  titleParts: (string | undefined)[];
}): Metadata => {
  const title = createPageTitle(titleParts);
  const mainTitle = titleParts.find((part) => part != null);
  const imageUrl = imagePath ? storage.getPublicUrl(imagePath) : undefined;
  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
      title: mainTitle,
      description,
      siteName: 'Michael Kjellander',
      locale: 'sv_SE',
      images: imageUrl ? [{ url: imageUrl, alt: mainTitle }] : undefined,
    },
    twitter: {
      card: imageUrl ? 'summary_large_image' : 'summary',
      title: mainTitle,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
};

const createPageTitle = (parts: (string | undefined)[]) => {
  return [...parts, 'Michael Kjellander']
    .filter((part) => part && part != null)
    .join(' - ');
};

export const metaUtils = {
  createMetadata,
  createNotFoundMetadata,
};
