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

  const metaImageUrl = '';
  const metadata: Metadata = {
    title: `${article.title} - ${article.tags.at(0)?.singular_name || article.tags.at(0)?.name} - michaelkjellander.se`,
    description: article.body.at(0)?.text,
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_SITE_URL}${paths.article(article)}`,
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
