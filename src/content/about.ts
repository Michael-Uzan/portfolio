import type { About } from '@/types/about.types';

/** The About section's text. Wrap words in **double stars** to highlight them; \n in a paragraph starts a new line. */
export const about: About = {
  paragraphs: [
    "I'm a **Full-Stack & Agentic AI Engineer** with **6 years** of building production software.",
    'I started out building **React games** and moved on to **full-stack** platforms for e-commerce and fintech. Then I took the red pill and became an **AI Engineer**.',
    'I love **learning** something new every day, being a **team player** and making a **real impact**.\n**Human first**: kind and friendly above all.\u00a0**^‿^**',
  ],
  cards: [
    {
      id: 'agents',
      title: 'AI AGENTS',
      body: 'I build **agents** that do real work for users and developers. One workflow cut bug investigation by **40%**, another turns product specs into pull requests.',
    },
    {
      id: 'frontend',
      title: 'FRONTEND',
      body: 'I turn complex ideas into **interactive** screens used by many people, like 3D showrooms for **LEGO** and **Tilebar**. Fast, easy to use and fun to engage with.',
    },
    {
      id: 'backend',
      title: 'BACKEND',
      body: 'I build the side users never see but strongly feel, from secure sign-in and API integrations to the **microservices** behind an AI image platform.',
    },
  ],
  offScreen: {
    label: '> off matrix:',
    text: 'music, cooking, swimming, meditation, books.',
  },
};
