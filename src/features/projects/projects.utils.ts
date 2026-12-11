import { PROJECT_STATUS } from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { MOTION_STATE, STATUS_LINE } from './projects.consts';
import type { MotionState } from './projects.types';

export function statusLine(project: Project): string {
  if (project.status === PROJECT_STATUS.local) {
    return `${project.kind} · ${STATUS_LINE.local}`;
  }

  return STATUS_LINE[project.status];
}

/** First line of a by-hand era panel: `Every line typed by hand, 2023.` */
export function typedByHandLine(year: number): string {
  return `Every line typed by hand, ${String(year)}.`;
}

/** Reduced motion: a still frame. Off screen: everything holds. */
export function motionState(reducedMotion: boolean, inView: boolean): MotionState {
  if (reducedMotion) {
    return MOTION_STATE.off;
  }

  return inView ? MOTION_STATE.running : MOTION_STATE.paused;
}
