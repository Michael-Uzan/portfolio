import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

// Plugins are registered here once: code that animates imports from this module.
// ScrollTrigger lives in `./scrollTrigger`, so it stays out of the entry chunk.
gsap.registerPlugin(ScrollToPlugin, useGSAP);

export { gsap, useGSAP };
