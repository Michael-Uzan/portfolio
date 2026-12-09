/** DOM ids of page sections that other sections link or scroll to. */
export const SECTION_IDS = {
  home: 'home',
  about: 'about',
  bulletTime: 'bullet-time',
  stackInvaders: 'stack-invaders',
  projects: 'projects',
  journey: 'journey',
  choosePill: 'choose-pill',
} as const;

/** Eyebrow + title shown at the top of the game-style sections. */
export const SECTION_HEADINGS = {
  about: {
    id: 'about-title',
    eyebrow: '// decrypting profile',
    title: 'WHO AM I?',
  },
  bulletTime: {
    id: 'bullet-time-title',
    eyebrow: '// about me bullets',
    title: 'FREEZE THEM TO MEET ME',
  },
  stackInvaders: {
    id: 'stack-invaders-title',
    eyebrow: '// stack invaders',
    title: 'EXTERMINATE THE STACK BUGS',
  },
  projects: {
    id: 'projects-title',
    eyebrow: '// my projects',
    title: 'PICK A PROGRAM TO LOAD',
  },
  journey: {
    id: 'journey-title',
    eyebrow: '// my journey',
    title: 'DECODE MY CAREER PATH',
  },
  choosePill: {
    id: 'choose-pill-title',
    eyebrow: '// next action',
    title: 'CHOOSE YOUR CHANNEL',
  },
} as const;
