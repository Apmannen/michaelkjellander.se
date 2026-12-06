import type { Metadata } from 'next';
import { Source_Serif_4, Nunito } from 'next/font/google';
import './globals.css';

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-source-serif-single',
});
const nunito = Nunito({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-nunito-single',
});

export const metadata: Metadata = {
  title: 'Michael Kjellander',
  description: 'Min hemsida där jag postar inlägg om lite allt möjligt',
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : undefined,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang='sv'
      className={`${sourceSerif.variable} ${nunito.variable} h-full antialiased`}
    >
      {/* TODO: remove */}
      <head>
        <link rel='preconnect' href='https://fonts.googleapis.com'></link>
        <link
          rel='preconnect'
          href='https://fonts.gstatic.com'
          crossOrigin='anonymous'
        ></link>
        <link
          href='https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wght@0,100..900;1,100..900&display=swap'
          rel='stylesheet'
        ></link>
      </head>
      <body className={`font-source-serif min-h-full`}>{children}</body>
    </html>
  );
}
