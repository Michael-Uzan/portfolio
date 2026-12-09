import type { Project } from '@/types/projects.types';
import { aiProjects } from './projects.ai';
import { handProjects } from './projects.hand';

/** Chronological: the order drives the constellation count, page prev/next and "program n / 8". */
export const projects: Project[] = [...handProjects, ...aiProjects];
