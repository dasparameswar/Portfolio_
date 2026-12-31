# The world behind the front page

Four places built in Blender 5.2 and rendered with Cycles: `arrive` (the dark sea of the welcome), `dusk` (the walk to the door), `hall` (inside the D) and `gate` (the A by night, turning into sunrise). The browser gets the finished pictures, the bare shapes and the path; `src/world/` puts them together.

| File | What it does |
| --- | --- |
| `world.py`, `gate_world.py` | builds the places: letters, hall, screens, sea, light |
| `paths.py` | where the camera walks and rests, for wide and for tall windows, and which screens are lit |
| `kit.py` | shared pieces: skies, scanned concrete, screens, the figure |
| `film.py` | renders the pictures along a path |
| `export.py` | writes the shapes and the path for the browser |
| `develop.py`, `stills.py`, `publish.py` | turn renders into the files in `public/world/` |
| `greetings.mjs`, `greetings.py` | the greetings: set in open typefaces, then turned into solid letters |
| `boat.py`, `afloat.py` | the lamp-boat, rendered from sixteen sides |
| `person.py` | cut the figure out of the courtyard photo and gave it colour; the result is `tex/person.png` |

## Changing something

```
node get.mjs                                  # skies and concrete, once
BLENDER=/d/blender.exe sh render.sh           # about 9 seconds a picture on an RTX 4050, 360 pictures
for w in arrive dusk hall gate; do blender -b -P export.py -- 64 1 $w; done
python develop.py && python stills.py && python publish.py
```

For a quick look at a whole walk: `blender -b -P film.py -- 320 14 gate wide sheet` writes small pictures to `out/sheet/`.

To change a project's screen, replace its picture in `tex/` (1920 x 1200) and in `public/world/pages/`, then render `hall` again: the light of the screen falls on the water. If only the text on it changed, replacing the one in `public/world/pages/` is enough, because the page is drawn live. The files ending in `-long` are the full pages that scroll on the screens.

`assets/` and `out/` are not kept in git.
