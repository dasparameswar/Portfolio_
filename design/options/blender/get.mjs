// Poly Haven (CC0): pictures, skies and glTF models only, each into its own folder. No .blend files.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'; import { dirname, join } from 'node:path';
const UA = { headers: { 'user-agent': 'Mozilla/5.0' } };
const files = async (id) => (await fetch(`https://api.polyhaven.com/files/${id}`, UA)).json();
const save = async (url, to) => { if (existsSync(to)) return; mkdirSync(dirname(to), { recursive: true }); const r = await fetch(url, UA); if (!r.ok) throw new Error(r.status + ' ' + url); writeFileSync(to, Buffer.from(await r.arrayBuffer())); };
const sky = async (id, res) => save((await files(id)).hdri[res].hdr.url, `assets/${id}/${id}.hdr`);
const tex = async (id) => { const f = await files(id); const m = { diff: f.Diffuse, rough: f.Rough, nor: f.nor_gl, disp: f.Displacement }; await Promise.all(Object.entries(m).filter(([, v]) => v).map(([k, v]) => save(v['2k'].jpg.url, `assets/${id}/${k}.jpg`))); };
const model = async (id) => { const g = (await files(id)).gltf['2k'].gltf; await save(g.url, `assets/${id}/${id}.gltf`); await Promise.all(Object.entries(g.include).map(([p, v]) => save(v.url, join(`assets/${id}`, p)))); };
const jobs = [...['belfast_sunset_puresky', 'qwantani_dawn_puresky', 'syferfontein_0d_clear_puresky'].map((i) => [i, () => sky(i, '4k')]), ...['kloofendal_48d_partly_cloudy_puresky'].map((i) => [i, () => sky(i, '2k')]), ...['smooth_concrete_floor', 'precast_concrete_wall', 'wood_textured_concrete', 'concrete_slab_wall', 'brushed_concrete_2', 'worn_concrete_floor'].map((i) => [i, () => tex(i)]), ...['Television_01', 'television_02', 'potted_plant_04', 'potted_plant_02'].map((i) => [i, () => model(i)])];
const r = await Promise.allSettled(jobs.map(([, f]) => f())); r.forEach((x, i) => console.log(jobs[i][0], x.status === 'fulfilled' ? 'ok' : String(x.reason).slice(0, 90)));
