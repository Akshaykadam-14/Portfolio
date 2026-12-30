import { links, routes } from './network.ts';

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;
const map = $<SVGSVGElement>('.map');
const wires = [...map.querySelectorAll<SVGGElement>('.link')];
const swipe = $<SVGPathElement>('.swipe');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const home: Record<string, [number, number]> = {
  net: [0.5, 0.08], fw1: [0.28, 0.3], fw2: [0.72, 0.3], sw1: [0.28, 0.58], sw2: [0.72, 0.58],
  wifi: [0.125, 0.88], web: [0.375, 0.88], db: [0.625, 0.88], vm: [0.875, 0.88],
};
interface Node { id: string; name: string; el: SVGGElement; x: number; y: number; vx: number; vy: number; held: boolean }
const nodes = new Map<string, Node>([...map.querySelectorAll<SVGGElement>('.node')].map((el) => {
  const id = el.dataset.id!;
  return [id, { id, name: el.textContent!, el, x: 0, y: 0, vx: 0, vy: 0, held: false }];
}));
const names = (ids: string[]) => ids.map((d) => nodes.get(d)!.name).join(', ');
const cut = new Set<number>();
let reach = routes(cut);
let size = { w: 0, h: 0 };
const spot = (n: Node) => ({ x: home[n.id][0] * size.w, y: home[n.id][1] * size.h + 6 });

const packets = Array.from({ length: 26 }, (_, i) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  el.setAttribute('r', '4.5');
  el.setAttribute('fill', ['#ffc800', '#7cc4ff', '#5bd17a'][i % 3]);
  $('.packets').append(el);
  return { el, t: i / 26, path: [] as string[], back: i % 2 === 1 };
});
const targets = [...nodes.keys()].filter((d) => d !== 'net');
function aim(p: (typeof packets)[number]) {
  const open = targets.filter((d) => reach.has(d));
  p.path = open.length ? reach.get(open[Math.floor(Math.random() * open.length)])! : [];
  p.back = !p.back;
}

function log(text: string, kind: string) {
  const li = document.createElement('li');
  li.className = kind;
  li.textContent = text;
  const list = $('#alerts');
  list.prepend(li);
  while (list.children.length > 6) list.lastElementChild!.remove();
}
let load = { firewall: 0, switch: 0 };
let wave = 0;
function assess(quiet = false) {
  const was = reach;
  reach = routes(cut);
  const uses = (id: string) => targets.filter((d) => d !== id && reach.get(d)?.includes(id)).length;
  const level = (id: string, base: number, each: number) => (reach.has(id) ? Math.min(99, base + uses(id) * each) : 0);
  const firewalls = [level('fw1', 14, 13), level('fw2', 14, 13)];
  const switches = [level('sw1', 16, 19), level('sw2', 16, 19)];
  load = { firewall: Math.max(...firewalls), switch: Math.max(...switches) };
  [load.firewall, load.switch].forEach((v, i) => {
    const g = document.querySelectorAll<HTMLElement>('.gauge')[i];
    g.style.setProperty('--g', v >= 90 ? '#ff5a43' : v >= 80 ? '#ffc800' : '#5bd17a');
    g.querySelector('.val')!.setAttribute('stroke-dasharray', `${v} 200`);
    g.querySelector('strong')!.textContent = `${v}%`;
  });
  const up = targets.filter((d) => reach.has(d));
  $('#nReach').textContent = `${up.length} of ${targets.length}`;
  $('#nDelay').textContent = up.length ? `${Math.round((up.reduce((s, d) => s + reach.get(d)!.length - 1, 0) / up.length) * 1.8)} ms` : 'None';
  const hot = new Set(['fw1', 'fw2', 'sw1', 'sw2'].filter((_, i) => [...firewalls, ...switches][i] >= 80));
  // Alerts spread outward, nearest devices first.
  const mine = ++wave;
  targets.forEach((d, i) => setTimeout(() => {
    if (mine !== wave) return;
    nodes.get(d)!.el.classList.toggle('down', !reach.has(d));
    nodes.get(d)!.el.classList.toggle('hot', hot.has(d));
  }, quiet ? 0 : i * 90));
  packets.forEach(aim);
  if (quiet) return;
  const lost = targets.filter((d) => was.has(d) && !reach.has(d));
  const back = targets.filter((d) => !was.has(d) && reach.has(d));
  if (lost.length) log(`Down: ${names(lost)}`, 'bad');
  if (back.length) log(`Back up: ${names(back)}`, 'good');
  if (hot.size) log(`High load: ${names([...hot])}`, 'warn');
}
function toggle(i: number, value = !cut.has(i)) {
  if (value === cut.has(i)) return;
  value ? cut.add(i) : cut.delete(i);
  wires[i].setAttribute('aria-pressed', String(value));
  const text = names(links[i]).replace(', ', ' to ');
  wires[i].setAttribute('aria-label', `${value ? 'Repair' : 'Cut'} ${text}`);
  const before = reach;
  assess();
  const same = targets.every((d) => before.has(d) === reach.has(d));
  if (value && same) log(`${text} cut. Traffic found another way.`, 'warn');
  if (!value && same) log(`${text} repaired.`, 'good');
}
wires.forEach((w, i) => w.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(i); }
}));
$('#repair').addEventListener('click', () => {
  [...cut].forEach((i) => { cut.delete(i); wires[i].setAttribute('aria-pressed', 'false'); wires[i].setAttribute('aria-label', `Cut ${names(links[i]).replace(', ', ' to ')}`); });
  assess();
  log('Every link is up.', 'good');
});
$('#outage').addEventListener('click', () => { for (const i of [1, 2, 11]) toggle(i, true); });

