interface TaughtListProps {
  bullets: string[];
}

/** The three things a project taught me. */
export const TaughtList = ({ bullets }: TaughtListProps) => {
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed text-white/80 marker:text-matrix">
      {bullets.map((bullet) => (
        <li key={bullet}>{bullet}</li>
      ))}
    </ul>
  );
};
