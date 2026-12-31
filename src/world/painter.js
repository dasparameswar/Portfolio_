import { compile } from './compile';
import * as code from './shaders';
import { project, rays } from './maths';

/* Draws one view of a place: the pictures laid over the shapes, live screens, moving water. */

/* The colour of stone in the dark, in each place. */
const SHADOW = { arrive: [0.02, 0.03, 0.05], dusk: [0.1, 0.11, 0.15], hall: [0.12, 0.095, 0.095], gate: [0.1, 0.1, 0.13] };

/* A small tile of soft slopes; two of them drifting over each other make the ripples. */
function slopes(size = 128) {
  const h = new Float32Array(size * size);
  for (const [cells, weight] of [[8, 1], [16, 0.55], [32, 0.3]]) {
    const grid = Float32Array.from({ length: cells * cells }, () => Math.random());
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const [u, v] = [(x / size) * cells, (y / size) * cells];
        const [i, j] = [Math.floor(u), Math.floor(v)];
        const [a, b] = [u - i, v - j].map((q) => q * q * (3 - 2 * q));
        const g = (p, q) => grid[(q % cells) * cells + (p % cells)];
        h[y * size + x] += weight * ((g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b);
      }
    }
  }
  const out = new Uint8Array(size * size * 4);
  const at = (x, y) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const k = (y * size + x) * 4;
      out[k] = 128 + (at(x + 1, y) - at(x - 1, y)) * 520;
      out[k + 1] = 128 + (at(x, y + 1) - at(x, y - 1)) * 520;
    }
  }
  return out;
}

