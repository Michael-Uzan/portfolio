import { BINARY } from '@/config/binary.config';
import { DESKTOP_MIN_WIDTH } from '@/config/breakpoints.config';
import {
  CARD,
  FULL_PCT,
  HUB,
  PROJECT_SPOTS,
  PROJECTS_STRIP,
  SPOKE,
  TILE_HEIGHT_RATIO,
  TILE_WIDTH,
} from '@/config/projects.config';
import {
  CARD_SIDE,
  CONSTELLATION_LAYOUT,
  PROJECT_ERA,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';
import { projects } from '@/content/projects/projects';
import { round } from '@/utils/math.utils';
import type {
  Box,
  CardSide,
  ConstellationLayout,
  Point,
  ProjectSpot,
  Size,
} from '@/types/projects.types';

export function layoutFor(viewportWidth: number): ConstellationLayout {
  return viewportWidth >= DESKTOP_MIN_WIDTH
    ? CONSTELLATION_LAYOUT.desktop
    : CONSTELLATION_LAYOUT.phone;
}

/** The strip is as wide as the page allows and no taller than the screen, so a short phone still fits it. */
export function stripSize(viewportWidth: number, viewportHeight: number): Size {
  const layout = layoutFor(viewportWidth);
  const width = Math.min(viewportWidth - PROJECTS_STRIP.pagePaddingPx, PROJECTS_STRIP.maxWidthPx);
  const phone = layout === CONSTELLATION_LAYOUT.phone;
  const aspect = phone ? PROJECTS_STRIP.phoneAspect : PROJECTS_STRIP.desktopAspect;
  const screenRoom = phone
    ? viewportHeight - PROJECTS_STRIP.phoneHeadPx
    : viewportHeight * PROJECTS_STRIP.maxHeightShare;

  return { width, height: Math.min(width * aspect, screenRoom) };
}

/** Pixel sizes are drawn for a reference strip and shrink with a smaller one, so the layout keeps its proportions. */
function scaleFor(layout: ConstellationLayout, strip: Size): number {
  const refWidth = PROJECTS_STRIP.refWidthPx[layout];
  const aspect =
    layout === CONSTELLATION_LAYOUT.phone
      ? PROJECTS_STRIP.phoneAspect
      : PROJECTS_STRIP.desktopAspect;

  return Math.min(1, strip.width / refWidth, strip.height / (refWidth * aspect));
}

export function spotFor(slug: string, layout: ConstellationLayout): ProjectSpot {
  const spot = (PROJECT_SPOTS[layout] as Record<string, ProjectSpot>)[slug];
  if (!spot) {
    throw new Error(`No ${layout} spot for project ${slug}`);
  }

  return spot;
}

function tileWidthPx(slug: string, layout: ConstellationLayout): number {
  const project = projects.find((candidate) => candidate.slug === slug);
  if (!project) {
    throw new Error(`Unknown project ${slug}`);
  }
  const widths = TILE_WIDTH[layout];
  if (project.tile.size === PROJECT_TILE_SIZE.big) {
    return widths.big;
  }

  return project.era === PROJECT_ERA.ai ? widths.ai : widths.hand;
}

function centeredBox(center: Point, width: number, height: number): Box {
  return { left: center.x - width / 2, top: center.y - height / 2, width, height };
}

export function tileBox(slug: string, layout: ConstellationLayout, strip: Size): Box {
  const spot = spotFor(slug, layout);
  const width = tileWidthPx(slug, layout) * scaleFor(layout, strip);
  const center = {
    x: (spot.xPct / FULL_PCT) * strip.width,
    y: (spot.yPct / FULL_PCT) * strip.height,
  };

  return centeredBox(center, width, width * TILE_HEIGHT_RATIO);
}

export function hubBox(layout: ConstellationLayout, strip: Size): Box {
  const diameter =
    (layout === CONSTELLATION_LAYOUT.phone ? HUB.phonePx : HUB.desktopPx) * scaleFor(layout, strip);

  return centeredBox({ x: strip.width / 2, y: strip.height / 2 }, diameter, diameter);
}

export function boxCenter(box: Box): Point {
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

/** A quadratic curve from a tile to the hub, bowed sideways by `bend` × its length. */
export function spokePath(from: Point, to: Point, bend: number): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const control = { x: from.x + dx / 2 - dy * bend, y: from.y + dy / 2 + dx * bend };
  const point = (target: Point) =>
    `${round(target.x, SPOKE.decimals)},${round(target.y, SPOKE.decimals)}`;

  return `M${point(from)} Q${point(control)} ${point(to)}`;
}

/** The card opens to the right of its tile unless that runs past the strip. */
export function cardSide(tile: Box, strip: Size, cardWidth: number): CardSide {
  const needed = tile.left + tile.width + CARD.gapPx + cardWidth;

  return needed > strip.width ? CARD_SIDE.left : CARD_SIDE.right;
}

/** Where a spoke meets the hub's edge: `radius` short of the centre, along the line from the tile. */
export function spokeEnd(from: Point, hubCenter: Point, radius: number): Point {
  const dx = hubCenter.x - from.x;
  const dy = hubCenter.y - from.y;
  const distance = Math.hypot(dx, dy);

  return { x: hubCenter.x - (dx / distance) * radius, y: hubCenter.y - (dy / distance) * radius };
}

/** How far from the hub centre a spoke stops: past the ring's glyphs plus a small gap. */
export function spokeHubRadius(hubDiameter: number): number {
  return hubDiameter * HUB.ringRadiusRatio + BINARY.fontPx + SPOKE.hubGapPx;
}

/** Where the straight line from a tile's centre toward `target` leaves the tile, caption included. */
export function spokeStart(box: Box, target: Point): Point {
  const center = boxCenter(box);
  const dx = target.x - center.x;
  const dy = target.y - center.y;
  const toSide = dx === 0 ? Infinity : box.width / 2 / Math.abs(dx);
  const toEdge = dy === 0 ? Infinity : box.height / 2 / Math.abs(dy);
  const share = Math.min(toSide, toEdge);

  return { x: center.x + dx * share, y: center.y + dy * share };
}
