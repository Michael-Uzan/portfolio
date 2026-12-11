interface QuoteLineProps {
  text: string;
  /** Same length as `text`; differs from it while still decoding. */
  frame: string;
}

/**
 * One span per letter so each can bend. The invisible real letter sizes the box,
 * so wider rain glyphs never reflow the line; words stay whole when it wraps.
 */
export const QuoteLine = ({ text, frame }: QuoteLineProps) => {
  const glyphs = Array.from(frame);
  const words = text.split(' ');

  return (
    <span data-quote-line className="block">
      {words.map((word, wordIndex) => {
        // Where this word starts in the line: the words before it, each with its space.
        const start = Array.from(
          words
            .slice(0, wordIndex)
            .map((before) => `${before} `)
            .join(''),
        ).length;

        return (
          // Words and letters never reorder, so the position is the identity.
          <span key={`${wordIndex}:${word}`}>
            {wordIndex > 0 ? ' ' : null}
            <span className="inline-block whitespace-nowrap">
              {Array.from(word).map((letter, index) => (
                <span key={index} data-quote-letter className="relative inline-block">
                  <span className="invisible">{letter}</span>
                  <span data-testid="quote-glyph" className="absolute inset-0 text-center">
                    {glyphs[start + index]}
                  </span>
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};