export class Painter {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('No WebGL 2');
    this.gl = gl;
    this.canvas = canvas;
    this.depth = compile(gl, code.SHAPE, code.DEPTH);
    this.paint = compile(gl, code.SHAPE, code.PAINT);
    this.sky = compile(gl, code.FULL, code.SKY);
    this.page = compile(gl, code.SCREEN, code.PAGE);
    this.finish = compile(gl, code.FULL, code.FINISH);
    this.copy = compile(gl, code.FULL, code.COPY);
    this.nothing = gl.createVertexArray();
    this.waves = this.texture(128, 128, slopes());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.REPEAT);
    this.smooth = gl.getExtension('EXT_texture_filter_anisotropic');
    this.pages = new Map();
    this.fbo = gl.createFramebuffer();
    // the same depth, asked a second way: not "how far?" but "is this in front of it?", softly
    this.hidden = gl.createSampler();
    for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.samplerParameteri(this.hidden, k, v);
  }

  texture(w, h, data = null, format = [this.gl.RGBA8, this.gl.RGBA, this.gl.UNSIGNED_BYTE], filter = this.gl.LINEAR) {
    const { gl } = this;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, format[0], w, h, 0, format[1], format[2], data);
    for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, filter);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
    return t;
  }

  /* Everything needed for the first picture has been compiled. */
  get ready() {
    return [this.depth, this.paint, this.sky, this.finish].every((p) => p.ready);
  }

  size(w, h) {
    if (this.w === w && this.h === h) return;
    const { gl, canvas } = this;
    Object.assign(this, { w, h });
    canvas.width = w;
    canvas.height = h;
    for (const t of [this.scene, this.last]) if (t) gl.deleteTexture(t);
    for (const b of this.buffers ?? []) gl.deleteRenderbuffer(b);
    this.scene = this.texture(w, h);
    this.last = this.texture(w, h);
    // drawn with soft edges, then resolved into `scene`
    this.fine ??= gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fine);
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    this.buffers = [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].map(([format, slot]) => {
      const b = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, b);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, b);
      return b;
    });
    this.fresh = true;
  }

  into(texture) {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  }

  use(which, textures = {}) {
    const { gl } = this;
    const { program, at } = which;
    gl.useProgram(program);
    Object.entries(textures).forEach(([name, t], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.bindSampler(i, name.startsWith('hidden') ? this.hidden : null);
      gl.uniform1i(at[name], i);
    });
    return at;
  }

  /* The shapes twice: standing up, and upside down in the water. */
  shapes(place, at) {
    const { gl } = this;
    gl.bindVertexArray(place.shapes);
    for (const flip of [1, -1]) {
      gl.uniform1f(at.flip, flip);
      gl.drawElements(gl.TRIANGLES, place.count, gl.UNSIGNED_SHORT, 0);
    }
  }

  /* What a picture could see, worked out from where it was taken. The ten used last are kept. */
  reach(place, picture) {
    const { gl } = this;
    picture.used = this.turn = (this.turn ?? 0) + 1;
    if (picture.depth) return;
    const old = [...place.pictures.values()].filter((p) => p.depth).sort((a, b) => a.used - b.used);
    if (old.length >= 10) {
      gl.deleteTexture(old[0].depth);
      old[0].depth = null;
    }
    const [w, h] = place.shape === 'tall' ? [720, 1280] : [1440, 810];
    picture.depth = this.texture(w, h, null, [gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT], gl.NEAREST);
    this.far ??= gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.far);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, picture.depth, 0);
    gl.drawBuffers([gl.NONE]);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(2, 6);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const at = this.use(this.depth);
    gl.uniformMatrix4fv(at.seen, false, picture.seen);
    this.shapes(place, at);
    gl.disable(gl.POLYGON_OFFSET_FILL);
  }

  /* A project's page for its screen in the hall. */
  addPage(name, corners, image) {
    const { gl } = this;
    const t = this.texture(image.width, image.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (this.smooth) gl.texParameterf(gl.TEXTURE_2D, this.smooth.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    const shape = gl.createVertexArray();
    gl.bindVertexArray(shape);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 1, 2, 0, 2, 3].flatMap((i) => [...corners[i], ...uv[i]])), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    gl.bindVertexArray(null);
    const shows = Math.min(1, (image.width * 0.625) / image.height); // the screens are 16 by 10
    if (this.pages.has(name)) gl.deleteTexture(this.pages.get(name).texture);
    this.pages.set(name, { texture: t, shape, shows, at: 0, way: 1, since: 0 });
  }

  draw({ place, pair, eye, face, tanW, tanH, offX, offY, lit, time, ripple, glow, light, keep, shade, afloat, rings }) {
    const { gl, w, h } = this;
    const four = Object.fromEntries(Object.entries({ A: pair.a, B: pair.b, C: pair.c, D: pair.d }).map(([k, i]) => [k, place.pictures.get(i)]));
    for (const p of Object.values(four)) this.reach(place, p);
    const seen = project(eye, face, tanW, tanH, offX, offY);
    const ray = rays(face, tanW, tanH, offX, offY);
    const pictures = {};
    for (const [k, p] of Object.entries(four)) Object.assign(pictures, { [`picture${k}`]: p.texture, [`depth${k}`]: p.depth, [`hidden${k}`]: p.depth });
    const pick = (at) => {
      for (const [k, p] of Object.entries(four)) gl.uniformMatrix4fv(at[`from${k}`], false, p.seen);
      gl.uniform1f(at.between, pair.between);
      gl.uniform3fv(at.shadow, SHADOW[place.name]);
    };

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fine);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.DEPTH_TEST);
    let at = this.use(this.sky, pictures);
    pick(at);
    gl.uniformMatrix3fv(at.rays, false, ray);
    gl.bindVertexArray(this.nothing);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    at = this.use(this.paint, pictures);
    pick(at);
    gl.uniformMatrix4fv(at.seen, false, seen);
    this.shapes(place, at);

    if (lit) {
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(-2, -8);
      gl.depthFunc(gl.LEQUAL);
      for (const [name, page] of this.pages) {
        const bright = lit(name);
        if (bright < 0.01) continue;
        at = this.use(this.page, { page: page.texture });
        gl.uniformMatrix4fv(at.seen, false, seen);
        gl.uniform1f(at.lit, bright);
        gl.uniform2f(at.part, page.at * (1 - page.shows), page.shows);
        gl.bindVertexArray(page.shape);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      gl.disable(gl.BLEND);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.depthFunc(gl.LESS);
    }

    const view = { eye, face, seen, ray };
    afloat?.(view);

    this.into(this.scene);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fine);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fbo);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(this.nothing);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    at = this.use(this.finish, { scene: this.scene, before: this.last, waves: this.waves });
    gl.uniformMatrix3fv(at.rays, false, ray);
    gl.uniform3fv(at.eye, eye);
    gl.uniform3fv(at.light, light);
    for (const [k, v] of Object.entries({ time, ripple, glow, keep: this.fresh ? 0 : keep, shade })) gl.uniform1f(at[k], v);
    gl.uniform4fv(at['drops[0]'], rings);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.fresh = false;
    return view;
  }

  /* Whether there is water at a spot of the last view, counted in pixels from the bottom left. */
  wet(x, y) {
    const { gl } = this;
    const pixel = new Uint8Array(4);
    this.into(this.scene);
    gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return pixel[3] < 128;
  }

  /* Remember this view, so a better picture can fade in over it instead of popping. */
  remember() {
    const { gl, w, h } = this;
    this.into(this.last);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.DEPTH_TEST);
    this.use(this.copy, { scene: this.scene });
    gl.bindVertexArray(this.nothing);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  close() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
