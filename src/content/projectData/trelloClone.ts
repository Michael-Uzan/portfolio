import {
  ERA_PANEL_KIND,
  PROJECT_ERA,
  PROJECT_STATUS,
  PROJECT_TEAM,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { trelloCloneDetails } from './trelloClone.details';
import { projectShot } from '../projectShot';
import { PROJECT_IMAGES } from '../projects.images';

const { trelloClone: trello } = PROJECT_IMAGES;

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
    features: [
      {
        name: 'Boards, lists, cards',
        text: 'Create, edit, archive and delete all three, using a Redux store over a REST API.',
      },
      {
        name: 'Drag and drop',
        text: 'Move cards between lists and reorder lists, using react-beautiful-dnd.',
      },
      {
        name: 'Live sync',
        text: 'Everyone on a board sees each change at once, using Socket.IO rooms per board.',
      },
      {
        name: 'Offline mode',
        text: 'Keep editing with no connection, using a PWA service worker and local storage.',
      },
      {
        name: 'Card details',
        text: 'Checklists, due dates, labels, members and file attachments, using Cloudinary for uploads.',
      },
      {
        name: 'Board dashboard',
        text: 'Charts of tasks per member, list, label and date, using Chart.js.',
      },
      {
        name: 'Activity feed',
        text: 'See who changed what and get notified, using socket events pushed to the board.',
      },
      {
        name: 'Board covers',
        text: 'Search photos for a board background, using the Unsplash API.',
      },
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.hand,
    bullets: [
      'Sharing one codebase with a teammate and merging every day.',
      'Optimistic updates: the board changes first, the server catches up.',
      'Keeping everyone in sync live, with one socket room per board.',
    ],
  },
  details: trelloCloneDetails,
};
