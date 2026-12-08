import { useTypedText } from './useTypedText';

interface TypedTextProps {
  text: string;
  /** Read at mount: true types from empty, false shows the text at once. */
  play: boolean;
  /** Called once when typing finishes; keep it stable (a state setter). */
  onDone?: () => void;
  charMs?: number;
}

/** Screen readers get the full text at once; the typing is visual only. */
export const TypedText = ({ text, play, onDone, charMs }: TypedTextProps) => {
  const typed = useTypedText(text, play, onDone, charMs);
  const done = typed === text;

  return done ? (
    <>{text}</>
  ) : (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{typed}</span>
    </>
  );
};
