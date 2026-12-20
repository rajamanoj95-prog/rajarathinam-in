// Every word on the site lives here, so all breakpoints render the same copy.
// NDA: never name the client company, its clients or internal product names here.
// Impact numbers below are the ones Raja cleared (Dec 17); don't add new figures without his OK.

export const meta = {
  title: 'Rajarathinam - Product Designer',
  description:
    'Rajarathinam M (Raja), product designer. 3+ years making complex, data-heavy software feel simple, across AI, B2B SaaS and retail & CPG.',
  url: 'https://rajarathinam.in',
  name: 'Rajarathinam M',
};

export const contact = {
  phone: { label: 'Call', display: '+91 82204 61504', href: 'tel:+918220461504', copy: '+918220461504' },
  email: { label: 'Email', display: 'rajamanoj95@gmail.com', href: 'mailto:rajamanoj95@gmail.com', copy: 'rajamanoj95@gmail.com' },
  linkedin: { label: 'LinkedIn', display: 'in/rajarathinamm', href: 'https://www.linkedin.com/in/rajarathinamm/' },
};

// The final, NDA-clean PDF goes in public/ under this name. Until it's there the switch says "coming soon".
export const resume = {
  href: '/resume.pdf',
  filename: 'Rajarathinam-M-Resume.pdf',
  meta: ['PDF · 1 page', '0.7 MB'],
};

// Home page, restructured from the Dec 20 review: intro, work, testimonials, about (+ contact), footer.
// Order and wording are plain on purpose: the bike lives in the visuals, not in the labels.

// Header + menu: label and the element id it scrolls to
export const nav: [string, string][] = [
  ['Work', 'work'],
  ['Testimonials', 'notes'],
  ['About', 'about'],
  ['Contact', 'contact'],
];

export const hero = {
  hello: "Hi, I'm Raja.",
  // second part is in accent
  role: ['A product designer who makes', 'complex, data-heavy software feel simple.'],
  // {years} renders bold; domains in the same line (friend's review: who + what + where, in one go)
  line: { years: '3+ years', rest: 'designing for AI, B2B SaaS and retail & CPG.' },
  current: { label: 'Currently at', org: 'Design Tribe Studio' },
  // drop a square photo in public/ (e.g. /raja.jpg) and set it here; until then the monogram shows
  photo: '',
  initials: 'RM',
  cta: 'See my work',
};

export type Media = { poster: string; mp4?: string; webm?: string; alt: string };
export type Trip = {
  slug: string; title: string; long: string; tags: string[]; summary: string;
  metrics: { value: string; label: string }[]; media: Media;
};

export const work = {
  title: 'Selected work',
  sub: 'Client work under NDA. Names, data and screens are white-labelled.',
  cta: 'View case study',
  trips: [
    { slug: 'agentic-workflows',
      title: 'Agentic workflows for retail analytics',
      long: 'Agentic Workflows: Designing AI-Powered Analytical Automation for a Connected Retail Platform',
      tags: ['AI agents', 'Analytics', 'B2B SaaS'],
      summary: 'Category teams spent hours each week analysing data by hand. I designed a framework where scheduled AI agents run the analysis, surface opportunities and suggest next actions.',
      metrics: [{ value: '5.5 hrs', label: 'manual analysis saved per category, every week' }, { value: '15+', label: 'opportunities surfaced per run, up from 1–2' }],
      media: { poster: '/media/agentic-poster.jpg', mp4: '/media/agentic.mp4', webm: '/media/agentic.webm', alt: 'White-labelled screens: an AI agent setup form and the weekly report it produces' } },
    { slug: 'secure-sharing',
      title: 'Secure sharing between retailers and brands',
      long: 'Building Secure Cross-Organisation Collaboration into a Retail-CPG Analytics Platform',
      tags: ['Data sharing', 'Access control', 'B2B SaaS'],
      summary: "Retailers needed to share live boards with brand partners without exposing data those partners hadn't licensed. I designed the sharing, access and partner-view flows end to end.",
      metrics: [{ value: '<2 min', label: 'to share a board, down from 30–45 min' }, { value: '0', label: 'restricted data shown to unlicensed partners' }],
      media: { poster: '/media/sharing-poster.jpg', mp4: '/media/sharing.mp4', webm: '/media/sharing.webm', alt: 'Illustration: a source board passes through an access filter, so the partner only sees licensed data' } },
  ] as Trip[],
};

