# Harshit Sharma · Portfolio

**One signal, seven sources.** My portfolio opens on a particle sphere, the same one that
sits at the heart of [Unmix](https://github.com/Harsh1tSh/unmix). As you scroll it splits
into seven coloured sources, one per project, each opening into a close-up, and at the end
they merge back into one.

**Open it: https://harsh1tsh.github.io/**

![The hero: my name in large serif caps above a white particle sphere](docs/screenshots/hero.webp)

## A walk through it

**The split.** Scroll once and the sphere breaks apart into seven sources around a short
introduction that fills in word by word.

![The sphere split into seven coloured particle sources around the about text](docs/screenshots/sources.webp)

**The index.** Every project in one list. Hover a row to see a preview follow the cursor;
click to open the code or the live app.

![The selected-work index: seven projects with what each does, its stack and a link](docs/screenshots/work.webp)

**The close-ups.** A pinned section that moves sideways, one panel per featured project,
each with real screenshots of the product.

![A project close-up: DataVisual's schema canvas beside its description](docs/screenshots/close.webp)

**The finale.** The sources come back together into one sphere, with a way to get in touch.

![The finale: "Let's talk" in serif caps over the re-formed sphere](docs/screenshots/finale.webp)

## How it's built

- **Vite** for the build, plain JavaScript and CSS, no framework
- **Three.js** for the particle sphere, with its own shader material ([`src/sphere.js`](src/sphere.js))
- **GSAP** with ScrollTrigger and SplitText for the scroll-driven scenes and type reveals
- **Lenis** for smooth scrolling
- Light mode is an "invert" toggle in the nav. With `prefers-reduced-motion`, smoothing is
  off and the sphere holds still.

## Run it locally

```bash
npm install
npm run dev       # local dev server
npm run build     # production build in dist/
npm run deploy    # build and publish dist/ to the gh-pages branch
```

The source lives on `main`; GitHub Pages serves the `gh-pages` branch.
