# Unique eyebrow rabbits

## Why

Four sections share the hop rabbit in their `// eyebrow` line. Every section should have its own
animation, tied to what the section is about.

## Mapping

| Section        | Rabbit | Status    |
| -------------- | ------ | --------- |
| About          | decode | new       |
| Bullet Time    | peek   | unchanged |
| Stack Invaders | zap    | new       |
| Projects       | hop    | unchanged |
| Journey        | trail  | unchanged |
| Choose pill    | choose | new       |

Project pages keep hop.

## The new animations

All three sit right after the eyebrow text, use the 16px gray rabbit, last about 2s and end with the
rabbit still.

- **Decode**: one glyph slot flickers through katakana and digits, then locks into the rabbit with a
  short green flash.
- **Zap**: the rabbit sits after the text, a tiny bug crawls in from its right, the rabbit fires a
  short green beam, the bug bursts into a few bits that fade.
- **Choose**: the rabbit hops left and turns pill red, hops right and turns pill blue, returns to the
  middle and settles gray.

## Constraints

- Same behaviour as the existing three: plays when scrolled into view, replays after leaving the
  screen, shows the resting rabbit under reduced motion (no bug, beam, bits or glyphs).
- Decorative: `aria-hidden`.
- Nothing may overflow the screen on the five phones, including to the right of the longest eyebrow
  (`// stack invaders`).

## Approaches

- **CSS keyframes, one component per rabbit** (picked): same as the existing three, no new weight.
- GSAP timelines: easier sequencing, but a second way of doing the same job.
- Canvas: more effects, far too much for a 16px icon.

## Non-goals

Changing hop, peek or trail, the section rain rabbits or the falling seam rabbit.

## Left to the builder

Exact timings, offsets, glyph set and bit count, all as tuning values in `rabbit.config.ts`.
