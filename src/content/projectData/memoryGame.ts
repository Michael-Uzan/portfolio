import {
  ERA_PANEL_KIND,
  PROJECT_ERA,
  PROJECT_STATUS,
  PROJECT_TEAM,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { memoryGameDetails } from './memoryGame.details';
import { projectShot } from '../projectShot';
import { PROJECT_IMAGES } from '../projects.images';

const handEra = { era: PROJECT_ERA.hand, team: PROJECT_TEAM.solo } as const;
const { memoryGame: memory } = PROJECT_IMAGES;

export const memoryGame: Project = {
  ...handEra,
  slug: 'memory-game',
  name: 'Memory Game',
  year: 2022,
  status: PROJECT_STATUS.live,
  kind: 'Web game (PWA)',
  repoUrl: 'https://github.com/Michael-Uzan/memory-game',
  liveUrl: 'https://michael-uzan.github.io/memory-game/',
  pitch: 'The classic memory card game in plain JavaScript, playable offline once installed.',
  proofPoints: [
    'Install it and play with no internet.',
    'Three card decks, loaded live from three public APIs.',
  ],
  stack: ['JavaScript', 'PWA', 'CSS'],
  tile: { image: memory.tile, size: PROJECT_TILE_SIZE.normal },
  card: { image: memory.card, mediaLabel: 'memory-game · offline' },
  hero: { image: memory.hero, gallery: [] },
  highlights: [
    projectShot(memory.hero, 'The board, mid-game'),
    projectShot(memory.menu, 'Settings: size, time, deck'),
    projectShot(memory.tutorial, 'The guided first game'),
    projectShot(memory.victory, 'You win'),
  ],
  built: {
    title: 'What I built',
    features: [
      {
        name: 'Guided first game',
        text: 'A tutorial run teaches the rules once, using a flag kept in local storage.',
      },
      {
        name: 'Offline play',
        text: 'Install it and play with no internet, using a PWA service worker cache.',
      },
      {
        name: 'Three card decks',
        text: 'Pokémon, faces or robots, using PokeAPI, randomuser.me and RoboHash over axios.',
      },
      {
        name: 'Game settings',
        text: 'Pick the board size and the time limit, using plain JavaScript controllers, no framework.',
      },
      {
        name: 'Victory moment',
        text: 'Confetti when every pair is found, using a canvas animation.',
      },
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.hand,
    bullets: [
      'Plain JavaScript means doing it all myself: every DOM update, every bit of state.',
      'Why frameworks like React matter: components and state keep the screen and the data in step for you.',
      'How a service worker caches a whole site for offline play.',
    ],
  },
  details: memoryGameDetails,
};
