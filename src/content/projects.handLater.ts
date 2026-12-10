import {
  ERA_PANEL_KIND,
  PROJECT_ERA,
  PROJECT_STATUS,
  PROJECT_TEAM,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { projectShot } from './projectShot';
import { PROJECT_IMAGES } from './projects.images';

const { trelloClone: trello, pokedex: poke } = PROJECT_IMAGES;

export const trelloClone: Project = {
  slug: 'trello-clone',
  name: 'Trello Clone',
  year: 2021,
  era: PROJECT_ERA.hand,
  status: PROJECT_STATUS.retired,
  kind: 'Full-stack web app',
  team: PROJECT_TEAM.team,
  credit: 'Team project, Coding Academy',
  repoUrl: 'https://github.com/Michael-Uzan/finalProj',
  pitch: 'A Trello-style project board built as a bootcamp team, with live sync and offline mode.',
  proofPoints: [
    'Everyone sees each change at once, over WebSockets.',
    'Keeps working offline as an installed app.',
  ],
  stack: ['React', 'Redux', 'Node.js', 'MongoDB', 'WebSocket', 'PWA'],
  tile: { image: trello.tile, size: PROJECT_TILE_SIZE.normal },
  card: { image: trello.card, mediaLabel: 'trello-clone · offline' },
  hero: { image: trello.poster, video: trello.video, gallery: [] },
  highlights: [
    projectShot(trello.board, 'A board'),
    projectShot(trello.details, 'Card details'),
    projectShot(trello.hero, 'Desktop and phone'),
    projectShot(trello.stats, 'The stats dashboard'),
  ],
  built: {
    title: 'What I built',
    bullets: [
      'Card details: checklists, attachments, due dates, move, copy and archive.',
      'A board dashboard with stats on tasks over time.',
      'Live notifications over sockets, plus filters by member and label.',
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.hand,
    bullets: [
      'Sharing one codebase with a teammate and merging every day.',
      'Optimistic updates: the board changes first, the server catches up.',
    ],
  },
};

export const pokedex: Project = {
  slug: 'pokedex',
  name: 'Pokedex',
  year: 2025,
  era: PROJECT_ERA.hand,
  status: PROJECT_STATUS.live,
  kind: 'Full-stack web app',
  team: PROJECT_TEAM.solo,
  repoUrl: 'https://github.com/Michael-Uzan/Pokedex',
  liveUrl: 'https://pokedex-three-lemon-70.vercel.app',
  pitch: 'Browse 800 Pokémon, filter and sort them, and keep the ones you catch, in light or dark.',
  proofPoints: [
    'The server filters, sorts and pages the list.',
    'Your catches get their own gallery.',
  ],
  stack: ['React', 'TypeScript', 'Python', 'Flask'],
  tile: { image: poke.tile, size: PROJECT_TILE_SIZE.normal },
  card: { image: poke.card, mediaLabel: 'pokedex · vercel' },
  hero: { image: poke.hero, gallery: [] },
  highlights: [
    projectShot(poke.hero, 'The Pokédex, dark'),
    projectShot(poke.light, 'The Pokédex, light'),
    projectShot(poke.phone, 'Light and dark on a phone'),
    projectShot(poke.captured, 'Your catches'),
  ],
  built: {
    title: 'What I built',
    bullets: [
      'A React front end with light and dark themes, on phone and desktop.',
      'A Python API that filters, sorts and pages 800 Pokémon.',
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.hand,
    bullets: [
      'Keeping TypeScript types in step with a Python API.',
      'Paging and filtering on the server, not in the browser.',
    ],
  },
};
