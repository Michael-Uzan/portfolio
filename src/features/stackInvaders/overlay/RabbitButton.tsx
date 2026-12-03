import { Rabbit } from 'lucide-react';
import type { Ref } from 'react';
import { Button } from '@/components/ui/button';

interface RabbitButtonProps {
  failed: boolean;
  onClick: () => void;
  buttonRef: Ref<HTMLButtonElement>;
}

export const RabbitButton = ({ failed, onClick, buttonRef }: RabbitButtonProps) => {
  return (
    <Button
      type="button"
      variant="ghost"
      size="none"
      onClick={onClick}
      ref={buttonRef}
      className="font-terminal h-auto max-w-full gap-2 whitespace-nowrap rounded-full border border-white bg-white/10 px-3 py-2 text-lg tracking-normal text-white uppercase shadow-[0_0_14px_rgb(255_255_255/0.35)] hover:bg-white/20 hover:text-white md:gap-2.5 md:px-4 md:text-xl md:tracking-widest"
    >
      {failed ? 'Follow the white rabbit' : 'Down the rabbit hole again'}
      <Rabbit aria-hidden="true" className="size-5 md:size-6" />
    </Button>
  );
};