// Pointer: drag a device, tap a link, or swipe across links to cut them.
const at = (e: PointerEvent) => { const b = map.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
let held: Node | null = null;
let trail: { x: number; y: number }[] = [];
const side = (a: any, b: any, c: any) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const cross = (a: any, b: any, c: any, d: any) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
map.addEventListener('pointerdown', (e) => {
  const n = (e.target as Element).closest<SVGGElement>('.node');
  if (n) { held = nodes.get(n.dataset.id!)!; held.held = true; } else trail = [at(e)];
  map.setPointerCapture(e.pointerId);
});
map.addEventListener('pointermove', (e) => {
  const p = at(e);
  if (held) { held.x = p.x; held.y = p.y; return; }
  if (!trail.length) return;
  const prev = trail[trail.length - 1];
  if (Math.hypot(p.x - prev.x, p.y - prev.y) < 5) return;
  links.forEach(([a, b], i) => { if (!cut.has(i) && cross(prev, p, nodes.get(a), nodes.get(b))) toggle(i, true); });
  trail.push(p);
  if (trail.length > 14) trail.shift();
  swipe.setAttribute('d', 'M' + trail.map((t) => `${t.x} ${t.y}`).join('L'));
});
const release = (e: PointerEvent) => {
  if (!held && trail.length === 1 && e.type === 'pointerup') {
    const w = document.elementFromPoint(e.clientX, e.clientY)?.closest<SVGGElement>('.link');
    if (w) toggle(Number(w.dataset.i));
  }
  if (held) held.held = false;
  held = null;
  trail = [];
  swipe.setAttribute('d', '');
};
map.addEventListener('pointerup', release);
map.addEventListener('pointercancel', release);

// Traffic chart
const chart = $<HTMLCanvasElement>('#traffic');
const pen = chart.getContext('2d')!;
const past: number[] = Array.from({ length: 80 }, (_, i) => 60 + Math.sin(i / 5) * 8);
function plot() {
  const up = targets.filter((d) => reach.has(d)).length / targets.length;
  past.push(up ? up * 68 + Math.sin(performance.now() / 900) * 7 + Math.random() * 6 : 0);
  past.shift();
  const r = Math.min(2, devicePixelRatio);
  const w = (chart.width = chart.clientWidth * r);
  const h = (chart.height = chart.clientHeight * r);
  pen.beginPath();
  past.forEach((v, i) => pen.lineTo((i / 79) * w, h - 6 * r - (v / 100) * (h - 12 * r)));
  pen.strokeStyle = '#7cc4ff';
  pen.lineWidth = 2 * r;
  pen.stroke();
  pen.lineTo(w, h); pen.lineTo(0, h);
  pen.fillStyle = '#7cc4ff33';
  pen.fill();
}

let shown = false;
let last = 0;
let tick = 0;
function frame(now: number) {
  const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
  last = now;
  for (const n of nodes.values()) {
    if (!n.held) {
      const s = spot(n);
      n.vx = (n.vx + (s.x - n.x) * 90 * dt) * 0.88;
      n.vy = (n.vy + (s.y - n.y) * 90 * dt) * 0.88;
      n.x += n.vx * dt; n.y += n.vy * dt;
    }
    n.el.setAttribute('transform', `translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`);
  }
  links.forEach(([a, b], i) => {
    const p = nodes.get(a)!; const q = nodes.get(b)!;
    const [hit, cable, one, two] = wires[i].children;
    const d = `M${p.x} ${p.y}L${q.x} ${q.y}`;
    hit.setAttribute('d', d); cable.setAttribute('d', d);
    const mix = (t: number) => `${p.x + (q.x - p.x) * t} ${p.y + (q.y - p.y) * t}`;
    one.setAttribute('d', cut.has(i) ? `M${mix(0)}L${mix(0.4)}l-7 12` : '');
    two.setAttribute('d', cut.has(i) ? `M${mix(1)}L${mix(0.6)}l7 12` : '');
  });
  for (const p of packets) {
    p.t += dt * 0.45;
    if (p.t >= 1) { p.t -= 1; aim(p); }
    const hops = p.path.length - 1;
    p.el.setAttribute('opacity', hops > 0 ? '1' : '0');
    if (hops < 1) continue;
    const at = (p.back ? 1 - p.t : p.t) * hops;
    const k = Math.min(hops - 1, Math.floor(at));
    const a = nodes.get(p.path[k])!; const b = nodes.get(p.path[k + 1])!;
    p.el.setAttribute('cx', String(a.x + (b.x - a.x) * (at - k)));
    p.el.setAttribute('cy', String(a.y + (b.y - a.y) * (at - k)));
  }
  if (++tick % 8 === 0 || calm.matches) plot();
  if (shown && !calm.matches) requestAnimationFrame(frame);
}
function settle() { for (const n of nodes.values()) if (!n.held) Object.assign(n, spot(n), { vx: 0, vy: 0 }); }
new ResizeObserver(() => { size = { w: map.clientWidth, h: map.clientHeight }; settle(); if (!shown || calm.matches) frame(performance.now()); }).observe(map);
new IntersectionObserver(([e]) => { const go = e.isIntersecting && !shown; shown = e.isIntersecting; if (go) requestAnimationFrame(frame); }).observe(map);
// With reduced motion nothing runs by itself, so draw again after each action.
if (calm.matches) for (const type of ['click', 'keyup', 'pointermove', 'pointerup']) $('.nms-live').addEventListener(type, () => { settle(); frame(performance.now()); });
assess(true);
