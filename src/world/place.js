import { facing, mix, project } from './maths';

/*
 * One place in the world (arrive, dusk, hall or gate; the first two are the same shapes at another
 * hour): its shapes, the path through it, and the pictures taken along the way. Pictures load nearest first and the furthest are let go, so memory stays flat.
 */
const PATH_STEPS = 40; // path samples between two poses, as written by design/world/export.py

export class Place {
  constructor(gl, name, shape, { hold, lanes, lost }) {
    Object.assign(this, { gl, name, shape, hold, lanes, lost });
    this.pictures = new Map(); // key number → { texture, depth } or { loading }
    this.busy = 0;
    this.ready = false;
    this.asked = null;
  }

  /* The shapes and the path. Safe to call more than once. */
  open() {
    this.asked ??= (async () => {
      const [facts, bin] = await Promise.all([fetch(`/world/${this.name}.json`).then((r) => r.json()), fetch(`/world/${this.name === 'arrive' ? 'dusk' : this.name}.bin`).then((r) => r.arrayBuffer())]);
      const { gl } = this;
      this.facts = facts;
      Object.assign(this, facts[this.shape]); // rests, keys, path
      this.size = this.shape === 'tall' ? [9, 16] : [16, 9];
      this.shapes = gl.createVertexArray();
      gl.bindVertexArray(this.shapes);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bin, 0, facts.verts * 3), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin, facts.verts * 12, facts.tris * 3), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      this.count = facts.tris * 3;
      this.end = facts[this.shape].path.length - 1;
      this.ready = true;
    })();
    return this.asked;
  }

  /* Where the camera is at `t`, counted in poses. */
  at(t) {
    const x = Math.min(this.end, Math.max(0, t * PATH_STEPS));
    const i = Math.min(this.end - 1, Math.floor(x));
    const [a, b] = [this.path[i], this.path[i + 1]];
    const v = a.map((q, k) => mix(q, b[k], x - i));
    return { eye: v.slice(0, 3), aim: v.slice(3, 6), tan: v[6] };
  }

  get length() {
    return this.end / PATH_STEPS;
  }

  /* The camera a picture was taken with. */
  shot(i) {
    const { eye, aim, tan } = this.at(this.keys[i]);
    const tanW = tan * this.facts.over;
    return project(eye, facing(eye, aim), tanW, (tanW * this.size[1]) / this.size[0]);
  }

  /* The nearest pictures that have arrived, one on each side of t. */
  around(t) {
    const has = (i) => this.pictures.get(i)?.texture;
    let a = this.keys.findLastIndex((k, i) => k <= t + 1e-6 && has(i));
    let b = this.keys.findIndex((k, i) => k > t + 1e-6 && has(i));
    if (a < 0 && b < 0) return null;
    if (a < 0) a = b;
    if (b < 0) b = a;
    const span = this.keys[b] - this.keys[a];
    // two more from further off, for what neither of these could see
    const by = (want, from, to) => {
      for (let r = 0; r < 5; r++) for (const i of [want + r, want - r]) if (i >= from && i <= to && has(i)) return i;
      return null;
    };
    return { a, b, c: by(b + 4, b + 1, this.keys.length - 1) ?? b, d: by(a - 4, 0, a - 1) ?? a, between: span ? (t - this.keys[a]) / span : 0 };
  }

  /* Ask for what will be needed next. `ahead` is 1 when walking forwards, -1 backwards. */
  fetchAround(t, ahead = 1) {
    if (!this.ready) return;
    let here = this.keys.findLastIndex((k) => k <= t + 1e-6);
    if (here < 0) here = 0;
    // nothing to decide until we move on or a picture arrives
    const state = `${here} ${ahead} ${this.busy} ${this.pictures.size}`;
    if (state === this.decided) return;
    this.decided = state;
    const cost = (i) => {
      const d = (i - here) * ahead;
      const near = d >= 0 ? d : -d * 1.8 + 0.5;
      return i % 2 && near > 2 ? near + 7 : near; // every second one first
    };
    const order = (this.have ?? this.keys.map((_, i) => i)).toSorted((x, y) => cost(x) - cost(y));
    const want = new Set(order.slice(0, this.hold));
    for (const [i, p] of this.pictures) if (!want.has(i) && p.texture) this.drop(i);
    for (const i of order.slice(0, this.hold)) {
      if (this.busy >= this.lanes) break;
      if (!this.pictures.has(i)) this.load(i);
    }
  }

  async load(i) {
    const { gl } = this;
    this.pictures.set(i, { loading: true });
    this.busy++;
    try {
      const file = `/world/${this.name}-${this.shape}/${String(i).padStart(3, '0')}.avif`;
      const blob = await fetch(file, { priority: this.pictures.size < 3 ? 'high' : 'low' }).then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${file}`);
        return r.blob();
      });
      const image = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
      if (this.closed) return image.close();
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      image.close();
      this.pictures.set(i, { texture, depth: null, seen: this.shot(i) });
    } catch (error) {
      this.pictures.delete(i);
      this.failed = (this.failed ?? 0) + 1;
      if (this.failed > 12) this.lanes = 0; // offline: stay with what we have
      if (this.failed === 4 && ![...this.pictures.values()].some((p) => p.texture)) this.lost(error); // nothing works here: show stills
      console.warn('A picture of the world is missing.', error);
    } finally {
      this.busy--;
    }
  }

  drop(i) {
    const p = this.pictures.get(i);
    this.gl.deleteTexture(p.texture);
    if (p.depth) this.gl.deleteTexture(p.depth);
    this.pictures.delete(i);
  }

  /* Nothing of this place is on screen any more. */
  leave() {
    for (const [i, p] of this.pictures) if (p.texture) this.drop(i);
  }
}
