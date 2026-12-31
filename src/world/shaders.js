import { FAR, NEAR } from './maths';

/*
 * The world is a set of pictures rendered in Blender, and the real shapes they were rendered from.
 * To show a view between two pictures, every point of the shapes looks itself up in both and takes
 * the colour from whichever could really see it. So the light is path traced and the camera is free.
 *
 * Reflections work the same way: still water shows the same world upside down, so the shapes are
 * drawn a second time, mirrored below the surface, and look themselves up in the same pictures.
 */
const f = (x) => x.toFixed(6);

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
precision highp sampler2DShadow;
`;

/* The shapes, upright (flip 1) or as their own reflection (flip -1). */
export const SHAPE = `${HEAD}
in vec3 at;
uniform mat4 seen;
uniform float flip;
out vec3 world;
void main() {
  world = vec3(at.xy, at.z * flip);
  gl_Position = seen * vec4(world, 1.0);
}`;

/* How far each picture could see: used to tell what was hidden from it. */
export const DEPTH = `${HEAD}
in vec3 world;
uniform float flip;
void main() {
  if (world.z * flip < -0.002) discard;
}`;

const LOOK = `
uniform sampler2D pictureA, pictureB, pictureC, pictureD, depthA, depthB, depthC, depthD;
uniform sampler2DShadow hiddenA, hiddenB, hiddenC, hiddenD;
uniform mat4 fromA, fromB, fromC, fromD;
uniform float between;
uniform vec3 shadow;

/* One over the distance, which is a flat ramp across any flat wall: so a kink means an edge. */
float nearness(sampler2D depth, vec2 uv) {
  return (${f(FAR + NEAR)} - (texture(depth, uv).r * 2.0 - 1.0) * ${f(FAR - NEAR)}) / ${f(2 * FAR * NEAR)};
}

/*
 * A point (w = 1) or a far direction (w = 0), found in one picture: its colour, and how much to trust it.
 * Pixels on an outline are a blend of what is on both sides, so next to one we read a little further in.
 */
vec4 look(sampler2D picture, sampler2D depth, sampler2DShadow hidden, mat4 from, vec4 point) {
  vec4 c = from * point;
  if (c.w < 0.02) return vec4(0.0);
  vec2 uv = c.xy / c.w * 0.5 + 0.5;
  vec2 side = min(uv, 1.0 - uv);
  float inside = smoothstep(0.0, 0.025, min(side.x, side.y));
  float mine = point.w > 0.5 ? c.z / c.w * 0.5 + 0.5 - 0.0000025 : 0.9999999;
  float seen = texture(hidden, vec3(uv, mine));
  vec2 px = 1.6 / vec2(textureSize(depth, 0));
  if (point.z < 0.0) { // on the water every outline is broken by ripples: near enough is right
    vec2 w = px * 2.2;
    seen = max(seen, max(max(texture(hidden, vec3(uv + vec2(w.x, 0.0), mine)), texture(hidden, vec3(uv - vec2(w.x, 0.0), mine))), max(texture(hidden, vec3(uv + vec2(0.0, w.y), mine)), texture(hidden, vec3(uv - vec2(0.0, w.y), mine)))));
    return vec4(texture(picture, vec2(uv.x, 1.0 - uv.y)).rgb, inside * seen);
  }
  float here = point.w > 0.5 ? 1.0 / c.w : 0.0;
  vec2 l = vec2(nearness(depth, uv - vec2(px.x, 0.0)), nearness(depth, uv - vec2(0.0, px.y)));
  vec2 r = vec2(nearness(depth, uv + vec2(px.x, 0.0)), nearness(depth, uv + vec2(0.0, px.y)));
  vec2 kink = step(vec2(0.03 * here + 0.0012), abs(l + r - 2.0 * here));
  uv += kink * sign(abs(l - here) - abs(r - here)) * px;
  return vec4(texture(picture, vec2(uv.x, 1.0 - uv.y)).rgb, inside * seen);
}

