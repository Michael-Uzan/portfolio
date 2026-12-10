import { z } from 'zod';
import {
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
const BULLETS_MAX = 3;
const HAND_BULLETS_MIN = 2;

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

const eraPanelSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal(ERA_PANEL_KIND.ai), text }),
  z.object({
    kind: z.literal(ERA_PANEL_KIND.hand),
    bullets: z.array(text).min(HAND_BULLETS_MIN).max(BULLETS_MAX),
  }),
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
  built: z.object({ title: text, bullets: z.array(text).min(1).max(BULLETS_MAX) }),
  diagram: projectDiagramSchema.optional(),
  eraPanel: eraPanelSchema,
  replay: z.array(text).optional(),
});

export const projectsSchema = z.array(projectSchema);
