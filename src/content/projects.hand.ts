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
import { pokedex, trelloClone } from './projects.handLater';

const handEra = { era: PROJECT_ERA.hand, team: PROJECT_TEAM.solo } as const;
const { duckShop: duck, memoryGame: memory, awsTodo: aws } = PROJECT_IMAGES;

const duckShop: Project = {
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
    bullets: [
      'A product catalog with add, edit and delete, filters and reviews.',
      'A cart you can edit and pay for.',
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.hand,
    bullets: [
      'My one Angular project: services and pipes after a year of React.',
      'Handling data as RxJS streams instead of state.',
    ],
  },
};

const memoryGame: Project = {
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
    bullets: [
      'A guided first game that teaches the rules.',
      'Board sizes, a timer and a victory screen.',
      'Card decks of Pokémon, robots or faces.',
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.hand,
    bullets: [
      'How a service worker caches a whole site for offline play.',
      'Fetching data and updating the page without a framework.',
    ],
  },
};

const awsTodo: Project = {
  ...handEra,
  slug: 'aws-todo',
  name: 'AWS Todo',
  year: 2022,
  status: PROJECT_STATUS.live,
  kind: 'Serverless web app',
  repoUrl: 'https://github.com/Michael-Uzan/todo-app-aws',
  liveUrl: 'https://main.d2fg4xume8d7pj.amplifyapp.com/#/',
  demoLogin: { user: 'junior', password: '12345678' },
  pitch: 'A to-do app with real sign-up, email codes and a database, and no server of my own.',
  proofPoints: [
    'Sign up, confirm by email code, log in.',
    "Each user's todos are saved, with stats on what's done.",
  ],
  stack: ['React', 'TypeScript', 'AWS Amplify', 'Cognito', 'GraphQL', 'DynamoDB'],
  tile: { image: aws.tile, size: PROJECT_TILE_SIZE.normal },
  card: { image: aws.card, mediaLabel: 'aws-todo · amplify' },
  hero: { image: aws.hero, gallery: [] },
  highlights: [
    projectShot(aws.hero, 'Your todos'),
    projectShot(aws.login, 'Log in'),
    projectShot(aws.phone, 'On a phone'),
    projectShot(aws.dashboard, "Stats on what's done"),
  ],
  built: {
    title: 'What I built',
    bullets: [
      'Sign-up and login with email confirmation, on Cognito.',
      'Todos you add, edit, filter by name or status, and track in a stats view.',
      'Deployed on AWS Amplify: no server to run.',
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.hand,
    bullets: [
      'Letting a managed service own passwords and email codes.',
      'Shaping data for DynamoDB and reading it over GraphQL.',
    ],
  },
};

/** The five projects typed by hand, oldest first. */
export const handProjects: Project[] = [duckShop, trelloClone, memoryGame, awsTodo, pokedex];
