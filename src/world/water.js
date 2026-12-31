import { compile } from './compile';
import { add, clamp, mix, ramp, smooth } from './maths';
import * as code from './shaders';

/*
 * What stands and floats on the water: the greetings of the welcome, the lamp-boats, and the rings
 * that spread when someone touches it. All of it is drawn into the rendered world, in front of and
 * behind the letters as it should be, and once more upside down as its own reflection.
 */
const SAIL = { wide: 2.4, tall: 2.1, middle: 0.43 }; // what one view in boat.avif covers, in boat lengths
const LONG = 0.4; // how big a boat is drawn
const MOST = 26; // boats a visitor can set afloat in one place

/* A neon tube catching: a flash, a stutter, then steady. */
const catching = (t) => (t < 0 ? 0 : t < 0.07 ? 1 : t < 0.13 ? 0.2 : t < 0.2 ? 0.85 : t < 0.26 ? 0.35 : 1);

/* The same scatter for everybody. */
function* chance(seed) {
  for (let s = seed; ; ) {
    s = (s * 16807) % 2147483647;
    yield s / 2147483647;
  }
}

export class Water {
  constructor(painter) {
    Object.assign(this, { painter, gl: painter.gl, words: null, boats: {}, atlas: null });
    this.solid = compile(this.gl, code.WORD, code.LETTER);
    this.card = compile(this.gl, code.CARD, code.LIGHT);
    this.rings = new Float32Array(32); // eight drops: x, y, when, how strong
    this.next = 0;
  }

  async picture(src, format) {
    const { gl } = this;
    const blob = await fetch(src).then((r) => r.blob());
    const image = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const t = this.painter.texture(image.width, image.height);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, format ?? gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    image.close();
    return t;
  }

  /* ---- the greetings ---- */

