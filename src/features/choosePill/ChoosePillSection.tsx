import { useRef, useState } from 'react';
import { SectionShell } from '@/components/SectionShell';
import { SECTION_SHELLS } from '@/config/sectionShell.config';
import { choosePill } from '@/content/choosePill';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { MAIL_PRESET } from './choosePill.consts';
import type { BurstShot, MailPreset, Pill } from './choosePill.types';
import { dimSideFor } from './choosePill.utils';
import { PillChoices } from './pill/PillChoices';
import { PillPanel } from './panel/PillPanel';
import { PillStage } from './pill/PillStage';
import { usePillStatus } from './usePillStatus';
import { usePillSway } from './pill/usePillSway';
import { useRevealPanel } from './panel/useRevealPanel';
import './choosePill.css';

/**
 * The closing call to action: pick the red pill to email me, the blue pill to share the site.
 * The section is a rain band, so the page rain turns red on the left and blue on the right here.
 */
export const ChoosePillSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const inView = useInView(stageRef);
  const [chosen, setChosen] = useState<Pill | null>(null);
  const [burst, setBurst] = useState<BurstShot | null>(null);
  const [preset, setPreset] = useState<MailPreset>(MAIL_PRESET.role);
  const status = usePillStatus();

  useRevealPanel({ panelRef, chosen, reducedMotion });
  usePillSway({ scopeRef: stageRef, chosen, enabled: !reducedMotion, paused: !inView });

  const handlePick = (pill: Pill) => {
    const opening = chosen !== pill;
    setChosen(opening ? pill : null);
    if (!opening) {
      setBurst(null);
    } else if (!reducedMotion) {
      setBurst((last) => ({ pill, id: (last?.id ?? 0) + 1 }));
    }
  };

  return (
    <SectionShell
      config={SECTION_SHELLS.choosePill}
      sectionRef={sectionRef}
      fadeRefs={[introRef, photoRef, pillsRef, controlsRef]}
      className="pt-16 pb-16 md:pt-24 md:pb-24"
    >
      <div
        aria-hidden="true"
        data-rain-band=""
        data-rain-dim={dimSideFor(chosen) ?? ''}
        className="pointer-events-none absolute inset-0"
      />
      <div className="relative mx-auto mt-6 flex max-w-5xl flex-col items-center gap-6 px-4 md:mt-10 md:gap-8">
        <p
          ref={introRef}
          className="text-glow text-center font-terminal text-2xl text-white md:text-3xl"
        >
          {choosePill.intro}
        </p>
        <PillStage
          chosen={chosen}
          burst={burst}
          onPick={handlePick}
          stageRef={stageRef}
          photoRef={photoRef}
          pillsRef={pillsRef}
        />
        <div ref={controlsRef} className="flex w-full flex-col items-center gap-8">
          <PillChoices chosen={chosen} onPick={handlePick} />
          <PillPanel
            chosen={chosen}
            preset={preset}
            onPreset={setPreset}
            statusLine={status.line}
            onCopy={status.copy}
            onShow={status.show}
            panelRef={panelRef}
          />
        </div>
      </div>
    </SectionShell>
  );
};
