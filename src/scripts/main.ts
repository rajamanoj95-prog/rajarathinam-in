// Boot order mirrors the prototype: sound + chrome first, then each section top to bottom (later sections measure earlier ones).
import { initSound } from './sound';
import { initTheme, initResumeShortcut } from './chrome';
import { initNav } from './nav';
import { initHero, heroFrame } from './hero';
import { initAbout } from './about';
import { initNotes, initArrivals } from './notes';
import { initContact } from './contact';
import { initPlate } from './plate';
import { initGate } from './gate';
import { initLoops, initOdo } from './work';

initSound();
initTheme();
initNav(() => { heroFrame(); dispatchEvent(new Event('resize')); });
const hero = initHero();
initResumeShortcut();
initArrivals();
initAbout();
initNotes();
initContact();
initPlate();
initGate();
initLoops();
initOdo();
hero.start();
