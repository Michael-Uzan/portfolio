import { useDecodeText } from './useDecodeText';

interface DecodeTextProps {
  text: string;
  play: boolean;
  className?: string;
}

/** Screen readers always get the real text; the scrambled frame is visual only. */
export const DecodeText = ({ text, play, className }: DecodeTextProps) => {
  const frame = useDecodeText(text, play);
  const settled = frame === text;

  return (
    <span className={className}>
      {settled ? (
        text
      ) : (
        <>
          <span className="sr-only">{text}</span>
          <span aria-hidden="true">{frame}</span>
        </>
      )}
    </span>
  );
};
