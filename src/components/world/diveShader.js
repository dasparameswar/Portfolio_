/*
 * The dive.
 *
 * Each photo is treated as a relief seen from a resting camera: a pixel with
 * depth d sits on that camera's own ray, lifted d * ZS off the wall. From the
 * resting camera the relief is exactly the photo; from anywhere else it is the
 * photo seen with true parallax. Leaving an act is that camera physically
 * travelling to a screen (or window) in the photo and through it, into the
 * next act, which is already showing on the other side.
 *
 * Depth maps are near = white. All UVs are y-up.
 */

export const Z0 = 1.5; // resting camera height above the wall, in image heights
export const ZS = 0.26; // how far the nearest things stand off the wall

export const PASS_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/* Separable gaussian, run once per depth map to lift it from 8-bit steps to a smooth float field. */
export const BLUR_FRAG = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2 uStep;
  varying vec2 vUv;
  void main() {
    float s = texture2D(uTex, vUv).r * 0.227;
    s += (texture2D(uTex, vUv + uStep * 1.385).r + texture2D(uTex, vUv - uStep * 1.385).r) * 0.316;
    s += (texture2D(uTex, vUv + uStep * 3.231).r + texture2D(uTex, vUv - uStep * 3.231).r) * 0.070;
    gl_FragColor = vec4(s, s, s, 1.0);
  }
