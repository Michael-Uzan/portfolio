import {
  ERA_PANEL_KIND,
  PROJECT_ERA,
  PROJECT_STATUS,
  PROJECT_TEAM,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { duckShopDetails } from './duckShop.details';
import { projectShot } from '../projectShot';
import { PROJECT_IMAGES } from '../projects.images';

const handEra = { era: PROJECT_ERA.hand, team: PROJECT_TEAM.solo } as const;
const { duckShop: duck } = PROJECT_IMAGES;

export const duckShop: Project = {
  ...handEra,
  slug: 'duck-shop',
  name: 'Duck Shop',
  year: 2021,
  status: PROJECT_STATUS.live,
  kind: 'Web shop',
  repoUrl: 'https://github.com/Michael-Uzan/rubber-ducky-angular',
  liveUrl: 'https://michael-uzan.github.io/rubber-ducky-angular/#/',
  pitch: 'A rubber-duck shop modelled on a real Amsterdam store, from browsing to paying.',
  proofPoints: [
    'Filter ducks by price, category and stock.',
    'Leave a review, fill a cart, check out.',
  ],
  stack: ['Angular', 'TypeScript', 'RxJS', 'SCSS'],
  tile: { image: duck.tile, size: PROJECT_TILE_SIZE.normal },
  card: { image: duck.card, mediaLabel: 'duck-shop · live' },
  hero: { image: duck.poster, video: duck.video, gallery: [] },
  highlights: [
    projectShot(duck.catalog, 'The duck catalog'),
    projectShot(duck.duck, "A duck's page"),
    projectShot(duck.reviews, 'Customer reviews'),
    projectShot(duck.cart, 'The cart'),
  ],
  built: {
    title: 'What I built',
    features: [
      {
        name: 'Product catalogue',
        text: 'Browse, add, edit and delete ducks, using Angular services that stand in for a server.',
      },
      {
        name: 'Live filters',
        text: 'Filter by name, price, stock and category as you type, using an RxJS BehaviorSubject stream.',
      },
      {
        name: 'Reviews',
        text: 'Rate a duck and write a review, using a reviews service shared across pages.',
      },
      {
        name: 'Cart and checkout',
        text: 'Add ducks, change quantities and watch the total update, using an RxJS cart store.',
      },
      {
        name: 'Ready-made duck pages',
        text: "Each duck's data loads before its page opens, using Angular route resolvers.",
      },
      {
        name: 'Tidy display',
        text: 'Names, dates and sort order are formatted in the view, using custom Angular pipes.',
      },
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.hand,
    bullets: [
      'My one Angular project: services and pipes after a year of React.',
      'Handling data as RxJS streams instead of state.',
      'Loading data before a page opens, with route resolvers.',
    ],
  },
  details: duckShopDetails,
};
