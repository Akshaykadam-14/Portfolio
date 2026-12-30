// The home page rack: seven cables you can pull out, and a monitor that notices.
import { makeRope, tick, toPath, type Dot } from './rope.ts';

const stage = document.querySelector<HTMLElement>('.stage')!;
const svg = stage.querySelector<SVGSVGElement>('.cables')!;
const units = [...stage.querySelectorAll<HTMLElement>('.unit')];
const ports = [...stage.querySelectorAll<HTMLElement>('.uplink .port')];
const rack = stage.querySelector<HTMLElement>('.rack')!;
const screen = stage.querySelector<HTMLElement>('.monitor p')!;
const button = stage.querySelector<HTMLButtonElement>('.monitor button')!;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const BEND = 2; // the dot held by the cable manager at the side of the rack
const LINKS = 18;
const NS = 'http://www.w3.org/2000/svg';

interface Cable {
  name: string; led: Element; portLed: Element; jack: Element; port: Element; order: number;
  dots: Dot[]; front: number; back: number; up: boolean; held: boolean;
  lines: SVGPathElement[]; plug: SVGGElement;
}

const cables: Cable[] = units.map((unit, i) => {
  const color = unit.style.getPropertyValue('--c');
  const g = document.createElementNS(NS, 'g');
  g.innerHTML = `<path class="edge"/><path class="core" style="stroke:${color}"/>
    <g class="plug"><rect class="grab" x="-20" y="-34" width="40" height="50"/><rect x="-5" y="-9" width="10" height="10" style="fill:${color}"/><rect class="body" x="-9" y="-28" width="18" height="20" rx="1.5"/><path class="pins" d="M-5 -28v7M-1.700 -28v7M1.700 -28v7M5 -28v7"/></g>`;
  svg.append(g);
  return {
    name: unit.dataset.label!, led: unit.querySelector('.led')!, portLed: ports[i].querySelector('.led')!,
    jack: unit.querySelector('.jack')!, port: ports[i], order: units.length - i,
    dots: [], front: 0, back: 0, up: true, held: false,
    lines: [...g.querySelectorAll<SVGPathElement>('path.edge, path.core')], plug: g.querySelector<SVGGElement>('.plug')!,
  };
});

function middle(el: Element) {
  const s = stage.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  return { x: b.left - s.left + b.width / 2, y: b.top - s.top + b.height / 2, bottom: b.bottom - s.top, right: b.right - s.left };
}
const portSpot = (c: Cable) => { const p = middle(c.port); return { x: p.x, y: p.y + 18 }; };

function lay() {
  const edge = middle(rack).right;
  for (const c of cables) {
    const a = middle(c.jack);
    const p = portSpot(c);
    const bendX = edge + 8 + c.order * 5;
    const bendY = a.y + 22;
    const first = makeRope(a.x, a.y, bendX, bendY, BEND);
    const rest = makeRope(bendX, bendY, p.x, p.y, LINKS - BEND);
    c.dots = [...first, ...rest.slice(1)];
    c.dots[BEND].fixed = true;
    c.dots[LINKS].fixed = c.up;
    c.front = (Math.hypot(bendX - a.x, bendY - a.y) * 1.04) / BEND;
    c.back = (p.y - bendY + (bendX - p.x) * 0.72 + 34) / (LINKS - BEND);
  }
}

function step(c: Cable) {
  const front = tick(c.dots.slice(0, BEND + 1), c.front);
  const back = tick(c.dots.slice(BEND), c.back);
  // A loose cable lands on the floor under the rack instead of hanging over the next section.
  const floor = stage.clientHeight - 16;
  if (!c.up) for (const d of c.dots.slice(BEND + 1)) if (!d.fixed && d.y > floor) { d.y = d.py = floor; d.px = d.x - (d.x - d.px) * 0.6; }
  return Math.max(front, back);
}
function draw(c: Cable) {
  const d = toPath(c.dots);
  c.lines.forEach((l) => l.setAttribute('d', d));
  const end = c.dots[LINKS];
  const before = c.dots[LINKS - 2];
  const tilt = c.up || c.held ? 0 : (Math.atan2(end.x - before.x, before.y - end.y) * 180) / Math.PI;
  c.plug.setAttribute('transform', `translate(${end.x.toFixed(1)} ${end.y.toFixed(1)}) rotate(${tilt.toFixed(1)})`);
}

