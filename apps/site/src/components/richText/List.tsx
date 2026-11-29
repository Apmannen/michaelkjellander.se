import { ArticleBodyPartPayload } from '@/lib/db/payload.types';
import { RichText } from './shared/RichText';
import { NamedIcon } from '../standard/NamedIcon';
import { TbPointFilled } from 'react-icons/tb';

export const List = ({
  part,
}: {
  part: Pick<ArticleBodyPartPayload, 'items'>;
}) => {
  if (!part.items) {
    return;
  }
  return (
    <ul className={'list-disc space-y-2'}>
      {part.items.map((item, i) => (
        <li key={i} className='flex items-start'>
          <span className='mr-2 mt-1.5'>
            {item.icon ? (
              <NamedIcon className='text-accent-800' iconName={item.icon} />
            ) : (
              <TbPointFilled className='text-accent-800' />
            )}
          </span>
          <RichText text={item.text} marks={item.marks || []} />
        </li>
      ))}
    </ul>
  );
};