vec3 both(vec4 point) {
  vec4 a = look(pictureA, depthA, hiddenA, fromA, point);
  vec4 b = look(pictureB, depthB, hiddenB, fromB, point);
  float wa = (1.0 - between + 0.012) * (a.a + 0.0015);
  float wb = (between + 0.012) * (b.a + 0.0015);
  vec4 sum = vec4(a.rgb, 1.0) * wa + vec4(b.rgb, 1.0) * wb;
  if (sum.a < 0.35) { // hidden from both: someone further along the walk has seen it
    vec4 c = look(pictureC, depthC, hiddenC, fromC, point);
    vec4 d = look(pictureD, depthD, hiddenD, fromD, point);
    float need = 0.35 - sum.a;
    sum += vec4(c.rgb, 1.0) * c.a * need + vec4(d.rgb, 1.0) * d.a * (1.0 - c.a) * need;
  }
  // seen by nobody: plain shadow, rather than whatever was in front of it
  float known = point.w > 0.5 ? smoothstep(0.002, 0.03, sum.a) : 1.0;
  return mix(shadow, sum.rgb / sum.a, known);
}`;

/* The shapes in the view. Alpha says what is water: 0 for anything seen in it, 1 for the rest. */
export const PAINT = `${HEAD}
in vec3 world;
uniform float flip;
${LOOK}
out vec4 colour;
void main() {
  if (world.z * flip < -0.002) discard;
  colour = vec4(both(vec4(world, 1.0)), flip > 0.0 ? 1.0 : 0.0);
}`;

/* Everything beyond the shapes: sky above the horizon, and the sea below it. */
export const FULL = `${HEAD}
out vec2 at;
void main() {
  at = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0;
  gl_Position = vec4(at, 0.0, 1.0);
}`;
export const SKY = `${HEAD}
in vec2 at;
uniform mat3 rays;
${LOOK}
out vec4 colour;
void main() {
  vec3 d = rays * vec3(at, 1.0);
  colour = vec4(both(vec4(normalize(d), 0.0)), d.z > 0.0 ? 1.0 : 0.0);
}`;

/* A project's own page on its screen, sharp at any distance. */
export const SCREEN = `${HEAD}
in vec3 at;
in vec2 on;
uniform mat4 seen;
out vec2 uv;
void main() {
  uv = on;
  gl_Position = seen * vec4(at, 1.0);
}`;
export const PAGE = `${HEAD}
in vec2 uv;
uniform sampler2D page;
uniform float lit;
uniform vec2 part; // where on the page we are, and how much of it the screen shows
out vec4 colour;
void main() {
  colour = vec4(texture(page, vec2(uv.x, part.x + uv.y * part.y)).rgb * 0.97, lit);
}`;

/* Last touches: the water moves, and the picture gets its grain, its soft corners and the light of the doors. */
export const FINISH = `${HEAD}
in vec2 at;
uniform sampler2D scene, before, waves;
uniform mat3 rays;
uniform vec3 eye;
uniform vec3 light;
uniform float time, ripple, glow, keep, shade;
uniform vec4 drops[8];
out vec4 colour;
void main() {
  vec2 uv = at * 0.5 + 0.5;
  vec4 c = texture(scene, uv);
  vec3 d = rays * vec3(at, 1.0);
  if (c.a < 0.5 && d.z < -0.0005) {
    float far = eye.z / -d.z;
    vec2 p = eye.xy + d.xy * far;
    vec2 n = texture(waves, p * 0.085 + time * vec2(0.011, 0.017)).xy + texture(waves, p * 0.23 - time * vec2(0.019, 0.010)).xy - 1.0;
    float reach = length(d.xy) * far;
    // rings where the water was touched
    float crest = 0.0;
    for (int i = 0; i < 8; i++) {
      float age = time - drops[i].z;
      if (drops[i].w <= 0.0 || age < 0.0 || age > 7.0) continue;
      vec2 v = p - drops[i].xy;
      float r = length(v);
      float w = sin((r - age * 0.85) * 11.0) * exp(-abs(r - age * 0.85) * 2.6) * exp(-age * 0.75) * drops[i].w / (1.0 + r * 0.25);
      vec2 way = v / max(r, 0.05);
      n += vec2(dot(way, normalize(rays[0].xy)), dot(way, normalize(rays[2].xy))) * w * 1.5;
      crest += w;
    }
    vec4 moved = texture(scene, uv + n * vec2(0.45, 1.0) * ripple / (1.0 + reach * 0.09) * smoothstep(0.0, 0.03, -d.z / length(d)));
    c.rgb = mix(moved.rgb, c.rgb, smoothstep(0.0, 0.6, moved.a));
    c.rgb += crest * (c.rgb * 0.55 + 0.045);
  }
  vec3 rgb = mix(c.rgb, texture(before, uv).rgb, keep);
  vec2 q = at * at;
  rgb *= 1.0 - shade * clamp(q.x * 0.8 + q.y * 0.7 - 0.35, 0.0, 1.0);
  rgb = mix(rgb, light, glow);
  float grain = fract(sin(dot(gl_FragCoord.xy + fract(time) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  colour = vec4(rgb + grain * 0.022, 1.0);
}`;

export const COPY = `${HEAD}
in vec2 at;
uniform sampler2D scene;
out vec4 colour;
void main() {
  colour = texture(scene, at * 0.5 + 0.5);
}`;

/* ---- What stands and floats on the water (water.js) ---- */

/* A greeting: solid letters, lit from inside. */
export const WORD = `${HEAD}
in vec3 at;
uniform mat4 seen;
uniform vec3 origin, pose; // pose: cosine and sine of its turn, and its height in metres
uniform float unit, flip;
out vec3 world;
out float high;
void main() {
  vec3 p = at / unit * pose.z;
  high = at.z / unit;
  world = origin + vec3(p.x * pose.x - p.y * pose.y, p.x * pose.y + p.y * pose.x, p.z);
  world.z *= flip;
  gl_Position = seen * vec4(world, 1.0);
}`;
export const LETTER = `${HEAD}
in vec3 world;
in float high;
uniform vec3 eye, pose;
uniform float flip, power;
out vec4 colour;
void main() {
  vec3 n = normalize(cross(dFdx(world), dFdy(world)));
  float front = abs(dot(n.xy, vec2(-pose.y, pose.x)));
  vec3 face = mix(vec3(1.0, 0.74, 0.42), vec3(1.0, 0.95, 0.86), smoothstep(0.0, 0.85, high));
  vec3 side = vec3(0.95, 0.40, 0.11) * (0.5 + 0.2 * high);
  vec3 lit = mix(side, face, smoothstep(0.75, 0.95, front));
  vec3 rgb = mix(vec3(0.045, 0.055, 0.085) * (0.6 + 0.7 * front), lit, power);
  float far = distance(eye, world);
  rgb = mix(vec3(0.10, 0.13, 0.21), rgb, exp(-far * 0.0085));
  if (flip < 0.0) rgb = mix(vec3(0.02, 0.03, 0.055), rgb, 0.5 * exp(world.z * 0.4));
  colour = vec4(rgb, flip > 0.0 ? 1.0 : 0.0);
}`;

/* An upright card: the glow round a word, a boat, or the light it sheds. */
export const CARD = `${HEAD}
uniform mat4 seen;
uniform vec3 centre, right;
uniform float up, flip;
out vec2 on;
out float z;
void main() {
  on = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 q = on * 2.0 - 1.0;
  vec3 p = centre + right * q.x + vec3(0.0, 0.0, up * q.y);
  z = p.z;
  p.z *= flip;
  gl_Position = seen * vec4(p, 1.0);
}`;
export const LIGHT = `${HEAD}
in vec2 on;
in float z;
uniform sampler2D atlas;
uniform vec4 cell, tint;
uniform vec2 other;
uniform float between, flip;
uniform int kind;
out vec4 colour;
void main() {
  if (z < 0.0) discard;
  vec2 q = vec2(on.x, 1.0 - on.y);
  float dim = flip > 0.0 ? 1.0 : 0.6;
  if (kind == 0) {
    colour = vec4(tint.rgb * texture(atlas, cell.xy + q * cell.zw).r * tint.a * dim, 1.0);
  } else if (kind == 1) {
    vec4 c = mix(texture(atlas, cell.xy + q * cell.zw), texture(atlas, other + q * cell.zw), between);
    if (c.a < 0.01) discard;
    float warm = clamp((c.r - c.b) * 1.6, 0.0, 1.0);
    vec3 rgb = c.rgb * tint.rgb * mix(1.0, tint.a * 1.3, warm);
    colour = vec4(rgb * (flip > 0.0 ? 1.0 : 0.7), c.a * (flip > 0.0 ? 1.0 : 0.85));
  } else {
    float r = length(on * 2.0 - 1.0);
    float g = exp(-r * r * 5.0) * smoothstep(1.0, 0.6, r);
    colour = vec4(tint.rgb * g * tint.a * dim, 1.0);
  }
}`;
