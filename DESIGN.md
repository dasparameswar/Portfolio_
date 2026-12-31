# The monument

His name, **DAS**, stands in the sea as three letters as tall as buildings, and the portfolio is inside them. You walk in through the lit door of the D, past his work, out to the A where he stands at night, and end in front of all three letters as the sun comes up.

- **The welcome** comes first, once a visit: a glide over the dark sea past "hello" in fourteen languages, each word standing in the water and lit from inside. Then the doors light up. Any key, touch or scroll skips it, and `/?hello` plays it again.
- **D** holds the work: a hall open to the sea, one giant screen for each project.
- **A** is about him. **S** is for saying hello.
- Time passes: dusk, night, sunrise. The first page is dark blue with one warm door; the last is that same warm light everywhere.

## Rules

- **The picture comes first.** Words stand to one side of it, never on the letters, the screens or his face. Two or three short sentences at a resting place, no more; longer things go on the dark sheet (`.sheet`) or inside a project.
- **Everything belongs to this world.** Real materials and real light, rendered. No stock illustrations, icons, gradients or glows added on top.
- **Orange means a lamp is lit**: a door, a greeting, a boat, the slash in the P/D mark, what you point at, what you've chosen. Nowhere else.
- **Scrolling is the walk.** The page scrolls normally, so the browser's own keys, bars and gestures all work. Only small things move by themselves: the water, the boats, and a project's page on its screen while you stand in front of it.
- **A project is a place you go into.** "Go inside" flies into the screen; the project's page opens on that same picture.
- **The boats** are boitas, the lamp-boats people in Odisha set afloat before sunrise on Kartika Purnima. Touching the water sends one out. They belong to his story, so don't swap them for something else that floats.
- **Sound is off** until someone presses the switch.
- Only true things: figures come from the résumé or a project's own source, and confidential work says no more than `src/data/work.js` does.

## Colour and type (`src/styles/base.css`)

| Token | Value | Use |
| --- | --- | --- |
| `--night` | `#0A0E19` | pages, sheets, shade under words |
| `--light` | `#FFFFFF` | words on dusk, night and the hall |
| `--mist` | `#C3CADB` | quieter words on the night |
| `--lamp` | `#FFB257` | the light in the doors |
| `--stone` | `#1A1420` | words on the sunrise, and on white buttons |

*Stack Sans Notch* for names and headings: its strokes have a small cut where they join, like cast concrete. *Atkinson Hyperlegible Next* for everything you read. Nothing is smaller than 1rem.

The menu turns dark by itself when the view behind it is bright (`data-ink` on `<html>`, set in `src/world/stage.js`).

## How the world works (`src/world/`)

The walk is made of about 170 pictures rendered in Blender for wide windows, and as many for tall ones. The browser also has the real shapes they were rendered from, about 100 KB each. For any view in between, every point of those shapes looks itself up in the nearest pictures. So the light is rendered and the camera is free: it can lean with the pointer, and fly into a screen.

| File | What it does |
| --- | --- |
| `stage.js` | matches the scroll to the walk; the lean, the dive, the flash of light between places |
| `place.js` | loads the pictures around the camera and lets the far ones go |
| `painter.js`, `shaders.js` | draw: pictures on shapes, live screens, moving water |
| `water.js` | the greetings, the boats and the rings on the water, drawn live into the pictures with their own reflections |
| `sound.js` | waves, a low note and the boats' bells, made in the browser; there are no audio files |
| `index.js` | what the page may call; does nothing when there is no world |

A resting place is a `<Rest at="hall:kai">` in `src/pages/Home.jsx`. Its name comes from `design/world/paths.py`, which is where the camera's path is written.

**Without the world**, for someone who asked for less motion, or has no WebGL 2 or no script, the same page is a set of still pictures with the same words. Check it after every change.

## Changing things

- **Words and links:** `src/data/`.
- **A small project:** add it to a group in `more` in `src/data/work.js`.
- **What a project's page says:** `src/data/cases.js`.
- **The world itself:** [design/world](design/world/README.md).
- **The share image:** `design/social-card.html`.

Before shipping, look at 390, 768 and 1440 pixels wide, tab through the page, press "Go inside" and then Back, and turn on reduced motion. Then `npm run lint` and `npm run build`.
