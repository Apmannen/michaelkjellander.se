import 'server-only';

import { Article } from '@/components/articles/Article';
import { MainShell } from '@/components/shells/MainShell';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { ArticleSkeleton } from '@/components/skeletons/ArticleSkeleton';
import { Suspense } from 'react';
import { Metadata } from 'next';
import { paths } from '@/lib/paths';
import { metaUtils } from '@/lib/metaUtils';
import { storage } from '@/lib/db/storage';

type Params = { sectionSlug: string; postSlug: string };
type Props = {
  params: Promise<{ sectionSlug: string; postSlug: string }>;
};

const getData = async ({ sectionSlug, postSlug }: Params) => {
  const articles = await db.articles({ slug: postSlug });
  const article = articles.find(
    (a) => a.tags?.at(0)?.slug === sectionSlug && a.slug === postSlug,
  );
  if (!article) {
    return undefined;
  }
  return { article };
};

export async function generateMetadata({ params }: Props) {
  const awaitedParams = await params;
  const article = (await getData(awaitedParams))?.article;
  if (!article) {
    return metaUtils.createNotFoundMetadata();
  }

  const metaImageUrl = article.cover_image
    ? storage.getPublicUrl(article.cover_image.path)
    : undefined;

  const title = metaUtils.createPageTitle([
    article.title,
    article.tags.at(0)?.singular_name || article.tags.at(0)?.name,
  ]);
  const description = article.intro || article.body.at(0)?.text;

  const metadata: Metadata = {
    title,
    description,
    alternates: {
      canonical: paths.article(article),
    },
    openGraph: {
      type: 'article',
      url: paths.article(article),
      title: article.title,
      description,
      siteName: 'Michael Kjellander',
      locale: 'sv_SE',
      publishedTime: article.published_at ?? undefined,
      modifiedTime: article.revised_at ?? undefined,
      authors: ['Michael Kjellander'],
      section: article.tags.at(0)?.name,
      tags: article.tags.map((tag) => tag.name),
      images: metaImageUrl
        ? [{ url: metaImageUrl, alt: article.title }]
        : undefined,
    },
    twitter: {
      card: metaImageUrl ? 'summary_large_image' : 'summary',
      title: article.title,
      description,
      images: metaImageUrl ? [metaImageUrl] : undefined,
    },
  };
  return metadata;
}

export default async function Page({ params }: Props) {
  return (
    <MainShell>
      <div className='max-w-content mx-auto'>
        <Suspense fallback={<ArticleSkeleton />}>
          <SuspensePage params={params} />
        </Suspense>
      </div>
    </MainShell>
  );
}

const SuspensePage = async ({ params }: Props) => {
  const { sectionSlug, postSlug } = await params;

  const article = (await getData({ sectionSlug, postSlug }))?.article;
  if (!article) {
    return notFound();
  }

  return <Article article={article} />;
};
