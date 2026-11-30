import * as THREE from 'three';

/* The signal sphere.
   ~16k points on a sphere, grouped into seven latitude bands (Unmix's seven frequency bands).
   uSplit 0 -> 1 pulls each band out into its own small sphere on a ring: one signal, seven sources.
   Each source is one project; its colour is the project's colour. */

export const SOURCES = [
  { id: 'unmix', label: 'Unmix', color: '#ff5d8f' },
  { id: 'datavisual', label: 'DataVisual', color: '#4ade80' },
  { id: 'tide', label: 'Tide', color: '#ff8a3d' },
  { id: 'lyriclight', label: 'LyricLight', color: '#7dd3fc' },
  { id: 'sky', label: 'Sky Skirmish', color: '#facc15' },
  { id: 'mynotion', label: 'MyNotion', color: '#c4b5fd' },
  { id: 'planner', label: 'AI Planner', color: '#f472b6' },
];

const noise = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const vertex = /* glsl */ `
uniform float uTime;
uniform float uSplit;
uniform float uPixelRatio;
uniform float uSize;
uniform vec3 uMouse;      // the pointer on the z = 0 plane
uniform float uMouseOn;
uniform vec3 uCenters[7];
uniform vec3 uColors[7];
uniform vec3 uInk;
uniform vec2 uRot;
attribute float aStem;
attribute vec3 aDir2;
attribute float aRand;
varying vec3 vColor;
varying float vAlpha;
${noise}
void main(){
  int s = int(aStem);
  // spin the points, never the ring of sources
  float cy = cos(uRot.y), sy = sin(uRot.y), cx = cos(uRot.x), sx = sin(uRot.x);
  mat3 ry = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx);
  vec3 dir = rx * ry * normalize(position);
  vec3 dir2 = ry * normalize(aDir2);
  float t = uTime;

  // the whole: a breathing sphere whose skin moves like sound
  float n = snoise(dir * 1.6 + vec3(0.0, t * 0.22, 0.0));
  float band = sin(dir.y * 14.0 - t * 1.4) * 0.5 + 0.5;
  vec3 whole = dir * (1.0 + n * 0.16 + band * 0.035);

  // its source: a small sphere on the ring, the band's points wrapped round it
  float k = clamp(uSplit * 1.5 - aStem / 7.0 * 0.5, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  float ns = snoise(dir2 * 2.2 + vec3(t * 0.35, aStem * 3.1, 0.0));
  vec3 part = uCenters[s] + dir2 * (0.3 + ns * 0.06);
  vec3 p = mix(whole, part, k);

  // the pointer pushes the points away a little
  vec3 d = p - uMouse;
  float dist = length(d.xy);
  float push = smoothstep(0.75, 0.0, dist) * 0.32 * uMouseOn;
  p += normalize(vec3(d.xy, 0.25)) * push;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = uSize * (0.55 + aRand * 0.9) * (1.0 + band * 0.25);
  gl_PointSize = size * uPixelRatio * (1.0 / -mv.z);

  vec3 c = mix(uInk, uColors[s], k);
  vColor = mix(c, uColors[s], push * 1.6);
  float facing = mix(dir.z, dir2.z, k);
  vAlpha = (0.35 + 0.65 * smoothstep(-0.6, 0.9, facing)) * (0.55 + aRand * 0.45);
}`;

const fragment = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor;
varying float vAlpha;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
}`;

export function createSphere(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 6.2);

  const N = window.innerWidth < 700 ? 9000 : 16000;
  const pos = new Float32Array(N * 3), dir2 = new Float32Array(N * 3), stem = new Float32Array(N), rnd = new Float32Array(N);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    pos[i * 3] = Math.cos(th) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(th) * r;
    stem[i] = Math.min(6, Math.floor(((1 - y) / 2) * 7));
    rnd[i] = Math.random();
    // a point of the source's own small sphere
    const u = Math.random() * 2 - 1, ph = Math.random() * Math.PI * 2, q = Math.sqrt(1 - u * u);
    dir2[i * 3] = Math.cos(ph) * q; dir2[i * 3 + 1] = u; dir2[i * 3 + 2] = Math.sin(ph) * q;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aStem', new THREE.BufferAttribute(stem, 1));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
  geo.setAttribute('aDir2', new THREE.BufferAttribute(dir2, 3));

  const centers = SOURCES.map((_, i) => {
    const a = (i / SOURCES.length) * Math.PI * 2 + Math.PI / 2;
    return new THREE.Vector3(Math.cos(a) * 1.85, Math.sin(a) * 1.15, 0);
  });
  const uniforms = {
    uTime: { value: 0 }, uSplit: { value: 0 }, uOpacity: { value: 0 },
    uPixelRatio: { value: dpr }, uSize: { value: 26 },
    uMouse: { value: new THREE.Vector3(9, 9, 0) }, uMouseOn: { value: 0 },
    uCenters: { value: centers }, uColors: { value: SOURCES.map(s => new THREE.Color(s.color)) },
    uInk: { value: new THREE.Color('#ece9e2') }, uRot: { value: new THREE.Vector2() },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, transparent: true, depthWrite: false, blending: THREE.NormalBlending });
  const points = new THREE.Points(geo, mat);
  const group = new THREE.Group();
  group.add(points);
  scene.add(group);

  const state = { x: 0, y: 0, scale: 1, rotY: 0, mouseX: 0, mouseY: 0, targetMouseOn: 0 };
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(), ndc = new THREE.Vector2();

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uSize.value = (w < 700 ? 20 : 26) * Math.min(1.2, Math.max(0.75, h / 900));
  }
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    state.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    state.targetMouseOn = 1;
  });
  document.addEventListener('pointerleave', () => { state.targetMouseOn = 0; });

  const timer = new THREE.Timer();
  let running = true;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function frame() {
    if (!running) return;
    timer.update(); const t = timer.getElapsed();
    uniforms.uTime.value = reduced ? 2 : t;
    group.position.x += (state.x - group.position.x) * 0.08;
    group.position.y += (state.y - group.position.y) * 0.08;
    const s = group.scale.x + (state.scale - group.scale.x) * 0.08;
    group.scale.setScalar(s);
    uniforms.uRot.value.set(reduced ? 0 : -state.mouseY * 0.12, reduced ? 0 : t * 0.08 + state.mouseX * 0.2);

    ndc.set(state.mouseX, state.mouseY);
    ray.setFromCamera(ndc, camera);
    ray.ray.intersectPlane(plane, hit);
    const local = group.worldToLocal(hit.clone());
    uniforms.uMouse.value.lerp(local, 0.15);
    uniforms.uMouseOn.value += (state.targetMouseOn - uniforms.uMouseOn.value) * 0.05;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // where each source sits on screen, for the labels
  const v = new THREE.Vector3();
  function sourceScreen(i) {
    v.copy(centers[i]);
    points.localToWorld(v);
    v.project(camera);
    return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight };
  }

  return {
    uniforms, state, sourceScreen,
    setInk(hex) { uniforms.uInk.value.set(hex); },
    pause() { running = false; },
    play() { if (!running) { running = true; requestAnimationFrame(frame); } },
  };
}
