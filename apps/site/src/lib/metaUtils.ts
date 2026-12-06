import { Metadata } from 'next';

const createNotFoundMetadata = (): Metadata => {
  return {
    title: 'Sidan hittades inte - michaelkjellander.se',
    description: 'Sidan du försökte nå finns inte på michaelkjellander.se',
    alternates: { canonical: `${process.env.NEXT_PUBLIC_SITE_URL}/error` },
  };
};

export const metaUtils = {
  createNotFoundMetadata,
};
