// Boot order mirrors the prototype: sound + chrome first, then each section top to bottom (later sections measure earlier ones).
import { initSound } from './sound';
import { initTheme, initMenu, initResumeShortcut } from './chrome';
import { initHero, heroFrame } from './hero';
import { initHow } from './how';
import { initTrips } from './trips';
import { initAbout } from './about';
import { initGarage } from './garage';
import { initNotes, initArrivals } from './notes';
import { initContact } from './contact';
import { initPlate } from './plate';
import { initBlock } from './block';

initSound();
initTheme();
initMenu(() => { heroFrame(); dispatchEvent(new Event('resize')); });
const hero = initHero();
initResumeShortcut();
initHow();
initTrips();
initArrivals();
initAbout();
initGarage();
initNotes();
initContact();
initPlate();
initBlock();
hero.start();
