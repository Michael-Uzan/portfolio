import { ChevronDown, Rabbit } from 'lucide-react';

export const HomeScrollCue = () => {
  return (
    <div
      aria-hidden="true"
      className="z-10 mt-6 flex flex-col items-center text-white drop-shadow-[0_0_8px_rgb(255_255_255/0.8)]"
    >
      <Rabbit className="size-7" />
      <span className="font-terminal text-lg tracking-widest uppercase">Follow</span>
      <ChevronDown className="size-5 motion-safe:animate-bounce" />
    </div>
  );
};