`;

export const DIVE_VERT = /* glsl */ `
  uniform vec2 uView;   // half the view in scene units, so the 16:9 photo covers it
  varying vec2 vS;
  varying vec2 vScr;
  void main() {
    vS = position.xy * uView;
    vScr = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const diveFragment = (steps) => /* glsl */ `
  uniform sampler2D uSrc;
  uniform sampler2D uSrcDepth;
  uniform sampler2D uDst;
  uniform sampler2D uDstDepth;
  uniform sampler2D uMask;     // black where something real (a finger) is in front of the screen
  uniform sampler2D uShotA;    // Act IV: the product on the monitor, and the one it is changing to
  uniform sampler2D uShotB;
  uniform vec4 uCropA;
  uniform vec4 uCropB;
  uniform float uShotMix;
  uniform float uUseShot;
  uniform vec2 uQa, uQb, uQc, uQd;   // the way through: bottom-left, bottom-right, top-right, top-left
  uniform vec2 uHalf;          // its half size, in scene units
  uniform vec2 uGrid;          // display pixels across and down
  uniform vec2 uCam;           // resting camera sway (cursor)
  uniform vec2 uTexel;
  uniform float uAspect;
  uniform float uTime;
  uniform float uE;            // how far through the dive, 0..1, already eased
  uniform float uWake;         // 0..1: the screen coming alive once you have arrived
  uniform float uType;         // 0 window, 1 screen, 2 nothing to go through
  uniform float uZs;           // height of the way through
  uniform float uRoll;         // its tilt in the photo
  uniform float uZoomEnd;      // magnification at which it fills the view
  uniform float uCover;
  uniform float uSrcH;
  uniform float uDstH;
  uniform float uPush;         // a slow push in while resting (opening shot, last act)
  uniform float uXray;
  uniform vec3 uTint;
  uniform float uBright;
  uniform float uClear;        // 1 in the clear stretch between acts, where nothing sits on the picture
  varying vec2 vS;
  varying vec2 vScr;

  const float Z0 = ${Z0.toFixed(3)};
  const float ZS = ${ZS.toFixed(3)};

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float cross2(vec2 a, vec2 b) { return a.x * b.y - a.y * b.x; }
  vec2 invBilinear(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d) {
    vec2 e = b - a, f = d - a, g = a - b + c - d, h = p - a;
    float k2 = cross2(g, f), k1 = cross2(e, f) + cross2(h, g), k0 = cross2(h, e);
    if (abs(k2) < 0.00001) return vec2((h.x * k1 + f.x * k0) / (e.x * k1 - g.x * k0), -k0 / k1);
    float w = k1 * k1 - 4.0 * k0 * k2;
    if (w < 0.0) return vec2(-1.0);
    w = sqrt(w);
    float v = (-k1 - w) * 0.5 / k2;
    float u = (h.x - f.x * v) / (e.x + g.x * v);
    if (u < 0.0 || u > 1.0 || v < 0.0 || v > 1.0) {
      v = (-k1 + w) * 0.5 / k2;
      u = (h.x - f.x * v) / (e.x + g.x * v);
    }
    return vec2(u, v);
  }

  /* Where a point at height z along the view ray falls on the photo. */
  vec2 photoUv(vec2 s, vec3 C, float z) {
    vec2 c0 = vec2(uAspect * 0.5, 0.5);
    vec2 xy = C.xy + s * (C.z - z) / Z0;
    return (c0 + (xy - c0) * Z0 / (Z0 - z)) / vec2(uAspect, 1.0);
  }

  /* First surface the view ray meets in the relief. */
  vec2 march(sampler2D dep, vec2 s, vec3 C, out float zHit) {
    float zTop = min(C.z - 0.004, ZS);
    float jit = hash(gl_FragCoord.xy + 3.7);
    float pz = zTop;
    float pg = 1.0;
    for (int i = 0; i < ${steps}; i++) {
      float z = zTop * (1.0 - (float(i) + jit) / ${steps}.0);
      vec2 uv = photoUv(s, C, z);
      float gap = z - textureLod(dep, uv, 0.0).r * ZS;
      if (gap <= 0.0) {
        zHit = mix(pz, z, clamp(pg / (pg - gap), 0.0, 1.0));
        return photoUv(s, C, zHit);
      }
      pz = z;
      pg = gap;
    }
    zHit = 0.0;
    return photoUv(s, C, 0.0);
  }

  /* A lens blur: r is the blur radius in image heights. */
  vec3 soft(sampler2D map, vec2 uv, float r, float texH) {
    float px = r * texH;
    float lod = log2(max(px * 0.6, 1.0));
    vec3 acc = textureLod(map, uv, lod).rgb;
    if (px < 0.75) return acc;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 2.39996 + 0.7;
      float rad = sqrt((float(i) + 0.5) / 8.0) * r;
      acc += textureLod(map, uv + vec2(cos(a) / uAspect, sin(a)) * rad, lod).rgb;
    }
    return acc / 9.0;
  }

  vec3 normalAt(vec2 uv) {
    vec2 t = uTexel * 1.5;
    float dx = textureLod(uSrcDepth, uv + vec2(t.x, 0.0), 0.0).r - textureLod(uSrcDepth, uv - vec2(t.x, 0.0), 0.0).r;
    float dy = textureLod(uSrcDepth, uv + vec2(0.0, t.y), 0.0).r - textureLod(uSrcDepth, uv - vec2(0.0, t.y), 0.0).r;
    return normalize(vec3(-ZS * dx / (2.0 * t.x * uAspect) * 2.4, -ZS * dy / (2.0 * t.y) * 2.4, 1.0));
  }

  float bell(float x, float c, float w) {
    float d = (x - c) / w;
    return exp(-d * d);
  }

  /* Depth X-ray: silhouette edges, contour rings, a drafting grid and a sweeping scan line. */
  vec3 xray(sampler2D map, sampler2D dep, vec2 uv, vec3 col) {
    vec2 px = uTexel;
    float d = textureLod(dep, uv, 0.0).r;
    float dN = textureLod(dep, uv + vec2(0.0, px.y), 0.0).r;
    float dS = textureLod(dep, uv - vec2(0.0, px.y), 0.0).r;
    float dE = textureLod(dep, uv + vec2(px.x, 0.0), 0.0).r;
    float dW = textureLod(dep, uv - vec2(px.x, 0.0), 0.0).r;
    float depthEdge = clamp((abs(dN - dS) + abs(dE - dW)) * 18.0, 0.0, 1.0);

    vec3 cE = textureLod(map, uv + vec2(px.x * 1.4, 0.0), 0.0).rgb;
    vec3 cN = textureLod(map, uv + vec2(0.0, px.y * 1.4), 0.0).rgb;
    float colEdge = smoothstep(0.05, 0.22, length(col - cE) + length(col - cN));

    float rings = pow(1.0 - smoothstep(0.0, 0.1, abs(fract(d * 26.0) - 0.5)), 2.2);
    float majorX = 1.0 - smoothstep(0.0, 0.03, abs(fract(uv.x * 24.0) - 0.5));
    float majorY = 1.0 - smoothstep(0.0, 0.03, abs(fract(uv.y * 13.5) - 0.5));
    float minorX = 1.0 - smoothstep(0.0, 0.055, abs(fract(uv.x * 96.0) - 0.5));
    float minorY = 1.0 - smoothstep(0.0, 0.055, abs(fract(uv.y * 54.0) - 0.5));
    float grid = max(majorX, majorY) * 0.24 + max(minorX, minorY) * 0.06;

    float scanDist = abs(d - fract(uTime * 0.22));
    float laser = exp(-scanDist * 48.0) * 1.3 + exp(-scanDist * 14.0) * 0.2;

    vec3 deepNavy = vec3(0.016, 0.028, 0.058);
    vec3 cyanHolo = vec3(0.42, 0.88, 1.0);
    vec3 wireColor = mix(cyanHolo, uTint, 0.35 + 0.35 * sin(d * 6.283));
    vec3 topo = mix(deepNavy, wireColor * 0.22, d * 0.65);
    topo += cyanHolo * depthEdge * 0.95;
    topo += mix(uTint, vec3(0.92, 0.97, 1.0), 0.45) * colEdge * 0.56;
    topo += uTint * rings * 0.52;
    topo += vec3(0.32, 0.70, 0.98) * grid;
    topo += mix(cyanHolo, uTint, 0.45) * laser;
    return mix(col, topo, uXray);
  }

  void main() {
    vec2 s = vS;
    vec2 c0 = vec2(uAspect * 0.5, 0.5);
    float e = uE;

    // ---- the camera ----
    vec3 rest = vec3(c0 + uCam, Z0);
    vec2 qc = (uQa + uQb + uQc + uQd) * 0.25 * vec2(uAspect, 1.0);
    vec2 target = c0 + (qc - c0) * (Z0 - uZs) / Z0;
    float dist = (Z0 - uZs) * exp(-e * log(uZoomEnd)) * (1.0 - uPush * 0.12);
    vec3 C = vec3(mix(rest.xy, target, smoothstep(0.0, 0.7, e)), uZs + dist);
    float th = uRoll * smoothstep(0.05, 0.8, e);
    vec2 sr = mat2(cos(th), sin(th), -sin(th), cos(th)) * s;

    // ---- the room we are in ----
    float zh;
    vec2 uv = march(uSrcDepth, sr, C, zh);
    float mag = (Z0 - zh) / max(C.z - zh, 0.02);
    // focus racks onto the way through; everything off that plane melts
    float coc = 0.011 * smoothstep(0.03, 0.45, e) * abs(zh - uZs) / max(C.z - zh, 0.03);
    coc = min(coc, 0.06);
    vec3 col = soft(uSrc, uv, coc / mag, uSrcH);
    if (uXray > 0.005) col = xray(uSrc, uSrcDepth, uv, col);
    vec2 border = min(uv, 1.0 - uv);
    col *= smoothstep(-0.03, 0.0, min(border.x, border.y));

    // ---- what is on the other side ----
    vec2 st = invBilinear(uv, uQa, uQb, uQc, uQd);
    vec2 cells = st * uGrid;
    float cell = max(fwidth(cells.x), fwidth(cells.y));
    float gridOn = step(0.5, uType) * step(uType, 1.5) * smoothstep(0.34, 0.1, cell) * smoothstep(0.3, 0.55, e) * (1.0 - smoothstep(0.8, 0.94, e));
    vec2 stq = (floor(cells) + 0.5) / uGrid;
    float k = mix(uCover, 1.0, smoothstep(0.3, 0.9, e));
    vec2 sdSmooth = mix((st - 0.5) * 2.0 * uHalf * uZoomEnd / k, s, smoothstep(0.7, 1.0, e));
    float lod = log2(max(fwidth(sdSmooth.y) * uDstH, 1.0));
    float shotLod = log2(max(fwidth(st.y) * 1100.0, 1.0));
    vec2 sd = mix((mix(st, stq, gridOn) - 0.5) * 2.0 * uHalf * uZoomEnd / k, s, smoothstep(0.7, 1.0, e));

    if (uType < 1.5) {
      // a lit screen's light falls on the real things around it
      if (uType > 0.5 && uWake > 0.001) {
        vec3 avg = textureLod(uDst, vec2(0.5), 9.0).rgb;
        avg = avg / max(max(avg.r, max(avg.g, avg.b)), 0.2);
        vec3 P = vec3(uv * vec2(uAspect, 1.0), zh);
        vec3 toL = vec3(qc, uZs + 0.1) - P;
        float dl = length(toL);
        float nl = max(dot(normalAt(uv), toL / dl), 0.0);
        col += col * avg * nl / (1.0 + dl * dl * 16.0) * 2.0 * uWake * (1.0 - e);
      }

      if (st.x > 0.0 && st.x < 1.0 && st.y > 0.0 && st.y < 1.0) {
        float a;
        if (uType < 0.5) {
          // window: the far world shows through the bright panes, the bars stay in front
          float lum = dot(textureLod(uSrc, uv, 0.0).rgb, vec3(0.299, 0.587, 0.114));
          a = smoothstep(0.42, 0.72, lum) * uWake;
          a = mix(a, 1.0, smoothstep(0.66, 0.9, e));
        } else {
          vec2 ed = min(st, 1.0 - st);
          a = smoothstep(0.0, 0.01, min(ed.x, ed.y)) * textureLod(uMask, uv, 0.0).r * uWake;
          a = mix(a, 1.0, smoothstep(0.82, 0.96, e));
        }

        if (a > 0.001) {
          float zd;
          vec2 duv = march(uDstDepth, sd, rest, zd);
          vec3 world = textureLod(uDst, duv, lod).rgb;
          if (uXray > 0.005) world = xray(uDst, uDstDepth, duv, world);
          if (uType < 0.5) {
            world *= mix(1.25, 1.0, smoothstep(0.3, 0.9, e));
          } else {
            if (uUseShot > 0.5) {
              // Act IV: the monitor shows the selected product until the dive begins
              vec3 shot = mix(
                textureLod(uShotA, uCropA.xy + st * uCropA.zw, shotLod).rgb,
                textureLod(uShotB, uCropB.xy + st * uCropB.zw, shotLod).rgb,
                uShotMix
              );
              world = mix(shot * 0.66 + 0.012, world, smoothstep(0.02, 0.3, e));
            }
            // up close the picture breaks into its red, green and blue dots
            vec2 f = fract(cells);
            vec3 dots = vec3(
              smoothstep(0.02, 0.1, f.x) * smoothstep(0.32, 0.24, f.x),
              smoothstep(0.35, 0.43, f.x) * smoothstep(0.65, 0.57, f.x),
              smoothstep(0.68, 0.76, f.x) * smoothstep(0.98, 0.9, f.x)
            ) * smoothstep(0.0, 0.1, f.y) * smoothstep(1.0, 0.88, f.y);
            world = mix(world, world * dots * 3.3, gridOn * 0.9);
            world *= mix(0.86, 1.0, smoothstep(0.15, 0.8, e));
            world *= 1.0 + 0.55 * bell(e, 0.87, 0.07); // the flare as you break the surface
          }
          col = mix(col, world, a);
        }
      }
    }

    // ---- the lens, and room for the page's words ----
    float rush = e * (1.0 - e) * 4.0;
    float vx = smoothstep(0.0, 0.14, vScr.x) * smoothstep(1.0, 0.86, vScr.x);
    float vy = smoothstep(0.0, 0.16, vScr.y) * smoothstep(1.0, 0.84, vScr.y);
    // resting, the picture is eased down a touch at the edges for the words; mid-dive it is shown in full
    float veil = uBright * (0.74 + 0.26 * vx * vy) * mix(0.86, 1.0, smoothstep(0.0, 0.38, vScr.y));
    vec2 vg = vScr - 0.5;
    col *= mix(veil, 1.0 - dot(vg, vg) * (0.3 + 0.4 * rush), uClear);
    col += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.014;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
