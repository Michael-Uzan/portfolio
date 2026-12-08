import { Fragment } from 'react';
import { DecodedWord } from './DecodedWord';

interface StableDecodeProps {
  text: string;
  play: boolean;
}

/** Decodes word by word, so a line can still wrap between words. */
export const StableDecode = ({ text, play }: StableDecodeProps) => {
  return (
    <>
      {text.split(' ').map((word, index) => (
        // Words can repeat and never reorder, so the position is the identity.
        <Fragment key={`${index}:${word}`}>
          {index > 0 ? ' ' : null}
          <DecodedWord word={word} play={play} />
        </Fragment>
      ))}
    </>
  );
};
