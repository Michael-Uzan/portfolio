import { DETAIL_KIND } from '@/consts/projects.consts';
import type { ProjectDetail } from '@/types/projects.types';

/** From Pokedex: backend/app.py, backend/utils/*, frontend/src/{interfaces,utils,store}. */
export const pokedexDetails: ProjectDetail[] = [
  {
    kind: DETAIL_KIND.table,
    title: 'API',
    columns: ['Method', 'Path', 'What it does'],
    rows: [
      ['POST', '/', 'Filter, sort and page the Pokédex; returns one page and the totals'],
      ['POST', '/by-name', 'Fetch the Pokémon you caught, by name (400 if names is not a list)'],
    ],
    note: 'Bad input never crashes a query: an unknown sort field is ignored, and page sizes other than 25 or 50 fall back to 25.',
  },
  {
    kind: DETAIL_KIND.code,
    title: 'One query, all the controls',
    intro: 'Every filter, the sort and the page go in one request body:',
    label: 'POST /',
    code: `// request
{
  "page": 1,
  "perPage": 25,
  "filterBy": { "name": "charm", "type": "Fire", "attackMin": 50 },
  "sortBy": { "field": "attack", "order": "desc" }
}
// response
{
  "items": [{ "number": 5, "name": "Charmeleon", "attack": 64, "imageUrl": "…" }, …],
  "page": 1, "perPage": 25, "total": 2, "totalPages": 1
}`,
  },
  {
    kind: DETAIL_KIND.code,
    title: 'Two shapes of a Pokémon',
    intro:
      'The API speaks Python snake_case; one mapper turns it into the camelCase the React side uses, and merges the two type fields into a list.',
    label: 'IPokemon.ts',
    code: `// from the API
type IPokemonApi = {
  number: number; name: string; imageUrl: string;
  type_one: IPokemonType; type_two: IPokemonType;
  hit_points: number; attack: number; defense: number;
  special_attack: number; special_defense: number;
  speed: number; total: number; generation: number; legendary: boolean;
};
// in the app
type IPokemon = {
  number: number; name: string; imageUrl: string;
  types: IPokemonType[]; // [type_one, type_two] without blanks
  hitPoints: number; specialAttack: number; specialDefense: number;
  // …attack, defense, speed, total, generation, legendary
};`,
  },
  {
    kind: DETAIL_KIND.facts,
    title: 'Numbers',
    items: [
      { label: 'Pokémon', value: '800' },
      { label: 'Page sizes', value: '25 or 50' },
      { label: 'Search delay', value: '300 ms debounce' },
      { label: 'Name filter', value: 'Case-insensitive regex' },
      { label: 'Catches', value: 'Kept in session storage' },
      { label: 'Hosting', value: 'Vercel (React), Render (Flask)' },
    ],
  },
];
