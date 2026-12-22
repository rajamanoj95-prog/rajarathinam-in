// Every word on the site lives here, so all breakpoints render the same copy.
// NDA: never name the client company, its clients or internal product names here.
// Impact numbers below are the ones Raja cleared (Dec 17); don't add new figures without his OK.

export const meta = {
  title: 'Rajarathinam - Product Designer',
  description:
    'Rajarathinam M (Raja), product designer in Bengaluru. I make complex products feel simple: AI-native enterprise software for retail and CPG.',
  url: 'https://rajarathinam.in',
  name: 'Rajarathinam M',
};

export const contact = {
  phone: { label: 'Call', display: '+91 82204 61504', href: 'tel:+918220461504', copy: '+918220461504' },
  email: { label: 'Email', display: 'rajamanoj95@gmail.com', href: 'mailto:rajamanoj95@gmail.com', copy: 'rajamanoj95@gmail.com' },
  linkedin: { label: 'LinkedIn', display: 'in/rajarathinamm', href: 'https://www.linkedin.com/in/rajarathinamm/' },
  place: 'Bengaluru, IN',
};

// The final, NDA-clean PDF goes in public/ under this name. Until it's there the switch says "coming soon".
export const resume = {
  href: '/resume.pdf',
  filename: 'Rajarathinam-M-Resume.pdf',
  meta: ['PDF · 1 page', '0.7 MB'],
};

// Menu "Route": label + element id it scrolls to
export const stops: [string, string][] = [
  ['Start', 'top'],
  ['How I work', 'howStart'],
  ['Selected work', 'work'],
  ['About', 'about'],
  ['AI Playground', 'garage'],
  ['Testimonials', 'notes'],
  ['Contact', 'contact'],
];

type Spec = { dt: string; dd: string; small?: string };
export type Reading = {
  eye: string; line: string; value: string; unit: string; sub: string; spec: Spec[];
  // mobile placement of the text block inside the 100svh stage
  pos: string; center?: boolean;
};

export const hero = {
  hello: 'Hello, I am Raja',
  headline: ['I make complex products', 'feel simple.'], // second part is in accent
  role: 'Product Designer @ Design Tribe',
  cue: 'Scroll to ride',
  readings: [
    { eye: '', line: '', value: '3+', unit: 'Years', sub: 'AI B2B SaaS • Retail CPG', pos: 'top:92px',
      spec: [{ dt: 'Designing since', dd: 'Jan 2023', small: 'Intern to Product Designer' }, { dt: 'Open to work in', dd: 'Bengaluru, India', small: 'Hybrid · In-office · Remote' }] },
    { eye: 'Projects shipped', line: 'Turning ideas into experiences', value: '5+', unit: 'Projects', sub: 'Solving problems through design', pos: 'bottom:64px',
      spec: [{ dt: 'Shipped', dd: 'To production' }, { dt: 'Owned', dd: 'Research to handoff' }] },
    { eye: 'Design at scale', line: 'Designing for leading grocers', value: '15', unit: 'of top 30', sub: 'Enabling smarter retail experiences', pos: 'bottom:60px', center: true,
      spec: [{ dt: 'Customers', dd: 'Global grocers' }, { dt: 'Partners', dd: 'CPG brands' }] },
    { eye: 'Real-world reach', line: 'Designing for everyday retail', value: '140K', unit: 'Stores', sub: 'Supporting retail operations worldwide', pos: 'top:96px',
      spec: [{ dt: 'Store type', dd: 'Grocery retail' }, { dt: 'Reach', dd: 'Stores worldwide' }] },
  ] as Reading[],
};

