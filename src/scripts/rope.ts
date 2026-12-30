// A cable as a chain of dots: gravity pulls them down, then each link is pushed back to its length.
export interface Dot { x: number; y: number; px: number; py: number; fixed: boolean }

export function makeRope(fromX: number, fromY: number, toX: number, toY: number, links: number): Dot[] {
  return Array.from({ length: links + 1 }, (_, i) => {
    const x = fromX + ((toX - fromX) * i) / links;
    const y = fromY + ((toY - fromY) * i) / links;
    return { x, y, px: x, py: y, fixed: i === 0 || i === links };
  });
}

/** Moves the rope one step and returns the largest movement, so the caller can stop when it is still. */
export function tick(dots: Dot[], link: number, gravity = 0.32, drag = 0.975): number {
  let most = 0;
  for (const d of dots) {
    if (d.fixed) continue;
    const vx = (d.x - d.px) * drag;
    const vy = (d.y - d.py) * drag;
    d.px = d.x;
    d.py = d.y;
    d.x += vx;
    d.y += vy + gravity;
  }
  for (let pass = 0; pass < 14; pass++) {
    for (let i = 1; i < dots.length; i++) {
      const a = dots[i - 1];
      const b = dots[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      const off = (dist - link) / dist;
      const share = a.fixed || b.fixed ? 1 : 0.5;
      if (!a.fixed) { a.x += dx * off * share; a.y += dy * off * share; }
      if (!b.fixed) { b.x -= dx * off * share; b.y -= dy * off * share; }
    }
  }
  for (const d of dots) if (!d.fixed) most = Math.max(most, Math.abs(d.x - d.px), Math.abs(d.y - d.py));
  return most;
}

/** Smooth SVG path through the dots. */
export function toPath(dots: Dot[]): string {
  const n = (v: number) => v.toFixed(1);
  let d = `M${n(dots[0].x)} ${n(dots[0].y)}`;
  for (let i = 1; i < dots.length - 1; i++) {
    const a = dots[i];
    const b = dots[i + 1];
    d += `Q${n(a.x)} ${n(a.y)} ${n((a.x + b.x) / 2)} ${n((a.y + b.y) / 2)}`;
  }
  const last = dots[dots.length - 1];
  return `${d}L${n(last.x)} ${n(last.y)}`;
}
