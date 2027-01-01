// Boot order mirrors the prototype: sound + chrome first, then each section top to bottom (later sections measure earlier ones).
import { initSound } from './sound';
import { initTheme, initMenu, initResumeShortcut } from './chrome';
import { initHero, heroFrame } from './hero';
import { initAbout } from './about';
import { initNotes, initArrivals } from './notes';
import { initContact } from './contact';
import { initPlate } from './plate';
import { initCue } from './cue';
import { initGate } from './gate';
import { initLoops, initOdo } from './work';

initSound();
initTheme();
initMenu(() => { heroFrame(); dispatchEvent(new Event('resize')); });
const hero = initHero();
initResumeShortcut();
initArrivals();
initAbout();
initNotes();
initContact();
initPlate();
initCue();
initGate();
initLoops();
initOdo();
hero.start();
