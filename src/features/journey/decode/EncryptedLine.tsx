import { useState } from 'react';
import { DECODE } from '@/config/textEffects.config';
import { RAIN_GLYPHS } from '@/config/matrixRain.config';
import { randomGlyphs } from '@/utils/random.utils';

interface EncryptedLineProps {
  title: string;
  org?: string;
}

/** Frozen katakana for a station the rabbit hasn't reached. Screen readers still get the real title and org. */
export const EncryptedLine = ({ title, org }: EncryptedLineProps) => {
  const [glyphs] = useState(() => randomGlyphs(DECODE.encryptedLength, RAIN_GLYPHS).join(''));
  const spoken = org ? `${title}, ${org}` : title;

  return (
    <>
      <span className="sr-only">{spoken}</span>
      <span aria-hidden="true" data-encrypted className="text-sm leading-tight text-matrix/50">
        {glyphs}
      </span>
    </>
  );
};
