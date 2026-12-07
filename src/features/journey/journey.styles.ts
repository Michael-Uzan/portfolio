import type { CSSProperties } from 'react';
import { ROUTE } from '@/config/journey.config';

/** Room under the route so the rabbit can reach the end at mid-screen. */
export const JOURNEY_TAIL_STYLE: CSSProperties = { paddingBottom: `${ROUTE.tailSvh}svh` };
