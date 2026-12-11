import { Button } from '@/components/ui/button';
import { PRIMARY_BUTTON } from './page.styles';

interface BackToMainProps {
  text: string;
  onClick: () => void;
}

/** Sits on the hero while a screenshot is shown, and brings back the video or replay. */
export const BackToMain = ({ text, onClick }: BackToMainProps) => {
  return (
    <Button
      size="sm"
      className={`${PRIMARY_BUTTON} absolute bottom-3 left-1/2 -translate-x-1/2 shadow-[0_0_20px_rgb(0_0_0/0.6)]`}
      onClick={onClick}
    >
      {text}
    </Button>
  );
};
