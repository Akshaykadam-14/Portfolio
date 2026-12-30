// Runs on every page: the light switch, the mobile menu and the unit-to-page transition.
const root = document.documentElement;
const lights = document.querySelector<HTMLButtonElement>('#lights')!;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function label() {
  const dark = root.dataset.theme === 'dark';
  lights.textContent = dark ? 'Lights on' : 'Lights off';
  lights.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#12181b' : '#d9ddd8');
}
label();

lights.addEventListener('click', () => {
  const flip = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    label();
  };
  if (!document.startViewTransition || calm.matches) return flip();
  const b = lights.getBoundingClientRect();
  const x = b.left + b.width / 2;
  const y = b.top + b.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('switching');
  const change = document.startViewTransition(flip);
  change.ready
    .then(() => root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 520, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
    ))
    .catch(() => {});
  change.finished.finally(() => root.classList.remove('switching'));
});

const menu = document.querySelector<HTMLElement>('#menu')!;
menu.addEventListener('click', (e) => {
  if (e.target instanceof HTMLAnchorElement && menu.matches(':popover-open')) menu.hidePopover();
});

// Only the unit that was opened gets the shared name, so it alone grows into the next page's header.
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[data-unit]');
  if (!link) return;
  const unit = link.closest<HTMLElement>('[data-unit-box]') ?? link;
  unit.style.viewTransitionName = 'unit';
});
addEventListener('pageshow', () => {
  document.querySelectorAll<HTMLElement>('[data-unit-box], a[data-unit]').forEach((el) => (el.style.viewTransitionName = ''));
});
