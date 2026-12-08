import { Button } from '@/components/ui/button';
import { GROUP_DIAMETER_CSS } from '@/config/bulletTime.config';
import { cn } from '@/lib/utils';
import type { GroupSpec } from '@/types/bulletTime.types';
import { BULLET_SPRITES } from './bulletSprites';
import { TapHint } from './TapHint';

interface BulletGroupProps {
  spec: GroupSpec;
  index: number;
  total: number;
  stopped: boolean;
  /** The terminal is typing: a press or click does nothing. */
  locked: boolean;
  /** Label of the tap hint on this group, or null for no hint. */
  hintLabel: string | null;
  /** Pressed: pause the drift so the click can land. */
  onHold: (id: string) => void;
  /** The press ended without a click (a scroll or a drag): drift again. */
  onRelease: (id: string) => void;
  onStop: (id: string) => void;
}

// A press only pauses the group; the stop happens on click. The browser sends a click only for a tap,
// so a touch that turns into a scroll (pointercancel) or a drag away just lets the group drift again.
// Click also covers the keyboard. Stopping twice is a no-op.
export const BulletGroup = ({
  spec,
  index,
  total,
  stopped,
  locked,
  hintLabel,
  onHold,
  onRelease,
  onStop,
}: BulletGroupProps) => {
  return (
    <Button
      type="button"
      variant="ghost"
      size="none"
      data-group={spec.id}
      aria-label={`Stop bullet group ${index + 1} of ${total}`}
      aria-hidden={stopped}
      aria-disabled={locked}
      tabIndex={stopped ? -1 : 0}
      onPointerDown={() => {
        if (locked) {
          return;
        }
        onHold(spec.id);
      }}
      onPointerCancel={() => {
        onRelease(spec.id);
      }}
      onPointerLeave={() => {
        onRelease(spec.id);
      }}
      onClick={() => {
        if (locked) {
          return;
        }
        onStop(spec.id);
      }}
      className={cn(
        'absolute cursor-pointer touch-manipulation rounded-full p-0 transition-colors hover:bg-matrix/10 dark:hover:bg-matrix/10',
        stopped && 'pointer-events-none',
      )}
      style={{
        left: `${spec.xPct}%`,
        top: `${spec.yPct}%`,
        width: GROUP_DIAMETER_CSS,
        height: GROUP_DIAMETER_CSS,
        marginLeft: `calc(${GROUP_DIAMETER_CSS} / -2)`,
        marginTop: `calc(${GROUP_DIAMETER_CSS} / -2)`,
      }}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 transition duration-500 starting:scale-75 starting:opacity-0',
          stopped && 'scale-75 opacity-0',
        )}
      >
        {spec.dots.map((dot) => (
          <img
            key={dot.id}
            data-dot={dot.id}
            src={BULLET_SPRITES[dot.sprite]}
            alt=""
            draggable={false}
            decoding="async"
            className="absolute select-none"
            style={{
              left: `${50 + dot.x * 50}%`,
              top: `${50 + dot.y * 50}%`,
              width: dot.sizePx,
              height: dot.sizePx,
              marginLeft: -dot.sizePx / 2,
              marginTop: -dot.sizePx / 2,
            }}
          />
        ))}
      </span>
      {hintLabel ? <TapHint label={hintLabel} /> : null}
    </Button>
  );
};