  /* `path` is the straight line of the arrival; the words stand along it, left and right. */
  async greet(path, tall) {
    const { gl } = this;
    const [facts, bin, halo] = await Promise.all([fetch('/world/words.json').then((r) => r.json()), fetch('/world/words.bin').then((r) => r.arrayBuffer()), this.picture('/world/words.avif')]);
    const shape = gl.createVertexArray();
    gl.bindVertexArray(shape);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Int16Array(bin, 0, facts.verts * 4), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.SHORT, false, 8, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin, facts.verts * 8, facts.tris * 3), gl.STATIC_DRAW);
    gl.bindVertexArray(null);

    const [from, to] = [path[0], path.at(-1)];
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const ahead = [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
    const aside = [ahead[1], -ahead[0]];
    const rows = Math.ceil(facts.words.length / 2);
    const list = facts.words.map((w, i) => {
      const left = i % 2 ? 1 : -1;
      const size = (tall ? 0.82 : 1.3) * (w.wide > 4.5 ? 0.8 : 1) * (1 + ((i * 7) % 5) * 0.04);
      const out = left * (size * w.wide * 0.5 + (tall ? 0.22 : 0.55) + ((i * 5) % 3) * 0.16);
      const along = (tall ? 13 : 11) + i * ((long - 21) / (facts.words.length - 1)); // the first is there from the start
      const turn = Math.atan2(aside[1], aside[0]) + left * -0.3;
      const [col, row] = [i % 2, Math.floor(i / 2)];
      return { ...w, size, turn, at: [from[0] + ahead[0] * along + aside[0] * out, from[1] + ahead[1] * along + aside[1] * out, 0.1], cell: [col / 2, row / rows, 0.5, 1 / rows], on: 0.12 + i * 0.25 };
    });
    this.words = { shape, halo, list, unit: facts.unit, pad: facts.pad };
  }

  drawWords(view, clock) {
    const { gl, words } = this;
    const lit = words.list.map((w, i) => catching(clock - w.on) * (0.97 + 0.03 * Math.sin(clock * 9 + i * 2)));
    const at = this.painter.use(this.solid);
    gl.uniformMatrix4fv(at.seen, false, view.seen);
    gl.uniform3fv(at.eye, view.eye);
    gl.uniform1f(at.unit, words.unit);
    gl.bindVertexArray(words.shape);
    for (const flip of [1, -1]) {
      gl.uniform1f(at.flip, flip);
      words.list.forEach((w, i) => {
        gl.uniform3fv(at.origin, w.at);
        gl.uniform3f(at.pose, Math.cos(w.turn), Math.sin(w.turn), w.size);
        gl.uniform1f(at.power, lit[i]);
        gl.drawElements(gl.TRIANGLES, w.count, gl.UNSIGNED_SHORT, w.from * 2);
      });
    }
    // the glow around each, in the air and on the water
    const card = this.cards(view, { atlas: words.halo });
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_COLOR, gl.ZERO, gl.ONE);
    gl.uniform1i(card.kind, 0);
    words.list.forEach((w, i) => {
      if (lit[i] < 0.01) return;
      const [c, s] = [Math.cos(w.turn), Math.sin(w.turn)];
      const [hw, hh] = [w.size * (w.wide / 2 + words.pad), w.size * (0.5 + words.pad)];
      gl.uniform3f(card.centre, w.at[0], w.at[1], w.at[2] + w.size * 0.5);
      gl.uniform3f(card.right, c * hw, s * hw, 0);
      gl.uniform1f(card.up, hh);
      gl.uniform4fv(card.cell, w.cell);
      gl.uniform4f(card.tint, 1.0, 0.56, 0.22, 0.85 * lit[i]);
      this.twice(card);
    });
    this.done();
  }

  /* ---- the boats ---- */

  async launch() {
    this.atlas = await this.picture('/world/boat.avif');
  }

  /* Boats that are already out when you come: hand-picked where they would be in the way, scattered elsewhere. */
  fleet(place) {
    if (this.boats[place.name]) return this.boats[place.name];
    const spots = [];
    const roll = chance(place.name.length * 991 + 7);
    const next = () => roll.next().value;
    if (place.name === 'dusk') spots.push([-7.4, -12.2], [-4.6, -7.4], [-17.2, -9.5], [-19.5, -2], [-2.2, -15.8]);
    if (place.name === 'hall') spots.push([-3.2, 1], [3.1, 21], [-6.4, 14], [6.2, 27.5], [-2.9, 46.5], [6.4, 47], [-6.3, 40], [3.0, 72], [-2.7, 74.5]);
    if (place.name === 'gate') {
      spots.push([12.6, -0.4], [14.8, 3.2], [11.4, -4.6]);
      while (spots.length < 24) {
        const s = [mix(-15, 25, next()), mix(-31, -3, next())];
        if (Math.abs(s[0] - 4.58) > 2.6 && spots.every((q) => Math.hypot(q[0] - s[0], q[1] - s[1]) > 2.6)) spots.push(s);
      }
    }
    if (place.name === 'arrive') {
      const [from, to] = [place.path[0], place.path.at(-1)];
      for (let i = 0; i < 16; i++) {
        const [u, side] = [(i + 0.6) / 17, (i % 2 ? -1 : 1) * mix(4.2, 11, next())];
        const d = [to[0] - from[0], to[1] - from[1]];
        const n = Math.hypot(...d);
        spots.push([from[0] + d[0] * u + (d[1] / n) * side, from[1] + d[1] * u - (d[0] / n) * side]);
      }
    }
    return (this.boats[place.name] = spots.map(([x, y]) => ({ x, y, yaw: next() * 6.283, seed: next() * 40, size: mix(0.85, 1.2, next()), born: -9 })));
  }

  /* Someone touched the water at (x, y): a boat, turned to sail away from them. */
  add(place, x, y, eye, time) {
    const list = this.fleet(place);
    const theirs = list.filter((b) => b.theirs);
    if (theirs.length >= MOST) list.splice(list.indexOf(theirs[0]), 1);
    const away = Math.atan2(y - eye[1], x - eye[0]);
    list.push({ x, y, yaw: away + 0.5 * Math.sin(time * 5), seed: (time * 7) % 40, size: 1.1, born: time, theirs: true, go: [Math.cos(away) * 0.16, Math.sin(away) * 0.16] });
    this.drop(x, y, time, 1);
  }

  drop(x, y, time, strength) {
    this.rings.set([x, y, time, strength], this.next * 4);
    this.next = (this.next + 1) % 8;
  }

  drawBoats(place, view, time, day) {
    if (!this.atlas) return;
    const { gl } = this;
    const { eye, face } = view;
    const boats = this.fleet(place)
      .map((b) => {
        const age = time - b.born;
        const far = b.go ? 9 * (1 - Math.exp(-age / 34)) : 0; // a visitor's boat sails out and settles
        const x = b.x + Math.sin(time * 0.05 + b.seed) * 0.5 + (b.go ? (b.go[0] / 0.16) * far : 0);
        const y = b.y + Math.cos(time * 0.041 + b.seed * 2) * 0.5 + (b.go ? (b.go[1] / 0.16) * far : 0);
        const v = [x - eye[0], y - eye[1]];
        return { ...b, x, y, v, d: v[0] * face.forward[0] + v[1] * face.forward[1], grown: b.go ? smooth(ramp(age, 0, 0.7)) : 1, yaw: b.yaw + Math.sin(time * 0.07 + b.seed) * 0.5 };
      })
      .filter((b) => b.d > 0.7 && b.d < 70)
      .sort((a, b) => b.d - a.d);
    if (!boats.length) return;
    const flat = Math.hypot(face.right[0], face.right[1]);
    const side = [face.right[0] / flat, face.right[1] / flat];
    const card = this.cards(view, { atlas: this.atlas });
    for (const b of boats) {
      const s = LONG * b.size * b.grown;
      const roll = Math.sin(time * 1.1 + b.seed) * 0.05;
      const flame = 0.86 + 0.1 * Math.sin(time * 7.3 + b.seed * 9) * Math.sin(time * 4.1 + b.seed) + 0.04 * Math.sin(time * 17 + b.seed);
      gl.uniform3f(card.centre, b.x, b.y, SAIL.middle * s + Math.sin(time * 0.9 + b.seed) * 0.012);
      gl.uniform3f(card.right, side[0] * SAIL.wide * 0.5 * s, side[1] * SAIL.wide * 0.5 * s, roll * SAIL.wide * 0.5 * s);
      gl.uniform1f(card.up, SAIL.tall * 0.5 * s);
      // which two of the sixteen views we are between
      const turn = (((b.yaw - Math.atan2(b.v[1], b.v[0]) + Math.PI / 2) / (Math.PI / 8)) % 16 + 16) % 16;
      const [i, j] = [Math.floor(turn) % 16, (Math.floor(turn) + 1) % 16];
      gl.uniform4f(card.cell, (i % 4) / 4, Math.floor(i / 4) / 4, 0.25, 0.25);
      gl.uniform2f(card.other, (j % 4) / 4, Math.floor(j / 4) / 4);
      gl.uniform1f(card.between, smooth(turn % 1));
      gl.uniform1i(card.kind, 1);
      gl.uniform4f(card.tint, mix(1.05, 0.95, day), mix(1.0, 0.86, day), mix(0.98, 0.86, day), flame);
      for (const flip of [1, -1]) {
        // standing up it is not water; upside down it is
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, flip > 0 ? gl.ONE : gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform1f(card.flip, flip);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      // its light on the air and on the water around it
      gl.uniform1i(card.kind, 2);
      gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_COLOR, gl.ZERO, gl.ONE);
      gl.uniform4f(card.tint, 1.0, 0.5, 0.17, flame * mix(0.34, 0.2, day) * b.grown);
      gl.uniform3f(card.right, side[0] * 1.5 * s, side[1] * 1.5 * s, 0);
      gl.uniform1f(card.up, 1.5 * s);
      this.twice(card);
    }
    this.done();
  }

  /* ---- shared ---- */
  cards(view, textures) {
    const { gl } = this;
    const at = this.painter.use(this.card, textures);
    gl.uniformMatrix4fv(at.seen, false, view.seen);
    gl.bindVertexArray(this.painter.nothing);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    return at;
  }
  twice(card) {
    for (const flip of [1, -1]) {
      this.gl.uniform1f(card.flip, flip);
      this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  done() {
    this.gl.disable(this.gl.BLEND);
    this.gl.depthMask(true);
  }

  /* Where a pointer at (px, py), from -1 to 1, meets the water; null when it looks above the horizon. */
  under(view, px, py) {
    const r = view.ray;
    const d = [0, 1, 2].map((k) => r[k] * px + r[3 + k] * py + r[6 + k]);
    if (d[2] > -0.02) return null;
    const p = add(view.eye, d, view.eye[2] / -d[2]);
    const far = Math.hypot(p[0] - view.eye[0], p[1] - view.eye[1]);
    return far > 60 ? null : { x: p[0], y: p[1], far: clamp(far, 0, 60) };
  }
}
