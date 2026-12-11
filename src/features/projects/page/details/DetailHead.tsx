import { PAGE_HEADING } from '../page.styles';
import { DETAIL_INTRO } from './details.styles';

interface DetailHeadProps {
  id: string;
  title: string;
  intro?: string;
}

/** A block's title and its optional intro line. */
export const DetailHead = ({ id, title, intro }: DetailHeadProps) => {
  return (
    <>
      <h2 id={id} className={PAGE_HEADING}>
        {title}
      </h2>
      {intro ? <p className={DETAIL_INTRO}>{intro}</p> : null}
    </>
  );
};
