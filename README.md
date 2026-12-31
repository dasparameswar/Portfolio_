# Parameswar Das, portfolio

The source of [parameswardas.netlify.app](https://parameswardas.netlify.app/): a walk through a 3D world and a page for each main project, built with React, Vite and Tailwind CSS, and saved as plain HTML before it goes online.

## Running it

```
npm install
npm run dev        # http://localhost:3004
npm run build      # makes dist/
npm run preview    # serves dist/ the way it will be online
npm run lint
npm run images     # remakes public/shots/ (needs Python with Pillow 11.3 or newer)
```

`npm run build` runs three steps: Vite builds the site, Vite builds it again for Node, and `scripts/prerender.mjs` uses that to write every page into its own HTML file, along with `404.html`, `sitemap.xml` and `robots.txt`.

## Where things are

| Path | What's in it |
| --- | --- |
| `src/data/` | every word and figure on the site |
| `src/routes.js` | the pages, their titles and descriptions |
| `src/pages/`, `src/components/` | the pages, and pieces used more than once |
| `src/world/` | the 3D walk behind the front page |
| `src/styles/` | the look: `base`, then the walk, the project pages and the two contact windows |
| `design/world/` | the Blender scenes the walk is rendered from |
| `design/` | original captures and the share image, not deployed |
| `public/` | files served as they are: the rendered world, fonts, captures, icons, résumé |

[DESIGN.md](DESIGN.md) explains the design and how to add to it.

## Going online

Each design has a branch and an address of its own. `main` is what Netlify builds for parameswardas.netlify.app; the others are put online by hand:

| Branch | Address |
| --- | --- |
| `main` | [parameswardas.netlify.app](https://parameswardas.netlify.app/) |
| `monument` | [parameswardas-monument.netlify.app](https://parameswardas-monument.netlify.app/) |

```
SITE_ORIGIN=https://parameswardas-monument.netlify.app npm run build
netlify deploy --prod --no-build --dir dist --site parameswardas-monument.netlify.app
```

Netlify builds `main` with the settings in `netlify.toml`. Addresses from the earlier version (`#act-1` to `#act-5`) still lead to the right place.

The typefaces are Stack Sans Notch and Atkinson Hyperlegible Next, both under the SIL Open Font License. The licences sit next to the fonts in `public/fonts/`.
