import { DETAIL_KIND } from '@/consts/projects.consts';
import type { ProjectDetail } from '@/types/projects.types';

/** From memory-game: js/service/*, js/controller/*, serviceWorker.js. */
export const memoryGameDetails: ProjectDetail[] = [
  {
    kind: DETAIL_KIND.table,
    title: 'Three decks, three APIs',
    columns: ['Deck', 'Source', 'How'],
    rows: [
      ['Pokémon', 'pokeapi.co/api/v2/pokemon/:n', 'One request per card pair, by number'],
      ['Faces', 'randomuser.me/api/?results=100', 'One request, then pick the faces'],
      ['Robots', 'robohash.org/:n', 'An image URL per pair, preloaded into the cache'],
    ],
  },
  {
    kind: DETAIL_KIND.list,
    title: 'Offline, step by step',
    items: [
      'The service worker answers every request from the network first.',
      'Each response is copied into the cache on the way.',
      'No network? The cached copy is served instead.',
      'A new version clears the old caches when it activates.',
    ],
  },
  {
    kind: DETAIL_KIND.code,
    title: 'No framework, still organised',
    intro: 'Controllers own the page, services own the data. Each file does one job.',
    label: 'folders',
    code: `index.html  manifest.json  serviceWorker.js
js/
  app.js                    start-up
  controller/               the page: board, settings, status, tutorial, confetti
  service/                  the data: game rules, card decks, local storage
data/                       board and game defaults (size 10, 30 s)
assets/styles/              setup → basics → one file per component`,
  },
];