let running = false;
let still = 0;
let last = 0;
function frame(now: number) {
  const steps = Math.min(4, Math.max(1, Math.round((now - last) / 8.3)));
  last = now;
  let most = 0;
  for (const c of cables) {
    const a = middle(c.jack);
    c.dots[0].x = a.x;
    c.dots[0].y = a.y;
    for (let i = 0; i < steps; i++) most = Math.max(most, step(c));
    draw(c);
  }
  still = most < 0.04 ? still + 1 : 0;
  if (still > 40 && !cables.some((c) => c.held)) { running = false; return; }
  requestAnimationFrame(frame);
}
function wake() {
  still = 0;
  if (calm.matches) {
    for (const c of cables) { const a = middle(c.jack); c.dots[0].x = a.x; c.dots[0].y = a.y; for (let i = 0; i < 700; i++) step(c); draw(c); }
    return;
  }
  if (running) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

function report() {
  const down = cables.filter((c) => !c.up);
  for (const c of cables) for (const led of [c.led, c.portLed]) led.classList.toggle('is-down', !c.up);
  stage.classList.toggle('has-fault', down.length > 0);
  screen.textContent = down.length === 0
    ? `All ${cables.length} links are up`
    : down.length === 1 ? `${down[0].name} link is down` : `${down.length} links are down: ${down.map((c) => c.name).join(', ')}`;
  button.textContent = down.length ? 'Repair' : 'Break a link';
}
function connect(c: Cable) {
  const end = c.dots[LINKS];
  Object.assign(end, portSpot(c), { fixed: true });
  c.up = true;
  report();
  wake();
}
function drop(c: Cable) {
  const end = c.dots[LINKS];
  end.fixed = false;
  end.px = end.x + 3;
  end.py = end.y - 5;
  c.up = false;
  report();
  wake();
}

for (const c of cables) {
  let moved = 0;
  c.plug.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    c.plug.setPointerCapture(e.pointerId);
    c.held = true;
    moved = 0;
    c.dots[LINKS].fixed = true;
    wake();
  });
  c.plug.addEventListener('pointermove', (e) => {
    if (!c.held) return;
    moved += Math.abs(e.movementX) + Math.abs(e.movementY);
    if (moved < 6) return;
    const s = stage.getBoundingClientRect();
    const pin = c.dots[BEND];
    let x = e.clientX - s.left - pin.x;
    let y = e.clientY - s.top + 12 - pin.y;
    const reach = (c.back * (LINKS - BEND) * 0.985) / Math.max(1, Math.hypot(x, y));
    if (reach < 1) { x *= reach; y *= reach; }
    const end = c.dots[LINKS];
    end.px = end.x;
    end.py = end.y;
    end.x = pin.x + x;
    end.y = pin.y + y;
    const home = portSpot(c);
    const away = Math.hypot(end.x - home.x, end.y - home.y) > 26;
    if (away === c.up) { c.up = !away; report(); }
    wake();
  });
  const release = () => {
    if (!c.held) return;
    c.held = false;
    const tapped = moved < 6;
    if (tapped ? !c.up : c.up) connect(c);
    else drop(c);
  };
  c.plug.addEventListener('pointerup', release);
  c.plug.addEventListener('pointercancel', release);
}

let next = 4;
button.addEventListener('click', () => {
  const down = cables.filter((c) => !c.up);
  if (down.length) down.forEach(connect);
  else { drop(cables[next % cables.length]); next += 3; }
});

for (const u of units) for (const type of ['pointerenter', 'pointerleave', 'focus', 'blur']) u.addEventListener(type, wake);
new ResizeObserver(() => { lay(); wake(); }).observe(stage);
