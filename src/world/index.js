import { bell, moveTo } from './sound';

/*
 * The page's way into the world. Everything here is safe to call when there is no world: on a
 * device without WebGL 2, or for someone who asked for less motion, the page is a set of still
 * pictures and these do nothing.
 */
let stage = null;

export const inWorld = () => document.documentElement.classList.contains('world');

/* Open the world in `canvas`. Returns a function that closes it. */
export function openWorld(canvas, pages) {
  if (!inWorld()) return () => {};
  const root = document.documentElement;
  let closed = false;
  const giveUp = (error) => {
    console.warn('The page is showing still pictures instead of the walk.', error);
    stage?.stop();
    stage = null;
    root.classList.remove('world', 'awake', 'welcome');
  };
  import('./stage')
    .then(({ start }) => {
      if (closed) return null;
      stage = start({
        canvas,
        pages,
        onReady: () => root.classList.add('awake'),
        onLost: giveUp,
        onBoat: bell,
        onPlace: moveTo,
        onInk: (ink) => {
          root.dataset.ink = ink;
        },
      });
      return stage.begin;
    })
    .catch(giveUp);
  canvas.addEventListener('webglcontextlost', giveUp, { once: true });
  return () => {
    closed = true;
    canvas.removeEventListener('webglcontextlost', giveUp);
    stage?.stop();
    stage = null;
    root.classList.remove('awake');
  };
}

/* Straight to the first door. */
export const skipWelcome = () => stage?.skip();

/* Fly into a project's screen, then open its page. An ordinary link does the rest. */
export function goInside(event, screen) {
  if (!stage || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
  event.preventDefault();
  const { href } = event.currentTarget;
  document.documentElement.classList.add('diving');
  stage.dive(screen).then(() => {
    window.location.href = href;
  });
}

/* Coming back with the browser's own back button: stand where we stood. */
if (typeof window !== 'undefined') {
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    document.documentElement.classList.remove('diving');
    stage?.surface();
  });
}

/* Walk to a place by itself, at walking pace. Any touch, key or turn of the wheel takes over. */
export function walkTo(event, id, ms = 7000) {
  const to = document.getElementById(id);
  if (!stage || !to) return;
  event.preventDefault();
  const from = window.scrollY;
  const by = to.getBoundingClientRect().top;
  const start = performance.now();
  let on = true;
  const stop = () => {
    on = false;
  };
  const signs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  for (const s of signs) window.addEventListener(s, stop, { passive: true, once: true });
  const step = (now) => {
    const t = Math.min(1, (now - start) / ms);
    if (!on) return;
    window.scrollTo(0, from + by * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2));
    if (t < 1) requestAnimationFrame(step);
    else for (const s of signs) window.removeEventListener(s, stop);
  };
  requestAnimationFrame(step);
}