// Secondary, under Selected work (friend's review). Not a link until there are explorations to show.
export const playground = {
  title: 'AI Playground',
  text: 'Side projects and experiments with AI, built after hours.',
  href: '',
  soon: 'Opening soon',
};

// OPEN ITEM: Raja to confirm the note edit ("Rajar" -> "Raja", client name replaced with "a client engagement")
export const testimonials = {
  eyebrow: 'Pillion notes',
  title: 'Testimonials',
  sub: 'From people who rode along on the work.',
  notes: [
    { kind: 'Product partner', quote: '“Exceptionally skilled at quickly turning business and product needs into thoughtful, intuitive designs that captured the essence of what we were trying to achieve.”',
      name: 'Ernesto Laval', role: 'Cofounder, MindTheContext', context: 'worked with Raja on a client engagement', source: 'Recommendation on LinkedIn, June 2026',
      full: [
        'I had the pleasure of working with Rajarathinam on a client engagement, where we collaborated closely on product and UX initiatives.',
        'Raja consistently demonstrated a strong combination of UX expertise, product understanding, and professionalism. As part of our product development process, our team would define requirements and work closely with UX to translate them into effective user experiences. Raja was exceptionally skilled at quickly turning business and product needs into thoughtful, intuitive designs that captured the essence of what we were trying to achieve.',
        'What I particularly appreciated was his ability to iterate rapidly while maintaining a high standard of quality. He would regularly bring forward alternative approaches and design options that helped the team explore solutions efficiently and make better decisions.',
        'Beyond design execution, Raja always demonstrated a broader perspective. He invested time in research, evaluated best practices, and thoughtfully considered different ways to address user and business needs rather than approaching problems from a narrow design viewpoint.',
        'He was a collaborative partner who worked effectively with product, engineering, and other stakeholders, helping move initiatives forward in a constructive and professional manner.',
        'I thoroughly enjoyed working with Raja and would highly recommend him to any organization looking for a talented UX professional with strong product thinking, user-centered design skills, and a collaborative mindset.',
      ] },
    { kind: 'Seat open', quote: '“The next recommendation goes here: one line that says what it was like to work with you.”',
      name: 'Name Surname', role: 'Role, Company', placeholder: true },
  ] as { kind: string; quote: string; name: string; role: string; context?: string; source?: string; full?: string[]; placeholder?: boolean }[],
};

export const about = {
  title: 'About',
  bio: [
    'I started on a factory floor as a production engineer, improving how things get made. That pulled me into design: I switched lanes with an M.Des in Experience Design from NIFT Delhi.',
    "Today I'm the sole product designer on an AI-native analytics platform used by large retailers and consumer brands. I own projects end to end, from research and wireframes to high-fidelity UI and handoff, working with VPs, engineers and clients until it ships.",
  ],
  path: [
    { h: 'Product Designer', org: 'Design Tribe Studio', now: true },
    { h: 'M.Des, Experience Design', org: 'NIFT Delhi' },
    { h: 'Process & Product Engineer', org: 'Manufacturing' },
    { h: 'B.E., Production Engineering', org: 'GCT Coimbatore' },
  ],
  // the old "How I work" section, folded into a short peek (friend's review: interviews cover the rest)
  peek: {
    label: 'A quick look at how I work',
    items: [
      ['One designer, the whole product', 'Research, flows, UI and handoff for a dense, data-heavy platform.'],
      ['AI that people can act on', 'I set how its copilots and agents behave, not just how they look.'],
      ['Old and new, side by side', 'Legacy modernisation, new features and agentic workflows in one product.'],
      ['Design that helps win clients', 'Mockups and concepts behind pitches, demos and industry events.'],
    ] as [string, string][],
  },
  contactTitle: "Let's talk",
  contactSub: 'Hiring, collaborating or just curious about a project? Write or call.',
};

export const footer = {
  statsTitle: 'By the numbers',
  stats: [
    { value: '3+', label: 'years designing products' },
    { value: '5+', label: 'projects shipped to production' },
    { value: '15', label: 'of the top 30 global grocers use what I design' },
    { value: '140K+', label: 'stores reached worldwide' },
  ],
  made: 'Designed in Figma, built with Astro and Claude Code. Type: Geist and Outfit.',
  bye: 'Thanks for stopping by.',
  top: 'Back to top',
  copyright: '© 2026 Rajarathinam M',
};
