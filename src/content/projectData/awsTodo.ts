import {
  ERA_PANEL_KIND,
  PROJECT_ERA,
  PROJECT_STATUS,
  PROJECT_TEAM,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { awsTodoDetails } from './awsTodo.details';
import { projectShot } from '../projectShot';
import { PROJECT_IMAGES } from '../projects.images';

const handEra = { era: PROJECT_ERA.hand, team: PROJECT_TEAM.solo } as const;
const { awsTodo: aws } = PROJECT_IMAGES;

export const awsTodo: Project = {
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
    features: [
      {
        name: 'Sign up with a code',
        text: 'Register, confirm with an emailed code and log in, using AWS Cognito.',
      },
      {
        name: 'Todo CRUD',
        text: 'Add, edit, delete and tick off todos, using GraphQL calls through AWS Amplify.',
      },
      {
        name: 'Private by default',
        text: 'Each user only ever sees their own todos, using an owner rule in the GraphQL schema.',
      },
      {
        name: 'Filters',
        text: 'Search by name or hide finished todos, using GraphQL filter queries.',
      },
      {
        name: 'Progress stats',
        text: "See how much is done at a glance, using a progress view built on the store's todos.",
      },
      {
        name: 'Typed end to end',
        text: 'Todos, filters and store state are all typed, using TypeScript and Redux Thunk.',
      },
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.hand,
    bullets: [
      'Letting a managed service own passwords and email codes.',
      'Shaping data for DynamoDB and reading it over GraphQL.',
      "Access rules belong in the backend: one owner rule keeps each user's data private.",
    ],
  },
  details: awsTodoDetails,
};
