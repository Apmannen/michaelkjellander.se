import { SentenceGuesserGame } from '@/components/games/sentenceGuesser/SentenceGuesserGame';
import { db } from '@/lib/db';
import { metaUtils } from '@/lib/metaUtils';
import { paths } from '@/lib/paths';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

type Props = {
  params: Promise<{ level: string }>;
};
const maxLevel = 50; //TODO: get from DB

const parseLevel = (levelStr: string) => {
  const levelNumber = Number(levelStr);
  if (!levelNumber || isNaN(levelNumber)) {
    return undefined;
  }
  return levelNumber;
};

export async function generateMetadata({ params }: Props) {
  const currentLevel = parseLevel((await params).level);
  if (!currentLevel) {
    return metaUtils.createNotFoundMetadata();
  }
  const metadata = metaUtils.createMetadata({
    path: paths.gameSentenceGuesser(currentLevel),
    titleParts: ['Gissa Meningen', `Nivå ${currentLevel}`],
    description: 'Kul ordspel där du ska lösa ledtrådar och gissa meningen',
  });
  return metadata;
}

export default async function Page({ params }: Props) {
  return (
    <div className='bg-default-main flex min-h-dvh justify-center'>
      <main className='min-h-dvh w-full'>
        <div className='mx-auto max-w-[640px] px-4 sm:px-8'>
          <Suspense
            fallback={<SentenceGuesserGame maxLevelNumber={maxLevel} />}
          >
            <SuspensePage params={params} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

const SuspensePage = async ({ params }: Props) => {
  const { level: levelStr } = await params;
  const levelNumber = parseLevel(levelStr);
  if (!levelNumber) {
    return notFound();
  }

  const level = await db.sentenceGuesserLevel({ level: levelNumber });
  if (!level) {
    return notFound();
  }

  return <SentenceGuesserGame level={level} maxLevelNumber={maxLevel} />;
};
