import { add, clamp, facing, mix, mix3, ramp, smooth } from './maths';
import { Painter } from './painter';
import { Place } from './place';
import { Water } from './water';

/*
 * Ties the page to the world. The page scrolls normally; every element with data-rest="place:name"
 * is a spot where the camera stands still, and the empty space between two of them is the walk.
 * Everything is measured in pictures: `c` counts how many have gone by since the first one.
 */
const DOORLIGHT = [1.0, 0.905, 0.8];
const WALK = 6.2; // how quickly the camera catches up with the scroll
const GREET = 5900; // how long the welcome takes, in milliseconds
const CUT = 30; // further than this at once, we step through a flash of light instead of flying

/* Which screens in the hall are awake at a given spot: the same rule the pictures were rendered with. */
const ORDER = ['kai', 'aurora', 'lake', 'cohors', 'career'];
export function awake(name, y) {
  const i = ORDER.indexOf(name);
  if (i < 0) return smooth(ramp(y, 58, 65));
  const d = y - (13 + i * 13 - 7.1);
  return smooth(Math.max(ramp(d, -9.5, -4.5) * (1 - ramp(d, 5, 10)), ramp(-y, 2.5, 6.5)));
}

export function start({ canvas, pages, onReady, onInk, onLost, onBoat, onPlace }) {
  const painter = new Painter(canvas);
  const water = new Water(painter);
  const { gl } = painter;
  const root = document.documentElement;
  const touch = matchMedia('(pointer: coarse)').matches;

  /* ---- the pictures: one set for wide windows, one for tall ones ---- */
  let shape = '';
  let small = false;
  let welcome = root.classList.contains('welcome') ? { since: performance.now(), start: 0, clock: 0 } : null;
  let places = {};
  function choose() {
    const fits = innerWidth / innerHeight < 1.05 ? 'tall' : 'wide';
    if (fits === shape) return false;
    for (const p of Object.values(places)) {
      p.closed = true;
      p.leave();
    }
    shape = fits;
    small = touch || shape === 'tall';
    if (welcome?.start) finish(true);
    places = Object.fromEntries([...(welcome ? ['arrive'] : []), 'dusk', 'hall', 'gate'].map((n) => [n, new Place(gl, n, shape, { hold: small ? 12 : 22, lanes: small ? 4 : 6, lost: onLost })]));
    legs = [];
    now = null;
    last = { pair: null, place: null, keep: 0, fade: 3.2 };
    return Promise.all(Object.values(places).map((p) => p.open()));
  }

  /* ---- the route: rests found in the page, and the legs between them ---- */
  let rests = [];
  let legs = [];
  const measure = () => {
    const at = scrollY;
    rests = [...document.querySelectorAll('[data-rest]')].map((el) => {
      const [place, name] = el.dataset.rest.split(':');
      const box = el.getBoundingClientRect();
      const top = box.top + at;
      return { el, place, name, from: Math.max(0, top), to: Math.max(0, top + box.height - innerHeight), focus: Number(el.dataset.focus) || 0 };
    });
    layRoute();
    size();
  };
  function layRoute() {
    if (!Object.values(places).every((p) => p.ready)) return;
    legs = [];
    let c = 0;
    const key = (p, name) => places[p].rests[name];
    const leg = (place, a, b, i) => {
      legs.push({ place, a, b, from: c, to: c + (b - a), rest: i });
      c += b - a;
    };
    rests.forEach((r, i) => {
      if (i) {
        const q = rests[i - 1];
        if (q.place === r.place) leg(r.place, key(q.place, q.name), key(r.place, r.name), i);
        else {
          leg(q.place, key(q.place, q.name), places[q.place].keys.length - 1, i);
          leg(r.place, 0, key(r.place, r.name), i);
        }
      }
      r.c = c;
    });
  }
  const wanted = () => {
    const y = scrollY;
    for (let i = 0; i < rests.length; i++) {
      const r = rests[i];
      if (y < r.from) {
        const q = rests[i - 1];
        if (!q) return r.c;
        const u = clamp((y - q.to) / Math.max(1, r.from - q.to));
        return mix(q.c, r.c, mix(u, smooth(u), 0.7));
      }
      if (y <= r.to) return r.c;
    }
    return rests.at(-1)?.c ?? 0;
  };
  /* From pictures counted to a spot in a place, and how much door light is in our eyes. */
  const spot = (c) => {
    let i = legs.findIndex((l) => c <= l.to);
    if (i < 0) i = legs.length - 1;
    const l = legs[i];
    const { keys } = places[l.place];
    const k = clamp(c - l.from, 0, l.b - l.a) + l.a;
    const n = Math.min(keys.length - 2, Math.floor(k));
    const out = legs[i + 1] && legs[i + 1].place !== l.place ? smooth(ramp(c, l.to - 2.6, l.to - 0.3)) : 0;
    const back = legs[i - 1] && legs[i - 1].place !== l.place ? 1 - smooth(ramp(c, l.from + 0.2, l.from + 3.4)) : 0;
    return { place: places[l.place], t: mix(keys[n], keys[n + 1], k - n), glow: Math.max(out, back), next: legs[i + 1], before: legs[i - 1] };
  };

  /* ---- the window ---- */
  let view = { w: 1, h: 1 };
  function size() {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    const most = small ? 1.25e6 : 2.5e6;
    const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(most / (w * h)));
    view = { w, h };
    painter.size(Math.round(w * scale), Math.round(h * scale));
  }
  /* How much of the pictures to show: all of the width if there is room, sliding towards `focus` if not. */
  function frame(tan, focus) {
    const a = view.w / view.h;
    const full = shape === 'tall' ? (tan * 16) / 9 : (tan * 9) / 16;
    const tanH = Math.min(tan / a, full * 1.085);
    const tanW = tanH * a;
    // squarer than a phone, a tall view loses its lower part first: the words are there anyway
    return { tanW, tanH, offX: focus * Math.max(0, tan - tanW), offY: shape === 'tall' ? 0.8 * Math.max(0, full - tanH) : 0 };
  }

  /* ---- leaning with the pointer, or slowly by itself ---- */
  const lean = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    lean.tx = (e.clientX / innerWidth) * 2 - 1;
    lean.ty = 1 - (e.clientY / innerHeight) * 2;
    // a finger drawn lightly over the water
    const time = performance.now() / 1000;
    if (!seen || welcome || time - stirred < 0.13 || Math.hypot(e.movementX, e.movementY) < 3) return;
    const p = water.under(seen.view, lean.tx, lean.ty);
    if (!p) return;
    stirred = time;
    still = 0;
    water.drop(p.x, p.y, time, 0.4);
  };

  /* ---- touching the water ---- */
  let seen = null; // the last view drawn, and where
  let stirred = 0;
  const onTouch = (e) => {
    if (!seen || welcome || dive || e.target.closest('a, button, input, label, dialog, .sheet') || String(getSelection())) return;
    const box = canvas.getBoundingClientRect();
    const [x, y] = [(e.clientX - box.left) / box.width, 1 - (e.clientY - box.top) / box.height];
    const p = water.under(seen.view, x * 2 - 1, y * 2 - 1);
    if (!p || !painter.wet(Math.round(x * painter.w), Math.round(y * painter.h))) return;
    const { eye } = seen.view;
    const k = Math.max(1, (small ? 4.2 : 3.4) / p.far); // not right under our feet
    still = 0;
    water.add(seen.place, eye[0] + (p.x - eye[0]) * k, eye[1] + (p.y - eye[1]) * k, eye, performance.now() / 1000);
    onBoat?.();
  };

  let now = null; // where the camera is, in pictures
  let cut = 0; // the flash when we jump: rises to 1, moves, falls
  let jumping = false;
  let dive = null;
  let last = { pair: null, place: null, keep: 0, fade: 3.2 };
  let before = performance.now();
  let raf = 0;
  let shown = false;
  let ink = '';
  let ahead = 1;
  let still = 0; // how long nothing has moved
  let drawn = 0;
  let here = ''; // the last place we rested
  let whereabouts = ''; // dusk, hall or gate

  function tick(ms) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (ms - before) / 1000);
    before = ms;
    if (!legs.length || document.hidden) return;
    if (!shown && !painter.ready) return; // still compiling, in the background
    if (welcome && greet(ms)) return;
    const target = wanted();
    if (now === null) now = target;
    if (Math.abs(target - now) > CUT && !jumping && !dive) jumping = true;
    if (jumping) {
      cut = Math.min(1, cut + dt * 6);
      if (cut === 1) {
        now = target;
        jumping = false;
      }
    } else {
      const step = (target - now) * (1 - Math.exp(-dt * WALK));
      if (Math.abs(step) > 1e-5) ahead = Math.sign(step);
      now += step;
      if (Math.abs(target - now) < 0.0004) now = target;
    }
    lean.x += (lean.tx - lean.x) * (1 - Math.exp(-dt * 3));
    lean.y += (lean.ty - lean.y) * (1 - Math.exp(-dt * 3));

    const at = spot(now);
    const { place, t } = at;
    for (const r of rests) {
      const near = clamp(1.35 - Math.abs(now - r.c) / 2.2).toFixed(3);
      if (r.near !== near) r.el.style.setProperty('--near', (r.near = near));
    }
    place.fetchAround(t, ahead);
    if (at.next && at.next.place !== place.name && now > at.next.from - 14) places[at.next.place].fetchAround(0, 1);
    if (at.before && at.before.place !== place.name && ahead < 0 && now < at.before.to + 10) places[at.before.place].fetchAround(places[at.before.place].length, -1);
    for (const p of Object.values(places)) if (p !== place && p.pictures.size && p.name !== at.next?.place && p.name !== at.before?.place) p.leave();

    const pair = place.around(t);
    if (!pair) return; // still arriving: stay in the light
    if (!jumping) cut = Math.max(0, cut - dt * 2.4);
    // standing still, half as many frames are plenty for the water
    still = now === target && !dive && !cut && Math.hypot(lean.tx - lean.x, lean.ty - lean.y) < 0.01 ? still + dt : 0;
    if (still > 1 && ms - drawn < 30) return;
    drawn = ms;
    // a better picture has arrived while we stand here: let it fade in
    if (last.place === place && last.pair && (last.pair.a !== pair.a || last.pair.b !== pair.b) && Math.abs(target - now) < 0.4) {
      painter.remember();
      last.keep = 1;
      last.fade = 3.2;
    }
    last = { place, pair, keep: Math.max(0, last.keep - dt * last.fade), fade: last.fade };

    const cam = place.at(t);
    const time = ms / 1000;
    const idle = small ? 0.05 : 0.025;
    const sway = [(lean.x * 0.17 + Math.sin(time * 0.31) * idle) * (dive ? 1 - dive.p : 1), (lean.y * 0.07 + Math.sin(time * 0.23 + 1) * idle * 0.6) * (dive ? 1 - dive.p : 1)];
    let face = facing(cam.eye, cam.aim);
    let eye = add(add(cam.eye, face.right, sway[0]), face.up, sway[1]);
    let aim = add(cam.eye, face.forward, 9);
    const near = nearest(now);
    let { tanW, tanH, offX, offY } = frame(cam.tan, near.focus);
    if (dive) {
      dive.p = smooth(clamp((ms - dive.start) / dive.ms));
      const p = dive.p;
      // a wide window is filled by the screen; a tall one gets all of its width, under the menu (see .lit)
      const tall = shape === 'tall';
      const d = (tall ? dive.w / 2 / tanW : Math.min(dive.w / 2 / tanW, dive.h / 2 / tanH)) * 0.985;
      const rest = tall ? ((2 * (72 + (view.w * dive.h) / dive.w / 2)) / view.h - 1) * tanH : 0;
      eye = mix3(eye, add(dive.at, dive.n, d), p);
      aim = mix3(aim, dive.at, p);
      offX *= 1 - p;
      offY = mix(offY, rest, p);
    }
    face = facing(eye, aim);

    turnPages(dt, here);
    const glow = Math.max(at.glow, smooth(cut));
    const day = place.name === 'gate' ? ramp(t, place.rests.boatsPose - 0.6, place.rests.contactPose) : 0.45;
    const drawing = painter.draw({
      place, pair, eye, face, tanW, tanH, offX, offY, time,
      lit: place.name === 'hall' ? (name) => awake(name, cam.eye[1]) : null,
      ripple: 0.009, glow, light: DOORLIGHT, keep: smooth(last.keep), shade: 0.26,
      rings: water.rings,
      afloat: (v) => water.drawBoats(place, v, time, day),
    });
    seen = { place, view: drawing };
    if (!shown) {
      shown = true;
      onReady?.();
      hang();
    }
    const dark = glow > 0.55 || (place.name === 'gate' && t > place.rests.contactPose - 0.45) ? 'dark' : 'light';
    if (dark !== ink) onInk?.((ink = dark));
    const beside = rests.find((r) => Math.abs(now - r.c) < 1.5)?.name ?? '';
    if (root.dataset.at !== beside) root.dataset.at = beside;
    if (whereabouts !== place.name) onPlace?.((whereabouts = place.name));
    here = beside || here;
  }
  /* The welcome: a glide in over the dark sea, past "hello" in many languages. True while it lasts. */
  function greet(ms) {
    const { arrive, dusk } = places;
    if (scrollY > 60) return finish(true); // the scrollbar, or a search in the page
    if (!welcome.start) {
      arrive.fetchAround(0, 1);
      const ready = water.words && water.solid.ready && water.card.ready && [0, 1, 2].every((i) => arrive.pictures.get(i)?.texture);
      if (ready) welcome.start = ms;
      else if (ms - welcome.since > 7000) return finish(true); // too slow a connection to keep anyone waiting
      else return true;
    }
    const u = clamp((ms - welcome.start) / GREET);
    const t = arrive.length * mix(u, smooth(u), 0.5);
    welcome.clock = (ms - welcome.start) / 1000;
    arrive.fetchAround(t, 1);
    dusk.fetchAround(0, 1);
    const cam = arrive.at(t);
    const time = ms / 1000;
    const face = facing(cam.eye, cam.aim);
    const calm = 1 - ramp(u, 0.8, 1); // a boat's gentle roll, gone by the time we arrive
    const eye = add(add(cam.eye, face.right, Math.sin(time * 0.8) * 0.05 * calm), face.up, Math.sin(time * 1.3) * 0.025 * calm);
    const drawing = painter.draw({
      place: arrive, pair: arrive.around(t), eye, face, ...frame(cam.tan, rests[0].focus * smooth(u)), time,
      lit: null, ripple: 0.021, glow: 0, light: DOORLIGHT, keep: 0, shade: 0.3,
      rings: water.rings,
      afloat: (v) => {
        water.drawWords(v, welcome.clock);
        water.drawBoats(arrive, v, time, 0);
      },
    });
    seen = { place: arrive, view: drawing };
    if (!shown) {
      shown = true;
      onReady?.();
    }
    return u < 1 || finish(false);
  }

  /* The doors light up: the night picture fades into the dusk one, taken from the same spot. */
  function finish(early) {
    if (!welcome) return false;
    if (shown) painter.remember();
    last = { pair: null, place: null, keep: shown ? 1 : 0, fade: early ? 1.8 : 0.75 };
    welcome = null;
    root.classList.remove('welcome');
    try {
      sessionStorage.setItem('greeted', '1');
    } catch {
      // private windows may refuse; then it simply plays again
    }
    if (shown) hang();
    return false;
  }
  const skip = () => finish(true);

  /* The project in front of us reads itself down its own page, waits, and comes back up. */
  function turnPages(dt, name) {
    for (const [k, page] of painter.pages) {
      if (page.shows > 0.99) continue;
      const watched = k === name && now === wanted() && !dive;
      page.since = watched ? page.since + dt : 0;
      if (!watched) page.at *= Math.exp(-dt * (dive ? 9 : 3));
      else if (page.since > 1.6) {
        const speed = (0.2 * page.shows) / (1 - page.shows); // the same pace on every page
        page.at = clamp(page.at + page.way * speed * dt);
        if (page.at === 1 || page.at === 0) {
          page.way = page.at ? -1 : 1;
          page.since = -0.6;
        }
      } else if (page.at < 0.001) page.way = 1;
    }
  }

  function nearest(c) {
    let i = rests.findIndex((r) => c <= r.c);
    if (i < 0) i = rests.length - 1;
    const [b, a] = [rests[i], rests[Math.max(0, i - 1)]];
    const u = b.c === a.c ? 1 : clamp((c - a.c) / (b.c - a.c));
    return { focus: mix(a.focus, b.focus, smooth(u)) };
  }

  /* ---- begin ---- */
  const arrive = () => {
    // the sunrise needs dark letters over it: remember where that begins, in poses
    const { gate } = places;
    gate.rests.contactPose = gate.keys[gate.rests.contact];
    gate.rests.boatsPose = gate.keys[gate.rests.boats];
    measure();
    if (welcome) water.greet(places.arrive.path, shape === 'tall').catch(skip);
    water.launch().catch(() => {});
  };
  const onResize = () => {
    const opening = choose();
    if (!opening) return measure();
    // turning a phone moves everything on the page: come back to the same spot
    const spot = here && rests.find((r) => r.name === here);
    opening.then(() => {
      arrive();
      if (spot) scrollTo(0, rests.find((r) => r.name === spot.name).from);
    }, onLost);
  };
  const watch = new ResizeObserver(measure);
  watch.observe(document.body);
  addEventListener('resize', onResize);
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('click', onTouch);
  const signs = ['wheel', 'touchmove', 'keydown', 'pointerdown'];
  if (welcome) for (const s of signs) addEventListener(s, skip, { passive: true });
  const begin = choose().then(arrive);

  /* The projects' own pages, once the first view is up. */
  async function hang() {
    for (const [name, { page, long }] of Object.entries(pages)) {
      const src = !small && long ? long : page;
      try {
        const blob = await fetch(src, { priority: 'low' }).then((r) => r.blob());
        const image = await createImageBitmap(blob, { colorSpaceConversion: 'none', ...(small && { resizeWidth: 1024, resizeQuality: 'high' }) });
        painter.addPage(name, places.hall.facts.screens[name], image);
        image.close();
      } catch {
        return; // the rendered screens are already there
      }
    }
  }
  raf = requestAnimationFrame(tick);

  return {
    begin,
    /* Fly into a project's screen until it fills the window. */
    dive(name, ms = 1150) {
      const q = places.hall.facts?.screens[name];
      if (!q || !shown) return Promise.resolve(false);
      const at = q[0].map((v, k) => (v + q[2][k]) / 2);
      const [w, h] = [Math.hypot(...add(q[1], q[0], -1)), Math.hypot(...add(q[3], q[0], -1))];
      const side = add(q[1], q[0], -1).map((v) => v / w);
      dive = { at, w, h, n: [side[1], -side[0], 0], start: performance.now(), ms, p: 0 };
      return new Promise((done) => setTimeout(() => done(true), ms + 30));
    },
    surface() {
      dive = null;
    },
    skip,
    /* for checks: which pictures are in use */
    state: () => ({ now, still, shape, legs: legs.length, ink, places: Object.fromEntries(Object.entries(places).map(([k, p]) => [k, p.pictures.size])) }),
    stop() {
      cancelAnimationFrame(raf);
      watch.disconnect();
      removeEventListener('resize', onResize);
      removeEventListener('pointermove', onMove);
      removeEventListener('click', onTouch);
      for (const s of signs) removeEventListener(s, skip);
      root.style.removeProperty('--near');
      painter.close();
    },
  };
}