export const how = {
  eyebrow: 'Riding rules',
  title: 'How I work',
  statement:
    'I design a retail analytics platform that grocers and CPG brands use to manage, shape and optimise their categories: assortment, promotions, and stores. I also set how its AI copilots and agents behave.',
  rules: [
    { tab: 'Sole designer', icon: 'person', h: 'One designer, the whole product.',
      p: 'Being the sole product designer on the team, I have been working under the Design Director on AI-native enterprise software for the retail and CPG industry.',
      from: 'Sole product designer' },
    { tab: 'Platform', icon: 'layers', h: 'One decision layer for retail.',
      p: 'The platform brings merchandising, store intelligence, assortment and supply chain into a single AI-driven decision layer, used by large retail organisations around the world.',
      from: 'AI-native platform' },
    { tab: 'Scope', icon: 'spark', h: 'Old modules, new features, AI agents.',
      p: 'Legacy modernisation, new features from client and market needs, copilot and agentic workflows, analytics dashboards and cross-organisation data sharing, all in a dense, data-heavy product.',
      from: 'Copilots · agents · dashboards' },
    { tab: 'Ownership', icon: 'route', h: 'Research to production handoff.',
      p: 'Every project is mine end to end: research, wireframes, interaction design and high-fidelity UI, aligning with VPs, engineers and clients until the product is shipped.',
      from: 'End-to-end ownership' },
    { tab: 'Pitches', icon: 'screen', h: 'Design that helps win clients.',
      p: 'I design the mockups and concepts behind client pitches, product demos and industry events, so the team walks in with something people can see.',
      from: 'Pitches · demos · events' },
  ],
};

export type Trip = {
  slug: string; fig: 'share' | 'agent'; title: string; summary: string;
  kpi: { value: string; label: string };
  impact: [string, string][]; // [label, value]; the 3rd row shows on desktop and on the case page
};

export const work = {
  eyebrow: 'Trips',
  title: 'Selected work',
  cta: 'View case study',
  trips: [
    { slug: 'secure-sharing', fig: 'share',
      title: 'Building Secure Cross-Organisation Collaboration into a Retail-CPG Analytics Platform',
      summary: "Retailers needed to share live boards with brand partners without exposing data those partners hadn't licensed. I designed the sharing, access and partner-view flows end to end.",
      kpi: { value: '40% → <2%', label: 'of shared boards broke on opening. Target: under 2%.' },
      impact: [['Time to share a board', '30–45 → <2 min'], ['Picking recipients', '700+ users → 1 group'], ['Restricted data shown to unlicensed partners', '0']] },
    { slug: 'agentic-workflows', fig: 'agent',
      title: 'Agentic Workflows: Designing AI-Powered Analytical Automation for a Connected Retail Platform',
      summary: 'Category teams spent hours each week analysing data by hand. I designed a framework where scheduled AI agents run the analysis, surface opportunities and suggest next actions.',
      // OPEN ITEM: Raja to supply the real "after" value for this trip
      kpi: { value: '−5.5 hrs', label: 'of manual analysis saved per category, every week. AI agents now run it.' },
      impact: [['Opportunities surfaced per run', '1–2 → 15+'], ['Agent types on one framework', '4 → 8+'], ['Redesigns to add a new agent', '0']] },
  ] as Trip[],
};

export const about = {
  eyebrow: 'Rear view',
  title: 'About',
  // Off until the About detail page exists (Raja, Dec 18)
  more: { label: 'More about me', href: '/about', enabled: false },
  // newest first; t = line under the drum, r = range, l = length, p = place
  stops: [
    { year: 'Now', h: 'Open to opportunities', org: 'Bengaluru · Hybrid · In-office · Remote', r: 'Now', l: 'Open to work in', p: 'Bengaluru, India',
      t: 'Looking for my next ride: complex products where design decides how fast people can act.' },
    { year: '2023', h: 'Product Designer', org: 'Design Tribe Studio', r: 'Aug 2023 – Now', l: '3 yrs 5 mos', p: 'Remote',
      t: 'AI-native enterprise software for retail and CPG, end to end, as the sole product designer under the Design Director.' },
    { year: '2023', h: 'Design Intern', org: 'Design Tribe Studio', r: 'Jan – Jul 2023', l: '7 mos', p: 'Remote',
      t: 'Joined while finishing my M.Des. UI execution, component building and assets for live products.' },
    { year: '2023', h: 'Design Intern', org: 'HT Media', r: 'Feb – Jul 2023', l: '6 mos', p: 'Remote',
      t: "Product design for two consumer apps at one of India's largest media groups." },
    { year: '2022', h: 'UX Designer Intern', org: 'Afterconcept, New Delhi', r: 'Jun – Aug 2022', l: '3 mos', p: 'New Delhi',
      t: 'A short studio internship designing websites under real project constraints.' },
    { year: '2021', h: 'M.Des, Experience Design', org: 'NIFT Delhi', r: 'Aug 2021 – May 2023', l: '1 yr 10 mos', p: 'New Delhi',
      t: 'Switched lanes from engineering into design research and user experience design.' },
    { year: '2017', h: 'Process & Product Engineer', org: 'Chheda Electricals, Satara', r: 'Oct 2017 – Feb 2020', l: '2 yrs 5 mos', p: 'Satara',
      t: 'Two and a half years on a factory floor: production layouts and process improvement.' },
    { year: '2013', h: 'B.E., Production Engineering', org: 'GCT, Coimbatore', r: '2013 – 2017', l: '4 yrs', p: 'Coimbatore',
      t: 'Where the ride started: how things get made, measured and improved.' },
  ],
};

