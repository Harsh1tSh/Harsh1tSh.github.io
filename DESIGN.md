# DESIGN.md: Harshit Sharma portfolio

## Preferences (kickoff 2026-11-30)

| Question | Answer | Notes |
|---|---|---|
| Look | Dark engineer | refs: `design-md-library/systems/linear.app.md`, `raycast.md` |
| Theme | Both, with a toggle | follows the OS by default; manual toggle in the nav, remembered per browser |
| Density | Spacious | editorial, about one idea per screen |
| Motion | Expressive | one WebGL hero, springs with slight overshoot, one peak moment; all of it rests under `prefers-reduced-motion` |
| Type | Neutral sans + mono | Geist (display 500, tracking -4.5% at hero size) + Geist Mono for tags, stats, code |
| Accent | Violet `#c084fc` | matches the GitHub profile README banner; user's kickoff choice overrides the taste skill's no-violet rule |
| Shape | Soft | radius 8 / 12 / 20 (`data-radius="soft"`) |

### Tokens

| Token | Dark | Light |
|---|---|---|
| bg | `#08090a` | `#fbfbfc` |
| surface / panel | `#111214` | `#f1f1f3` |
| ink | `#f2f3f5` | `#111215` |
| muted | `#8a8f98` | `#5d626b` |
| hairline | `#1f2023` | `#e3e4e8` |
| accent (fills, glows) | `#c084fc` | `#c084fc` |
| accent text / links / focus | `#c084fc` | `#8b3fd9` (5:1 on light bg) |
| label on accent fill | `#140a1f` | `#140a1f` |

- Radius: 8 (controls), 12 (panels), 20 (cards, frames).
- Type pair: Geist 400/500, Geist Mono 400/500. Sizes from the taste kit (h1 72/38, h2 48/30, body 16/26).
- Row height: spacious, sections one or two screens each.
- Motion tier: expressive; hover lift 2px, press scale .97, card loops 2.5-4 s, a WebGL sphere in the hero.

## Decisions

- Page kind: `software`. A developer portfolio whose work is software; the projects are shown as their own UIs and media.
- Violet accent is waived in the taste kit's checker (`.taste-skill/waivers.json`) as the user's kickoff choice.

## Direction v2 (2026-11-30, replaces the v1 kit build)

The v1 page (design-taste-frontend kit, now in `_v1/`) was rejected: template feel, a text box over the video, oversized words, odd copy. v2 follows the user's references (adrienquechon.com first; decocode.cz, bessinski.netlify.app, torquestudio.es).

- **Concept:** one signal, seven sources. A Three.js particle sphere (Unmix's sound sphere) splits on scroll into seven coloured sources, one per project, and merges again at the end.
- **Look:** monochrome; near-black `#0b0b0c` warming to a grey vignette as you scroll; ink `#ece9e2`. Colour only in the seven sources and the project dots. Light grade is an "invert" toggle (`#e7e4dd` / `#111112`).
- **Type:** Instrument Serif in caps for display; Geist Mono 11.5px caps for HUD labels and body. (Violet accent and Geist sans from the kickoff were dropped; the user said those choices are not fixed.)
- **Motion:** Lenis smooth scroll, GSAP ScrollTrigger scrubs, a pinned sideways close-up section, cursor-following previews in the work index, a loader counter, scramble on HUD links. Reduced motion: no smoothing, static sphere.
- **Stack:** Vite + three + gsap (SplitText) + lenis. `npm run dev` / `npm run build`.
