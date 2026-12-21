// Pillion guide: a rider on the back of the bike. No server and no model: it matches your question against the site's own
// topics, answers in a line or two, and offers to take you there (scrolls to the section, or to the right trip).
import { $, root, scrollToY } from './core';
import { play } from './sound';
import { work, how, pillion, contact, tools } from '../content/site';

type Topic = { k: RegExp; a: string; go?: [string, string] };
const T: Topic[] = [
  { k: /shar|access|partner|secur|permission|board/, a: `${work.trips[0].summary} Result: sharing a board went from 30–45 minutes to under 2.`, go: ['Show me the trip', 'work:0'] },
  { k: /agent|agentic|ai\b|automation|copilot|weekly|report/, a: `${work.trips[1].summary} Result: about 5.5 hours of manual analysis saved per category, every week.`, go: ['Show me the trip', 'work:1'] },
  { k: /work|process|how does|approach|role|sole|own|rules/, a: how.statement, go: ['Show me how I work', 'howStart'] },
  { k: /resume|cv|download|hire|pdf/, a: 'The resume download is in the contact section, with a plain Download resume button.', go: ['Take me there', 'resumeBox'] },
  { k: /contact|email|mail|phone|call|reach|linkedin|talk/, a: `Email ${contact.email.display}, call ${contact.phone.display}, or find Raja on LinkedIn (${contact.linkedin.display}).`, go: ['Take me there', 'contact'] },
  { k: /tool|stack|figma|claude|software/, a: `Daily tools: ${tools.items.map((t) => t.n).join(', ')}.`, go: ['Show the tool stack', 'tools'] },
  { k: /about|who|background|experience|story|career|journey|years/, a: 'Raja is a product designer with 3+ years in AI, B2B SaaS and retail & CPG, who started in manufacturing engineering before design school.', go: ['Show the journey', 'about'] },
  { k: /testimon|recommend|said|feedback|people/, a: 'Colleagues and partners leave notes in the Testimonials section.', go: ['Take me there', 'notes'] },
  { k: /game|play|fun|pothole/, a: 'Scroll to the pit stop at the very end and tap to jump the potholes.', go: ['Take me there', 'pit'] },
];

export function initPillion() {
  const btn = $('plBtn'), dlg = $<HTMLDialogElement>('plDlg'), log = $('plLog'), form = $<HTMLFormElement>('plForm'), q = $<HTMLInputElement>('plQ'), chips = $('plChips');
  const add = (t: string, who: 'bot' | 'me', go?: [string, string]) => {
    const p = document.createElement('p'); p.className = 'pl-m ' + who; p.textContent = t; log.append(p);
    if (go) { const b = document.createElement('button'); b.type = 'button'; b.className = 'pl-go'; b.textContent = go[0] + ' →'; b.addEventListener('click', () => { dlg.close(); jump(go[1]); }); log.append(b); }
    log.scrollTop = log.scrollHeight;
  };
  function jump(id: string) {
    play('tick');
    const [h, i] = id.split(':');
    const el = document.getElementById(h); if (!el) return;
    const y = el.getBoundingClientRect().top + scrollY;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => scrollTo({ top: y + (i !== undefined ? 4 : 0), behavior: reduced || i !== undefined ? 'auto' : 'smooth' }), 120);
    // Selected work is a pinned track: tapping a trip's heading jumps to that step (see trips.ts)
    if (i !== undefined) setTimeout(() => { const hb = el.querySelectorAll<HTMLElement>('.wk-h')[+i]; if (hb && hb.getAttribute('aria-expanded') !== 'true') hb.click(); }, 300);
  }
  function ask(text: string) {
    const s = text.trim(); if (!s) return;
    add(s, 'me'); q.value = '';
    const hit = T.find((t) => t.k.test(s.toLowerCase()));
    setTimeout(() => hit ? add(hit.a, 'bot', hit.go) : add(pillion.fallback, 'bot'), 260);
  }
  btn.addEventListener('click', () => { dlg.showModal(); root.classList.add('menu-open'); play('menuOpen'); q.focus({ preventScroll: true }); });
  const close = () => { root.classList.remove('menu-open'); };
  dlg.addEventListener('close', close);
  $('plX').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  chips.addEventListener('click', (e) => { const b = (e.target as Element).closest('button'); if (b) ask(b.textContent!); });
  form.addEventListener('submit', (e) => { e.preventDefault(); ask(q.value); });
  // the button hides while the footer plate or pit stop would sit under it? no: it stays; only the menu overlay hides it
}
