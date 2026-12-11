import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from '@/components/ui/drawer';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/projects.types';
import { CARD_TEXT, DATA_ATTR } from '../projects.consts';
import { CARD_GLASS, CARD_HEADING } from './card.styles';
import { ProjectCard } from './ProjectCard';

interface CardSheetProps {
  /** The project to show; `null` slides the drawer away. */
  project: Project | null;
  onClose: () => void;
  /** After the drawer has let go of focus: puts it back on this project's tile. */
  onClosed: (slug: string) => void;
}

/**
 * Phone version of the card: a vaul drawer from the bottom. Drag it down, tap outside, press Esc or the
 * Close button to close it; the page behind is locked while it is open. Focus goes back to the tile,
 * not to the drawer's default target, once the drawer's focus trap has let go.
 */
export const CardSheet = ({ project, onClose, onClosed }: CardSheetProps) => {
  // Keeps the last project in the drawer while it slides away.
  const [shown, setShown] = useState(project);
  if (project !== null && project !== shown) {
    setShown(project);
  }

  return (
    <Drawer
      open={project !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      {shown ? (
        <DrawerContent
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onClosed(shown.slug);
          }}
          {...{ [DATA_ATTR.card]: shown.slug }}
          className={cn(
            CARD_GLASS,
            'rounded-b-none bg-transparent pt-0 outline-none data-[vaul-drawer-direction=bottom]:max-h-[85svh]',
          )}
        >
          <div className="overflow-y-auto overscroll-contain pt-3">
            <ProjectCard
              project={shown}
              heading={<DrawerTitle className={CARD_HEADING}>{shown.name}</DrawerTitle>}
            />
            {/* Drag, tap outside or Esc close it; the button stays for screen readers and shows on keyboard focus. */}
            <DrawerClose asChild>
              <Button
                variant="ghost"
                size="sm"
                className="sr-only mt-2 w-full text-neutral-300 focus-visible:not-sr-only"
              >
                {CARD_TEXT.close}
              </Button>
            </DrawerClose>
          </div>
        </DrawerContent>
      ) : null}
    </Drawer>
  );
};
