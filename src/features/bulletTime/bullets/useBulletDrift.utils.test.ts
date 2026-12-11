import gsap from 'gsap';
import { describe, expect, it } from 'vitest';
import { GROUP_ZONE } from '@/consts/bulletTime.consts';
import type { DotSpec, GroupSpec } from '@/types/bulletTime.types';
import { createGroupTweens } from './useBulletDrift.utils';

function dot(id: string, pulse: boolean): DotSpec {
  const sprite = 'left' as const;

  return { id, sprite, pulse, x: 0, y: 0, sizePx: 10, sway: { x: 2, y: 2 }, durationS: 1 };
}

const spec: GroupSpec = {
  id: 'group',
  zone: GROUP_ZONE.left,
  xPct: 50,
  yPct: 50,
  drift: { x: 4, y: 4 },
  durationS: 2,
  dots: [dot('still', false), dot('breathing', true)],
};

function createRoot(html: string): HTMLElement {
  const root = document.createElement('div');
  root.innerHTML = html;

  return root;
}

describe('createGroupTweens', () => {
  it('returns nothing when the group is not on the page', () => {
    expect(createGroupTweens(createRoot(''), spec)).toEqual([]);
  });

  it('sways the group and each dot on both axes, and pulses only the breathing dot', () => {
    const root = createRoot(
      '<div data-group="group"><i data-dot="still"></i><i data-dot="breathing"></i></div>',
    );

    const tweens = createGroupTweens(root, spec);

    const tweensOf = (selector: string) => gsap.getTweensOf(root.querySelector(selector)).length;
    expect(tweensOf('[data-group="group"]')).toBe(2);
    expect(tweensOf('[data-dot="still"]')).toBe(2);
    expect(tweensOf('[data-dot="breathing"]')).toBe(3);
    expect(tweens).toHaveLength(7);
    tweens.forEach((tween) => {
      tween.kill();
    });
  });
});
