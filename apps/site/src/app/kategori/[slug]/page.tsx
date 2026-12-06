import { MainShell } from '@/components/shells/MainShell';
import { Button } from '@/components/standard/Button';

export default async function Page() {
  return (
    <MainShell>
      <div className='max-w-content mx-auto'>
        <h1 className='text-[48px] font-bold leading-none tracking-[-0.03em]'>
          Kategori-sida
        </h1>
        <h2 className='text-muted pt-3 text-[19px] italic'>
          Under konstruktion
        </h2>
        <div className='flex pt-6'>
          <Button href='/' iconName='FaHome'>
            Gå till startsidan
          </Button>
        </div>
      </div>
    </MainShell>
  );
}
