import { useTypedText } from './useTypedText';

interface TypedTextProps {
  text: string;
  /** Read at mount: true types from empty, false shows the text at once. */
  play: boolean;
  /** Called once when typing finishes; keep it stable (a state setter). */
  onDone?: () => void;
}

/** Screen readers get the full text at once; the typing is visual only. */
export const TypedText = ({ text, play, onDone }: TypedTextProps) => {
  const typed = useTypedText(text, play, onDone);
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
