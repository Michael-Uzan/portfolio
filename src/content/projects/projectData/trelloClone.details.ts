import { DETAIL_KIND } from '@/consts/projects.consts';
import type { ProjectDetail } from '@/types/projects.types';

/** From finalProj: backend/api/*, backend/services/socket.service.js, frontend/src/store/board.actions.js. */
export const trelloCloneDetails: ProjectDetail[] = [
  {
    kind: DETAIL_KIND.code,
    title: 'One board, one document',
    intro:
      'A whole board lives in one MongoDB document: lists hold cards, cards point at the board’s labels. One read draws the page.',
    label: 'board.json (trimmed)',
    code: `{
  "_id": "6575c458d78b30e72ae983a3",
  "boardTitle": "Emoji Maker Project",
  "boardMembers": [{ "_id": "6158…", "fullname": "Alexa Pierce" }],
  "labels": [{ "id": "l101", "title": "Design", "color": "clr1" }],
  "lists": [{
    "listId": "g101",
    "listTitle": "General Information",
    "cards": [{
      "cardId": "c101",
      "cardTitle": "Launch date: 01/01/2022",
      "cardLabelIds": ["l101"],
      "cardMembers": [],
      "checklists": [],
      "dueDate": { "date": 1632993490, "isDone": false }
    }]
  }],
  // newest first; the server keeps the last 20
  "activities": [{ "txt": "moved card", "byMember": {}, "createdAt": 1632912971751 }]
}`,
  },
  {
    kind: DETAIL_KIND.table,
    title: 'REST API',
    columns: ['Method', 'Path', 'What it does'],
    rows: [
      ['POST', '/api/auth/login · signup · logout', 'Session login with express-session'],
      ['GET', '/api/boards', "The boards you're a member of, plus templates"],
      ['GET', '/api/boards/:id', 'One whole board'],
      ['POST', '/api/boards', 'Create a board (logged in)'],
      ['PUT', '/api/boards/:id', 'Save the whole board (logged in)'],
      ['DELETE', '/api/boards/:id', 'Delete a board'],
      ['GET · PUT · DELETE', '/api/user/:id', 'Read, update or remove a user'],
    ],
  },
  {
    kind: DETAIL_KIND.list,
    title: 'One change, three paths',
    intro: 'Every edit to a board goes through one Redux action, updateBoard:',
    items: [
      'The store updates first, so the board changes on screen at once.',
      'Then the board is saved with PUT /api/boards/:id.',
      "On success, a Socket.IO event goes to everyone in the board's room.",
      'Offline? The board is kept in local storage until the connection is back.',
      'Online but the save failed? The store rolls back to the last saved board.',
    ],
  },
  {
    kind: DETAIL_KIND.facts,
    title: 'Under the hood',
    items: [
      { label: 'Front', value: 'React, Redux Thunk, SCSS' },
      { label: 'Back', value: 'Node.js, Express, MongoDB' },
      { label: 'Live', value: 'Socket.IO, one room per board' },
      { label: 'Offline', value: 'PWA service worker' },
      { label: 'Media', value: 'Cloudinary uploads, Unsplash covers' },
    ],
  },
];
