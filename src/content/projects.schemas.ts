import { z } from 'zod';
import {
  DETAIL_KIND,
  ERA_PANEL_KIND,
  HIGHLIGHT_KIND,
  PROJECT_ERA,
  PROJECT_STATUS,
  PROJECT_TEAM,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';

const text = z.string().trim().min(1);
const image = z.string().min(1);
const MIN_YEAR = 2015;
const MAX_YEAR = 2030;
const STACK_MAX = 6;
const NODES_MIN = 2;
const NODES_MAX = 4;
const TAUGHT_COUNT = 3;
const FEATURES_MIN = 4;
const FEATURES_MAX = 8;
const DETAILS_MAX = 7;
const DETAIL_ITEMS_MIN = 2;
const DETAIL_ITEMS_MAX = 8;
const COLUMNS_MIN = 2;
const COLUMNS_MAX = 4;
const CODE_LINES_MAX = 24;

export const projectHighlightSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal(HIGHLIGHT_KIND.stat),
    value: z.number(),
    prefix: z.string().optional(),
    suffix: z.string().optional(),
    label: text,
  }),
  z.object({ kind: z.literal(HIGHLIGHT_KIND.shot), image, caption: text }),
]);

export const projectDiagramSchema = z.object({
  title: text,
  nodes: z
    .array(z.object({ icon: text, title: text, text, never: text.optional() }))
    .min(NODES_MIN)
    .max(NODES_MAX),
});

/** One "What I built" feature: a short name, then what it does and the tech behind it. */
export const projectFeatureSchema = z.object({ name: text, text });

const detailHead = { title: text, intro: text.optional() };

/** A technical block on the project page: a list, a table, a code excerpt, key facts or a picture. */
export const projectDetailSchema = z
  .discriminatedUnion('kind', [
    z.object({
      kind: z.literal(DETAIL_KIND.list),
      ...detailHead,
      items: z.array(text).min(DETAIL_ITEMS_MIN).max(DETAIL_ITEMS_MAX),
    }),
    z.object({
      kind: z.literal(DETAIL_KIND.table),
      ...detailHead,
      columns: z.array(text).min(COLUMNS_MIN).max(COLUMNS_MAX),
      rows: z.array(z.array(text)).min(1),
      note: text.optional(),
    }),
    z.object({ kind: z.literal(DETAIL_KIND.code), ...detailHead, label: text, code: text }),
    z.object({ kind: z.literal(DETAIL_KIND.image), ...detailHead, image, alt: text }),
    z.object({
      kind: z.literal(DETAIL_KIND.facts),
      title: text,
      items: z
        .array(z.object({ label: text, value: text }))
        .min(DETAIL_ITEMS_MIN)
        .max(DETAIL_ITEMS_MAX),
    }),
  ])
  .superRefine((block, context) => {
    if (block.kind === DETAIL_KIND.table) {
      block.rows.forEach((row, i) => {
        if (row.length !== block.columns.length) {
          context.addIssue({
            code: 'custom',
            message: 'row width must match columns',
            path: ['rows', i],
          });
        }
      });
    }
    if (block.kind === DETAIL_KIND.code && block.code.split('\n').length > CODE_LINES_MAX) {
      context.addIssue({
        code: 'custom',
        message: `code is over ${String(CODE_LINES_MAX)} lines`,
        path: ['code'],
      });
    }
  });

/** What the project taught me: always three points. */
const bullets = z.array(text).length(TAUGHT_COUNT);

const eraPanelSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal(ERA_PANEL_KIND.ai), text, bullets }),
  z.object({ kind: z.literal(ERA_PANEL_KIND.hand), bullets }),
]);

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: text,
  year: z.number().int().min(MIN_YEAR).max(MAX_YEAR),
  era: z.enum([PROJECT_ERA.hand, PROJECT_ERA.ai]),
  status: z.enum([
    PROJECT_STATUS.live,
    PROJECT_STATUS.retired,
    PROJECT_STATUS.here,
    PROJECT_STATUS.local,
  ]),
  kind: text,
  team: z.enum([PROJECT_TEAM.solo, PROJECT_TEAM.team]),
  credit: text.optional(),
  repoUrl: z.url(),
  liveUrl: z.url().optional(),
  demoLogin: z.object({ user: text, password: text }).optional(),
  pitch: text,
  proofPoints: z.tuple([text, text]),
  stack: z.array(text).min(1).max(STACK_MAX),
  tile: z.object({ image, size: z.enum([PROJECT_TILE_SIZE.big, PROJECT_TILE_SIZE.normal]) }),
  card: z.object({ image, mediaLabel: text }),
  /** `video`: a muted demo clip that plays in the hero, with `image` as its poster. */
  hero: z.object({ image, video: image.optional(), gallery: z.array(image) }),
  highlights: z.tuple([
    projectHighlightSchema,
    projectHighlightSchema,
    projectHighlightSchema,
    projectHighlightSchema,
  ]),
  problem: z.object({ title: text, text }).optional(),
  built: z.object({
    title: text,
    features: z.array(projectFeatureSchema).min(FEATURES_MIN).max(FEATURES_MAX),
  }),
  diagram: projectDiagramSchema.optional(),
  eraPanel: eraPanelSchema,
  details: z.array(projectDetailSchema).max(DETAILS_MAX).optional(),
  replay: z.array(text).optional(),
});

export const projectsSchema = z.array(projectSchema);
