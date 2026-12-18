# QA report (18 Dec 2026)

Build checked against the approved prototype snapshot (`design-reference/prototype-site.html`) in headless Chrome.

## Visual match with the prototype

Both pages were screenshotted at 12–16 evenly spaced scroll positions per size, in light and dark, and diffed pixel by pixel.

| Size | Layout | Page height (proto / build) | Result |
|---|---|---|---|
| 360 × 640 | Phone (small) | 13,583 / 13,574 | Match, offset by 9 px in Selected work (see note 1) |
| 393 × 852 | Phone (iPhone 15) | 17,036 / 17,037 | Match |
| 430 × 932 | Phone (large) | 18,248 / 18,248 | Match |
| 768 × 1024 | Tablet portrait | 20,145 / 20,145 | Match |
| 834 × 1112 | Tablet portrait | 21,645 / 21,645 | Match |
| 1024 × 768 | Tablet landscape, short screen | 14,457 / 14,457 | Match |
| 1180 × 820 | Tablet landscape | 15,335 / 15,335 | Match |
| 1280 × 800 | Laptop, short screen | 14,988 / 14,988 | Match |
| 1440 × 900 | Desktop | 16,602 / 16,602 | Match |
| 1920 × 1080 | Large desktop | 19,350 / 19,350 | Match |

"Match" = under 1% of pixels differ, and the differences are the live 3D models caught at different animation frames.

1. At 360 × 640 the prototype measures the open trip card 10 px taller because its model has animated past the card edge at the moment of measuring. The build measures after layout settles. Content and spacing are identical.

## No layout breaks

Horizontal overflow and clipped text checked at 320, 340, 360, 375, 414, 480, 540, 599, 600, 700, 768, 820, 900, 1023, 1024, 1100, 1279, 1280, 1366, 1536, 1680, 1920 and 2560 wide, at 24 scroll positions each. **No page overflow and no clipped text** at any width (titles that truncate with "…" on purpose are excluded).

## Behaviour (phone 393 and desktop 1440)

| Check | Result |
|---|---|
| Loader plays on first visit, hands off to the hero, not again in the same session | Pass |
| Theme starts in light on every visit (set before first paint); headlight toggles night | Pass |
| Route menu opens, focus moves into it, Esc closes and returns focus, stop links jump to sections | Pass |
| Sound pill off by default, choice remembered; a remembered "on" shows "TAP FOR SOUND" until the first tap (browsers block audio before one) | Pass |
| Resume switch and "Download resume anyway" | Pass: says "Resume · Coming soon" until `public/resume.pdf` exists |
| Stamps punch by keyboard and persist on the device | Pass |
| Testimonial dialog opens, Esc closes, focus returns to its button | Pass |
| "More about me" and "See all explorations" | Hidden, per Raja |
| Reduced motion: snaps jump instantly, no idle sway or model loops | Pass |
| No console errors (only the expected 404 for the missing resume) | Pass |

## Accessibility

Lighthouse (mobile): Accessibility 97, SEO 100, Best practices 100.

Added over the prototype: keyboard turning of the 3D models (arrow keys, Enter), impact rows as real toggle buttons, drum rows focusable (Enter jumps, arrow keys step), closed trip cards removed from the tab order, focus returns after the menu and dialog close, placeholder bays no longer fake links.

Remaining flag, by design: off-focus drum rows and the dimmed second testimonial are faded on purpose and fall below AA contrast while faded. Inactive lamp icons in How I work are also low contrast (a "lamp off" state). Raise these if you want strict AA everywhere.

## Performance

Lighthouse mobile (simulated mid-range phone, slow 4G): **Performance 99, LCP 1.6 s** (the hero headline), CLS 0.001, TBT 60 ms. JS is 13 KB gzipped. Animation loops run only while their section is on screen.

## Not tested here (needs real devices)

- iOS Safari: 100svh and toolbar collapse on the pinned sections, the silent-switch audio session, and momentum scroll against the snaps. Please open the preview on an iPhone and an iPad before launch.
- Android Chrome on a real mid-range phone.
- Screen readers (VoiceOver, TalkBack) beyond the automated checks.
