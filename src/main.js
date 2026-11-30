import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { createSphere, SOURCES } from './sphere.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

document.body.classList.add('is-loading');

/* ------------------------------------------------------------ theme */
const html = document.documentElement;
try { if (localStorage.getItem('hs-theme') === 'light') html.classList.add('light'); } catch (e) {}

/* ------------------------------------------------------------ smooth scroll */
const lenis = new Lenis({ lerp: reduced ? 1 : 0.085, smoothWheel: !reduced });
lenis.stop();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  const el = id === '#top' ? 0 : $(id);
  if (el === null) return;
  e.preventDefault();
  lenis.scrollTo(el, { duration: 1.6 });
}));

/* ------------------------------------------------------------ the sphere */
const sphere = createSphere($('.webgl'));
sphere.setInk(html.classList.contains('light') ? '#151516' : '#ece9e2');

// labels for the seven sources
const sourcesEl = $('.sources');
const labels = SOURCES.map(s => {
  const el = document.createElement('div');
  el.className = 'source mono';
  el.style.setProperty('--c', s.color);
  el.innerHTML = `<i></i><span>${s.label}</span>`;
  sourcesEl.appendChild(el);
  return el;
});

// the ring of sources fits the screen's shape
// a phone held upright: three sources above the words, four below
const PORTRAIT = [[-1.1, 2.1], [0, 2.45], [1.1, 2.1], [-1.15, -1.95], [1.15, -1.95], [-0.45, -2.6], [0.6, -2.6]];
function placeRing() {
  const portrait = innerHeight > innerWidth;
  sphere.uniforms.uCenters.value.forEach((v, i) => {
    if (portrait) { v.set(PORTRAIT[i][0], PORTRAIT[i][1], 0); return; }
    const a = (i / SOURCES.length) * Math.PI * 2 + Math.PI / 2;
    v.set(Math.cos(a) * 2.55, Math.sin(a) * 1.3, 0);
  });
}
const fit = () => (innerHeight > innerWidth ? 0.5 : 1);
placeRing();
addEventListener('resize', placeRing);

/* ------------------------------------------------------------ scroll -> sphere state */
const marks = {};
function measure() {
  const top = el => el.getBoundingClientRect().top + scrollY;
  const split = $('.split'), work = $('.work'), finale = $('.finale');
  marks.splitA = top(split);
  marks.splitB = marks.splitA + split.offsetHeight - innerHeight;
  marks.work = top(work);
  marks.finale = top(finale);
}
ScrollTrigger.addEventListener('refresh', measure);

const pctEl = $('[data-pct]'), barEl = $('.hud__bar i');
const words = [];
let introDone = false;
function onScroll() {
  const y = lenis.scroll ?? scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  const prog = max > 0 ? clamp(y / max) : 0;
  barEl.style.transform = `scaleX(${prog})`;
  pctEl.textContent = `${Math.round(prog * 100)}%`;
  html.style.setProperty('--p', prog.toFixed(3));
  if (!introDone) return;

  const vh = innerHeight;
  const p = clamp((y - marks.splitA) / Math.max(1, marks.splitB - marks.splitA));
  const enter = clamp((y - (marks.splitA - vh)) / vh);         // hero -> split
  const fade = clamp((y - (marks.work - vh * 0.85)) / (vh * 0.75)); // split -> work
  const back = clamp((y - (marks.finale - vh)) / (vh * 0.9));  // -> finale

  const s = sphere.state, u = sphere.uniforms;
  const split = smooth(0.04, 0.5, p) * (1 - back);
  u.uSplit.value = split;
  u.uOpacity.value = lerp(lerp(1, 0, fade), 0.62, back);
  s.y = lerp(lerp(innerHeight > innerWidth ? -0.55 : -0.34, 0, enter), -0.16, back);
  s.scale = fit() * lerp(lerp(lerp(0.86, 1, enter), 0.78, fade), 1.08, back);

  // the statement's words light up one by one
  const n = words.length;
  words.forEach((w, i) => { const a = 0.3 + i / n * 0.45; w.style.opacity = (0.14 + 0.86 * smooth(a, a + 0.07, p)).toFixed(3); });
  $('[data-split-sub]').style.opacity = smooth(0.8, 0.92, p) * (1 - fade);
  labelsOn = smooth(0.45, 0.6, p) * (1 - smooth(0, 0.35, fade)) * (1 - back);
}
let labelsOn = 0;
lenis.on('scroll', onScroll);

