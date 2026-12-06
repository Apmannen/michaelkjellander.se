import { Metadata } from 'next';

const createNotFoundMetadata = (): Metadata => {
  return {
    title: 'Sidan hittades inte - michaelkjellander.se',
    description: 'Sidan du försökte nå finns inte på michaelkjellander.se',
    alternates: { canonical: `${process.env.NEXT_PUBLIC_SITE_URL}/error` },
  };
};

const createPageTitle = (parts: (string | undefined)[]) => {
  return [...parts, 'Michael Kjellander']
    .filter((part) => part && part != null)
    .join(' - ');
};

export const metaUtils = {
  createNotFoundMetadata,
  createPageTitle,
};
