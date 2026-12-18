# rajarathinam.in

Raja's portfolio: "Trip meter", a motorbike instrument cluster on a night ride. Built with [Astro](https://astro.build), no client framework, ~13 KB of gzipped JS.

The approved design is the single responsive prototype in `design-reference/prototype-site.html` (copied from the project's `handoff/design/site.html`). This repo reproduces it section by section; screenshots of both match at every tested width (see QA below).

## Run it

Requires Node 22.23.4 or newer (Astro 7).

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve dist/ locally
```

Tip: the start-up loader plays once per browser tab. To see it again, run `sessionStorage.removeItem('rm-boot')` in the console and reload.

## Where things live

| What | Where |
|---|---|
| Every word on the site | `src/content/site.ts` (one file, so phone, tablet and desktop show the same copy) |
| Sections, one component each | `src/components/` (Loader, Header, Hero, HowIWork, SelectedWork, About, Playground, Testimonials, Contact, Plate) |
| Styles | `src/styles/`, loaded in numeric order by `index.css`. The order is the prototype's cascade; later files override earlier ones, so don't reorder them |
| Interactions | `src/scripts/`, one module per section, started in order from `main.ts` |
| Prototype sync | `tools/slice_css.py` re-slices the prototype's stylesheet into `src/styles/` when the design changes |
| Placeholder pages | `src/pages/work/[slug].astro` (case studies), `src/pages/about.astro`; both `noindex` |

### Breakpoints

Layout switches by CSS media queries only. Scripts read `matchMedia` only where geometry differs (the hero dial placements and the hand-off into How I work).

| Width | Layout | Hero dial placements |
|---|---|---|
| < 600 | Phone | `P`, viewBox 393×659 |
| 600–1023 | Tablet portrait: one 720px column | `PP`, viewBox 834×1112 |
| 1024–1279 | Tablet landscape / small laptop | `PT`, viewBox 1180×820 |
| ≥ 1280 | Desktop, 1200px column | `PD`, viewBox 800×800 |
| ≥ 1024 and height ≤ 800 | Short-screen tightening | |

### Scroll engine

Pinned sections use `position: sticky` inside tall "tracks", and each section's script maps the scroll position to its step, with a directional snap when scrolling stops. This is the prototype's engine, ported unchanged in behaviour. GSAP was in the original brief; it was left out because it would replace tuned, working behaviour with no visible gain and add weight.

## Content still to come (don't invent these)

- **Resume:** put the final, NDA-clean PDF at `public/resume.pdf`. Until it exists, the switch and the "Download resume anyway" button say "Coming soon" instead of downloading. The sample resume in the handoff folder names an internal product and confidential figures: never publish it.
- Trip 02 "after" value (`work.trips[1].kpi`).
- AI Playground projects (`playground.bays`). "See all explorations" is hidden (`playground.more.enabled`).
- About detail page. "More about me" is hidden (`about.more.enabled`).
- Case-study pages (stubs at `/work/secure-sharing` and `/work/agentic-workflows`).
- Raja to confirm the testimonial edit ("Rajar" → "Raja", client name replaced).

**NDA:** never name the client company, its clients or internal product names anywhere in this repo. Use only the impact numbers already in `site.ts`.

## Fonts

Geist, Geist Mono and Outfit are self-hosted from `@fontsource` (Latin subset only, weights the design uses). Nothing is set at weight 600 or above.

Numbers are designed for **Nohemi**, with Outfit as the stand-in. Nohemi's licence says "do not redistribute", so its files must never go into a public repo. To use it: keep the repo private, add the `.woff2` files under `public/fonts/` (the `.gitignore` already blocks `public/fonts/nohemi*`, so add them in the host's build step or remove that line only if the repo stays private), and add an `@font-face` for `Nohemi` in `src/styles/01-base-header-menu.css`. The `--num` stack already lists Nohemi first.

## Deploy

The site is fully static (`dist/`). Any static host works. Recommended: **Cloudflare Pages** or **Vercel**, connected to this GitHub repo, so every push to `main` deploys.

Build settings for any host: build command `npm run build`, output directory `dist`, Node 22.23.4+ (24.x recommended).

### Cloudflare Pages

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick this repo.
2. Framework preset: Astro. Build command `npm run build`, output `dist`. Deploy.
3. Custom domains → Set up a domain → `rajarathinam.in`, then `www.rajarathinam.in`. If the domain's DNS is already on Cloudflare this is one click; otherwise Cloudflare shows the records to add at your registrar.

### Vercel

1. vercel.com → Add New → Project → import this repo (Astro is detected).
2. Project → Settings → Domains → add `rajarathinam.in` and `www.rajarathinam.in`, then add the records Vercel shows at your registrar (an `A` record for the apex, a `CNAME` for `www`).
3. **Password:** Project → Settings → Deployment Protection. Set Vercel Authentication / Password Protection to off for Production so the public can see the site.

### Netlify

1. app.netlify.com → Add new site → Import an existing project → this repo. Build `npm run build`, publish `dist`.
2. Domain management → Add a domain → `rajarathinam.in`, then follow the DNS steps.
3. **Password:** Site configuration → Access & security → Visitor access → remove password protection.

After the domain points at the host, turn on HTTPS (all three do it automatically) and check that `www` redirects to the apex.

## QA

`QA.md` lists the widths, themes and checks covered, and what's left.
