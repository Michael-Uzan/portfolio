# Footer — green matrix glass panel

## Intent

Replace the one-line footer (© + email) with a real site footer modeled on a reference design (rounded glass
panel, nav column, contact block, social icons, bottom bar), restyled for this site: matrix-green glass over the
rain, the white rabbit as the logo, short section names that scroll smoothly to each section.

## Goals

- Green translucent glass panel (`matrix-deep` tint, `backdrop-blur`, `matrix` border + soft glow); rain stays
  visible, blurred, behind it.
- Logo: white lucide `Rabbit` + name. It is a "Back to top" button: hops (GSAP), then scrolls to Home.
- Nav, heading **FOLLOW THE RABBIT**: HOME · ABOUT ME · STACK INVADERS · MY JOURNEY. Smooth scroll via the
  existing `scrollToSection`; links are `/#id` so they also work from the 404 page.
- Social icons: LinkedIn, email, GitHub (the same icons as Home).
- Contact: EMAIL block with the address (mailto) + copy button (`> copied` / `> copy failed`, aria-live);
  LINKEDIN block under it showing `in/michael-uzan-dev`.
- Bottom bar: `© <year> Michael Uzan` + terminal sign-off
  `> thank u for visiting... hope u escaped the matrix` typed once when in view, with a blinking cursor.

## Non-goals

- No active-section highlight, no sticky nav, no accordion (only 4 nav items).

## Constraints

- Reduced motion: no hop, instant scroll, sign-off shown in full.
- No opaque background (rain rule). No z-index / `isolate` on the footer.
- Actions on `click`. Keyboard reachable, visible focus rings, axe clean.
- Phones: fits at 5 phone sizes with the fallback font.

## Approaches

- **Green glass over the rain (picked):** reads as part of the matrix world; follows the rain rule.
- Solid dark-green box: hides the rain, looks flat next to the sections. Rejected.

## Structure (builder's call where not stated)

- `src/components/Footer/` folder: `Footer`, `FooterLogo`, `FooterNav`, `FooterContact`, `FooterSignOff`,
  `footer.consts.ts`, `footer.config.ts`, `footer.utils.ts`, tests, `index.ts`.
- `scrollToSection` → `src/utils/scroll.utils.ts`; `RABBIT_SCROLL` → `src/config/scroll.config.ts`.
- Home icons → `src/components/SocialIcons/` (second consumer).
- `SECTION_IDS.home` added; HomeSection gets that id.
