import { initTheme } from './modules/theme.js';
import { initNav } from './modules/nav.js';
import { initScrollEffects } from './modules/scroll.js';
import { initClock } from './modules/clock.js';
import { initTypewriter } from './modules/typewriter.js';
import { initHeroCanvas } from './modules/canvas.js';
import { initTerminal } from './modules/terminal.js';
import { initSkillFilters } from './modules/filters.js';
import { initLightbox } from './modules/lightbox.js';
import { initContact } from './modules/contact.js';
import { initGithub } from './modules/github.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

initTheme();
initNav();
initScrollEffects(prefersReducedMotion);
initClock();
initTypewriter(prefersReducedMotion);
initHeroCanvas(prefersReducedMotion);
initTerminal();
initSkillFilters();
initLightbox();
initContact();
initGithub();
