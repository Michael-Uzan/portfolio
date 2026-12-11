import type { Project } from '@/types/projects.types';
import { awsTodo } from './projectData/awsTodo';
import { duckShop } from './projectData/duckShop';
import { hlid } from './projectData/hlid';
import { lazyApply } from './projectData/lazyApply';
import { memoryGame } from './projectData/memoryGame';
import { pokedex } from './projectData/pokedex';
import { portfolio } from './projectData/portfolio';
import { trelloClone } from './projectData/trelloClone';

/** The five projects typed by hand, oldest first. */
export const handProjects: Project[] = [duckShop, trelloClone, memoryGame, awsTodo, pokedex];

/** The three projects built with AI, oldest first. */
export const aiProjects: Project[] = [portfolio, lazyApply, hlid];

/** Chronological: the order drives the constellation count, page prev/next and "program n / 8". */
export const projects: Project[] = [...handProjects, ...aiProjects];
