// The skies and the concrete, from Poly Haven (CC0). Pictures only, into assets/.   node get.mjs
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const headers = { 'user-agent': 'Mozilla/5.0' };
const files = async (id) => (await fetch(`https://api.polyhaven.com/files/${id}`, { headers })).json();
async function save(url, to) {
  if (existsSync(to)) return;
  mkdirSync(dirname(to), { recursive: true });
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  writeFileSync(to, Buffer.from(await r.arrayBuffer()));
}
for (const id of ['syferfontein_0d_clear_puresky', 'qwantani_night_puresky', 'belfast_sunset_puresky']) await save((await files(id)).hdri['4k'].hdr.url, `assets/${id}/${id}.hdr`);
const f = await files('brushed_concrete_2');
for (const [name, map] of Object.entries({ diff: f.Diffuse, rough: f.Rough, nor: f.nor_gl, disp: f.Displacement })) await save(map['2k'].jpg.url, `assets/brushed_concrete_2/${name}.jpg`);
console.log('ready');
