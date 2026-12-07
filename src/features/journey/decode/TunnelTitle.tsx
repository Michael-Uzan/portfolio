import type { Ref } from 'react';

interface TunnelTitleProps {
  text: string;
  /** The scroll frame rewrites these letters while the rabbit passes under the title. */
  lettersRef: Ref<HTMLSpanElement>;
}

/** One fixed-width cell per letter, so a swapped glyph never shifts the title. */
export const TunnelTitle = ({ text, lettersRef }: TunnelTitleProps) => {
  const letters = Array.from(text);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={lettersRef} aria-hidden="true" data-tunnel-title data-text={text}>
        {letters.map((letter, index) => (
          <span key={index} className="inline-block w-[1ch] text-center">
            {letter}
          </span>
        ))}
      </span>
    </>
  );
};
