# Bullet time section

A new full-height section between Home and the Journey. Neo from the movie with his hand up, clusters of bullets floating around him, and a terminal at the bottom. Click a cluster, the terminal prints something about me.

## What it does

- 8 clusters = 8 messages. Click a cluster: it freezes, fades out, the terminal prints the next message.
- After the last one the terminal says to keep following the rabbit, then the terminal goes back to the intro and the clusters fade back in.
- State lives with the section (scroll away and back keeps it). A refresh starts over.
- Terminal text is lowercase, commands start with `$` and are typed in white; command output appears at once.

## Decisions

- **DOM buttons, not canvas.** Free keyboard and focus, and a click target that is easy to hit. Motion is GSAP tweens on transforms.
- **Clusters, not single bullets.** Each cluster is ~8 small bullets wandering inside a circle. The whole circle is the click target.
- **Left clusters** mix side-view and head-on bullets, **right clusters** the same mirrored, **center clusters** are head-on only. Head-on bullets are bigger and vary more. This matches the film still.
- **Stop on click, never on press.** A press only pauses the cluster, so a touch that turns into a scroll (pointercancel) never stops anything.
- **Fixed slots, no overlap.** Clusters sit in hand-placed slots, sized from the screen. A test checks no two can touch at 8 screen sizes, including phones and ultrawide.
- **Centered strip.** Positions are percentages of a strip capped at 1200px, so on wide screens the bullets stay near Neo.
- **Mobile crop.** On phones the photo fills the top 70% and fades to black, so the hand and face both show above the terminal.
- **No rain overlay on Neo.** Tried, rejected.

## Assets

Neo comes from an AI upscale of the original still (WebP at 640, 1280, 2400 and 3456 wide, 20-182 KB, picked with `srcset`). Four bullet sprites, ~3 KB each.

## Where things live

`src/features/bulletTime/` (components, hooks, utils), content in `src/content/bulletTime.ts`, tuning in `src/config/bulletTime.config.ts`, assets in `src/assets/bullet-time/`. Reduced motion: no drift, bullets stay put and clickable.

## Testing

Unit tests for the queue, group layout and spacing, content (lowercase, fits the terminal), and the section. E2E: click prints the next message, a press without a click does not.
