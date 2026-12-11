import {
  ERA_PANEL_KIND,
  PROJECT_ERA,
  PROJECT_STATUS,
  PROJECT_TEAM,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { pokedexDetails } from './pokedex.details';
import { projectShot } from '../projectShot';
import { PROJECT_IMAGES } from '../projects.images';

const { pokedex: poke } = PROJECT_IMAGES;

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
    features: [
      {
        name: 'Browse 800 Pokémon',
        text: 'Page through them 25 or 50 at a time, using a Flask API that pages on the server.',
      },
      {
        name: 'Filter and sort',
        text: 'By name, type, attack and defense, sorted by number, name or stat, using one POST query.',
      },
      {
        name: 'Search as you type',
        text: 'Results update after a short pause, using a 300 ms debounced input.',
      },
      {
        name: 'Your catches',
        text: 'Mark the ones you caught and see them in their own gallery, using Legend-State and session storage.',
      },
      { name: 'Pokémon details', text: 'Every stat in a pop-up card, using Chakra UI modals.' },
      {
        name: 'Light and dark',
        text: 'Switch themes on phone or desktop, using Chakra UI color mode.',
      },
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.hand,
    bullets: [
      "Working with an external API: its shape isn't yours, so map it into your own types.",
      'Paging and filtering on the server, not in the browser.',
      "Debouncing search so typing doesn't flood the API.",
    ],
  },
  details: pokedexDetails,
};