gsap.ticker.add(() => {
  labels.forEach((el, i) => {
    if (labelsOn <= 0.001) { el.style.opacity = 0; return; }
    const pt = sphere.sourceScreen(i);
    const below = pt.y > innerHeight / 2 ? 1 : -1;
    const off = innerHeight > innerWidth ? innerHeight * 0.075 : innerHeight * 0.115;
    el.style.transform = `translate(-50%, -50%) translate(${pt.x.toFixed(1)}px, ${(pt.y + below * off).toFixed(1)}px)`;
    el.style.opacity = labelsOn.toFixed(3);
  });
});

/* ------------------------------------------------------------ text */
const heroSplit = new SplitText('.hero__title', { type: 'words,chars', wordsClass: 'wd', charsClass: 'ch', mask: 'chars' });
const statement = new SplitText('[data-words]', { type: 'words', wordsClass: 'w' });
words.push(...statement.words);

/* ------------------------------------------------------------ clock */
function tick() {
  const t = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date());
  $$('[data-clock]').forEach(el => { el.textContent = t; });
}
tick(); setInterval(tick, 20000);

/* ------------------------------------------------------------ scramble on hover */
const glyphs = '!<>-_\\/[]{}—=+*^?#01';
$$('[data-scramble]').forEach(el => {
  const final = el.textContent;
  let raf = 0;
  el.addEventListener('pointerenter', () => {
    if (reduced) return;
    cancelAnimationFrame(raf);
    let f = 0;
    const run = () => {
      el.textContent = final.split('').map((c, i) => (c === ' ' || c === '↗' || i < f / 2 ? c : glyphs[(Math.random() * glyphs.length) | 0])).join('');
      f++;
      if (f / 2 <= final.length) raf = requestAnimationFrame(run); else el.textContent = final;
    };
    run();
  });
});

/* ------------------------------------------------------------ cursor + work preview */
const cursor = $('.cursor'), preview = $('.preview'), pInner = $('.preview__inner');
const mouse = { x: innerWidth / 2, y: innerHeight / 2 }, c = { x: mouse.x, y: mouse.y }, pv = { x: mouse.x, y: mouse.y, vx: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
if (finePointer) {
  gsap.ticker.add(() => {
    c.x = lerp(c.x, mouse.x, 0.22); c.y = lerp(c.y, mouse.y, 0.22);
    cursor.style.transform = `translate(${c.x}px, ${c.y}px)`;
    const nx = lerp(pv.x, mouse.x, 0.1), ny = lerp(pv.y, mouse.y, 0.1);
    pv.vx = lerp(pv.vx, nx - pv.x, 0.2);
    pv.x = nx; pv.y = ny;
    const w = preview.offsetWidth, h = preview.offsetHeight;
    preview.style.transform = `translate(${pv.x - w / 2}px, ${pv.y - h / 2}px) rotate(${clamp(pv.vx * 0.35, -8, 8)}deg) skewX(${clamp(-pv.vx * 0.25, -6, 6)}deg)`;
  });
  $$('a, button').forEach(el => {
    el.addEventListener('pointerenter', () => cursor.classList.add(el.classList.contains('row') ? 'is-big' : 'is-link'));
    el.addEventListener('pointerleave', () => cursor.classList.remove('is-big', 'is-link'));
  });
  const cache = new Map();
  $$('.row').forEach(row => {
    row.style.setProperty('--c', row.dataset.color);
    const src = row.dataset.preview;
    row.addEventListener('pointerenter', () => {
      if (!src) return;
      let img = cache.get(src);
      if (!img) {
        img = new Image(); img.src = src; img.alt = '';
        if (/phones/.test(src)) img.className = 'is-contain';
        cache.set(src, img);
      }
      pInner.replaceChildren(img);
      preview.style.setProperty('--pc', row.dataset.color);
      requestAnimationFrame(() => preview.classList.add('is-on'));
    });
    row.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
  });
} else {
  $$('.row').forEach(row => row.style.setProperty('--c', row.dataset.color));
}

/* ------------------------------------------------------------ theme toggle, copy */
$('[data-theme-toggle]').addEventListener('click', () => {
  const light = html.classList.toggle('light');
  sphere.setInk(light ? '#151516' : '#ece9e2');
  $('meta[name="theme-color"]').content = light ? '#e7e4dd' : '#0b0b0c';
  try { localStorage.setItem('hs-theme', light ? 'light' : 'dark'); } catch (e) {}
});
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = '[ Copied ]'; } catch (e) { b.textContent = '[ Select it ]'; }
  setTimeout(() => { b.textContent = '[ Copy ]'; }, 1800);
}));

