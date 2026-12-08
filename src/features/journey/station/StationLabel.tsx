import { DecodeText } from '@/components/TextEffects/DecodeText';
import { EncryptedLine } from '../decode/EncryptedLine';

interface StationLabelProps {
  year: string;
  title: string;
  org?: string;
  /** Show the frozen glyph line instead of the real title and org. */
  encrypted: boolean;
  /** Decode the text now. */
  play: boolean;
}

export const StationLabel = ({ year, title, org, encrypted, play }: StationLabelProps) => {
  return (
    <span className="flex flex-col gap-0.5">
      <DecodeText
        text={year}
        play={play}
        className="font-display text-2xl leading-none tracking-wide text-white"
      />
      {encrypted ? (
        <EncryptedLine title={title} org={org} />
      ) : (
        <>
          <DecodeText text={title} play={play} className="text-sm leading-tight text-white" />
          {org ? <DecodeText text={org} play={play} className="text-xs text-white/80" /> : null}
        </>
      )}
    </span>
  );
};
