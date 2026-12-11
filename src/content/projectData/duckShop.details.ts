import { DETAIL_KIND } from '@/consts/projects.consts';
import type { ProjectDetail } from '@/types/projects.types';

/** From rubber-ducky-angular: src/app/{app-routing.module,interfaces,services,pipes}. */
export const duckShopDetails: ProjectDetail[] = [
  {
    kind: DETAIL_KIND.code,
    title: 'Routes',
    intro:
      'The shop pages nest under one layout. A resolver loads the duck before its page or edit form opens, so neither ever shows half-empty.',
    label: 'app-routing.module.ts',
    code: `/#/                                   home
/#/rubber-ducks                       shop layout
  ├─ products                         catalogue + filters
  ├─ products/details/:duckId         one duck   ← DuckResolver
  ├─ reviews                          all reviews
  └─ cart                             cart + pay
/#/edit/:duckId?                      add or edit ← DuckResolver`,
  },
  {
    kind: DETAIL_KIND.code,
    title: 'Data shapes',
    label: 'interfaces/*.ts',
    code: `interface IDuck {
  _id?: string; name: string; price: number;
  details: string; inStock: boolean; category: string; img: string;
}
interface IReview {
  _id?: string; name: string; rating: number; description: string; at?: number;
  to?: { duckId?: string; duckName: string; duckImg: string };
}
interface ICartItem {
  item: { _id?: string; name: string; price: number; img: string };
  quantity: number;
}`,
  },
  {
    kind: DETAIL_KIND.list,
    title: 'How a filter flows',
    intro: 'No component holds the list. The services own the data as streams:',
    items: [
      'The filter form calls setFilter on DuckService.',
      'The new filter goes into a BehaviorSubject.',
      'loadDucks filters by name (regex), max price, stock and category.',
      'The result is pushed into ducks$, and every page subscribed to it redraws.',
      'Cart and reviews work the same way, each with its own BehaviorSubject.',
    ],
  },
  {
    kind: DETAIL_KIND.facts,
    title: 'Built with',
    items: [
      { label: 'Framework', value: 'Angular 12' },
      { label: 'State', value: 'RxJS streams in services' },
      { label: 'Data', value: 'In-memory, no server' },
      { label: 'Pipes', value: 'sort, first-capital, date' },
      { label: 'Hosting', value: 'GitHub Pages' },
    ],
  },
];