/* ------------------------------------------------------------ sections */
const mm = gsap.matchMedia();
mm.add('(min-width: 761px)', () => {
  // close-ups: pinned, the track slides sideways
  const track = $('.close__track');
  const dist = () => track.scrollWidth - innerWidth;
  const slide = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: '.close', pin: true, scrub: reduced ? true : 1, end: () => '+=' + dist(), invalidateOnRefresh: true },
  });
  $$('.panel').forEach(panel => {
    const img = $('img', panel);
    gsap.fromTo(img, { xPercent: 3 }, { xPercent: -3, ease: 'none', scrollTrigger: { trigger: panel, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
    gsap.from($$('.panel__info > *', panel), { y: 40, opacity: 0, stagger: 0.06, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: panel, containerAnimation: slide, start: 'left 70%' } });
  });
});

if (!reduced) {
  // work rows rise into place
  gsap.fromTo('.row', { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.work__list', start: 'top 85%' } });
  gsap.fromTo('.timeline li', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.timeline', start: 'top 88%' } });
  gsap.fromTo('.finale__title', { yPercent: 30, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.finale', start: 'top 60%' } });
}
// the numbers count up once
$$('[data-count-to]').forEach(el => {
  const to = +el.dataset.countTo, suf = el.dataset.suffix || '';
  if (reduced) return;
  const o = { v: 0 };
  ScrollTrigger.create({
    trigger: el, start: 'top 88%', once: true,
    onEnter: () => gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v) + suf; } }),
  });
  el.textContent = '0' + suf;
});

/* ------------------------------------------------------------ loader -> intro */
const count = $('[data-count]'), lbar = $('.loader__bar i');
const load = { v: 0 };
const ready = Promise.all([document.fonts.ready, new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })))]);

gsap.set('[data-fade]', { opacity: 0, y: 12 });
gsap.set(heroSplit.chars, { yPercent: 110 });
const counting = gsap.to(load, {
  v: 92, duration: reduced ? 0.2 : 1.6, ease: 'power2.inOut',
  onUpdate: () => { count.textContent = String(Math.round(load.v)).padStart(3, '0'); lbar.style.transform = `scaleX(${load.v / 100})`; },
});

ready.then(() => counting.then()).then(() => {
  const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
  tl.to(load, { v: 100, duration: 0.4, ease: 'power2.out', onUpdate: () => { count.textContent = String(Math.round(load.v)).padStart(3, '0'); lbar.style.transform = `scaleX(${load.v / 100})`; } })
    .to('.loader', { yPercent: -100, duration: reduced ? 0.01 : 1.2 }, '+=0.1')
    .add(() => { document.body.classList.remove('is-loading'); }, '<0.3')
    .fromTo(sphere.uniforms.uOpacity, { value: 0 }, { value: 1, duration: 2, ease: 'power2.out' }, '<0.2')
    .fromTo(sphere.state, { scale: 0.5 * fit(), y: innerHeight > innerWidth ? -0.55 : -0.34 }, { scale: 0.86 * fit(), duration: 2.2, ease: 'expo.out' }, '<')
    .to(heroSplit.chars, { yPercent: 0, duration: 1.3, stagger: 0.035, ease: 'expo.out' }, '<0.15')
    .to('[data-fade]', { opacity: 1, y: 0, duration: 1, stagger: 0.06, ease: 'expo.out' }, '<0.4')
    .add(() => {
      document.querySelector('.loader').remove();
      introDone = true;
      lenis.start();
      ScrollTrigger.refresh();
      onScroll();
    }, '<0.2');
});