// OPEN ITEM: all three bays are placeholders until Raja has AI projects to show
export const playground = {
  eyebrow: 'Garage',
  title: 'AI Playground',
  sub: 'Side projects and experiments with AI, built after hours.',
  // Off until there are explorations to show (Raja, Dec 18)
  more: { label: 'See all explorations', href: '/playground', enabled: false },
  bays: [
    { title: 'Exploration title', text: 'One line on what you built with AI, and what it taught you about designing for it.', meta: 'Tool · 2026', href: '' },
    { title: 'Exploration title', text: 'One line on the problem you poked at, and the prototype that came out of it.', meta: 'Tool · 2026', href: '' },
    { title: 'Exploration title', text: 'One line on an experiment, a pattern or a small AI tool you made for yourself.', meta: 'Tool · 2026', href: '' },
  ],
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
    { kind: 'Colleague', quote: '“His ability to understand complex business requirements, particularly in industrial and AI-driven workflows, and translate them into intuitive user experiences is one of his key strengths.”',
      name: 'Manirathinam Jayasankar', role: 'Principal Designer, Design Tribe Studio', context: 'senior to Raja, did not manage him directly', source: 'Recommendation on LinkedIn, December 2026',
      full: [
        "I've been working with Raja, and one of the things I appreciate most about him is his ability to learn quickly and his willingness to contribute beyond his immediate responsibilities.",
        'Raja brings strong product thinking and valuable insights to every project he works on. His ability to understand complex business requirements, particularly in industrial and AI-driven workflows, and translate them into intuitive user experiences is one of his key strengths.',
        'He is a strong team player, receptive to feedback, and collaborates effectively with cross-functional teams. His curiosity and positive attitude make him a pleasure to work with.',
        'Raja is a great asset to our organisation, and I look forward to continuing to work with him.',
      ] },
  ] as { kind: string; quote: string; name: string; role: string; context?: string; source?: string; full?: string[]; placeholder?: boolean }[],
};

export const contactSection = {
  eyebrow: 'Chai stop',
  title: 'Contact',
  sub: "Open to product design roles in Bengaluru: hybrid, in-office or remote. Let's talk over chai.",
  how: 'Push the top switch through <b>RUN</b> to <b>START</b>, or just tap it. Sound on for the thump.',
  skip: 'Download resume anyway',
};

export const plate = {
  eyebrow: 'Under the tank',
  title: "How it's made",
  version: 'v0.1 · 2026',
  sub: "Every machine carries a plate saying how it was built. This is this site's. Leave your mark on it before you ride off.",
  model: 'Trip meter',
  number: 'RM-BLR-23',
  rows: [
    { dt: 'Frame', dd: 'Astro', small: 'Built with Claude Code, mobile first' },
    { dt: 'Type', dd: 'Nohemi, Geist, Geist Mono', small: 'Numbers, words, labels' },
    { dt: 'Paint', swatches: true, small: '#0074E8 by day, #FFB000 by night' },
    { dt: 'Sound', dd: 'Web Audio, off by default', small: 'Ticks, detents and a single-cylinder thump' },
    { dt: 'Designed', dd: 'Figma', small: 'In Bengaluru, between night rides' },
  ] as { dt: string; dd?: string; small: string; swatches?: boolean }[],
  bye: ['Thanks for riding', 'along.'],
  copyright: '© 2026 Rajarathinam M',
  domain: 'rajarathinam.in',
};
