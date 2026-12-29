import { KIND, PAINT, VIADUCT } from "./world";

const head = `#version 300 es
precision highp float;
precision highp int;
`;

/** Shared by every pass that touches the air: palette, noise, sky, and the state of the grid. */
const air = `
uniform vec2 uRes;
uniform float uT, uH, uStars, uPower, uDrill, uWave, uFlicker;
uniform vec3 uC[12];
uniform vec3 uSun, uMoon;
const vec2 SUBSTATION = vec2(2., -8.);

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float grain(vec2 p){ uvec2 q = uvec2(p); uint h = q.x * 1597334677u ^ q.y * 3812015801u; h = (h ^ (h >> 16)) * 2246822519u; return float(h ^ (h >> 13)) / 4294967295.; }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }

vec3 skyRamp(float v){
  float x = (1. - v) * 4.;
  vec3 c = mix(uC[0], uC[1], smoothstep(0., 1., x));
  c = mix(c, uC[2], smoothstep(1., 2., x));
  c = mix(c, uC[3], smoothstep(2., 3., x));
  return mix(c, uC[4], smoothstep(3., 4., x));
}

/** p.x from the centre, p.y from the bottom, both in viewport heights. Alpha is how much it glows. */
vec4 sky(vec2 p){
  float px = 1. / uRes.y;
  float v = clamp((p.y - uH) / (1. - uH), 0., 1.);
  vec3 c = skyRamp(v);
  float glow = 0.;

  float ds = length(p - uSun.xy);
  if (uSun.z > .001) {
    // Heat around the sun, then the disc.
    c = mix(c, mix(uC[5], uC[4], .6), .5 * exp(-max(ds - uSun.z, 0.) / (uSun.z * .36)));
    float disc = 1. - smoothstep(-px, px * 1.5, ds - uSun.z);
    float up = clamp((p.y - uSun.y) / uSun.z * .5 + .5, 0., 1.);
    vec3 body = mix(mix(uC[5], uC[4], .5), uC[5], smoothstep(0., .6, up));
    c = mix(c, body, disc);
    glow = max(glow, disc * .16);
  }

  // Long stratus, thin enough for the sun to burn through.
  float band = fbm(vec2(p.x * 1.15 + uT * .006, v * 7.5 - p.x * .22));
  float cloud = smoothstep(.5, .82, band) * smoothstep(.0, .12, v) * (1. - smoothstep(.72, 1., v));
  c = mix(c, uC[10], cloud * .5);

  if (uStars > .01) {
    vec2 g = p * 34.; vec2 id = floor(g); float h = hash(id);
    if (h > .8) {
      vec2 at = vec2(hash(id + 7.), hash(id + 13.)) * .7 + .15;
      float s = .018 + .05 * pow(fract(h * 91.), 3.);
      float tw = .6 + .4 * sin(uT * (.7 + h * 1.6) + h * 60.);
      float st = (1. - smoothstep(s * .3, s, length(fract(g) - at))) * uStars * smoothstep(.1, .5, v) * tw * (1. - cloud);
      c = mix(c, uC[6], st);
      glow = max(glow, st * .5);
    }
  }

  float dm = length(p - uMoon.xy);
  if (dm < uMoon.z * 6.) {
    c += uC[6] * .11 * exp(-max(dm - uMoon.z, 0.) / (uMoon.z * .85));
    vec2 q = (p - uMoon.xy) / uMoon.z;
    float disc = 1. - smoothstep(-px, px * 1.5, dm - uMoon.z);
    float seas = smoothstep(.42, .66, fbm(q * 1.7 + 4.2)) * .16 + smoothstep(.5, .75, fbm(q * 5. + 9.)) * .05;
    float limb = .84 + .16 * sqrt(max(1. - dot(q, q), 0.));
    c = mix(c, uC[6] * (limb - seas), disc);
    glow = max(glow, disc * .3);
  }
  return vec4(c, glow);
}

/** How much supply reaches a place: the evening's level, or the drill's restoration spreading outward. */
float supply(vec2 w, float s){
  float r = distance(w, SUBSTATION);
  float on = smoothstep(0., 5., uWave - r - s * 9.);
  float edge = on * (1. - smoothstep(6., 26., uWave - r));
  on *= 1. - uFlicker * edge * step(.42, hash(vec2(floor(uT * 15.), floor(w.x / 5.) + floor(w.y / 5.) * 7.)));
  return mix(uPower, on * .96, uDrill);
}`;

export const backdropVert = `${head}
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

/** Sky above the horizon; below it, the lagoon with everything reflected in it. */
export const backdropFrag = `${head}${air}
uniform vec3 uCam;
uniform mat3 uRay;
uniform vec2 uLens;
uniform float uMirror, uShift;
uniform sampler2D uRefl;
out vec4 o;

float swell(vec2 w){
  return noise(w * vec2(.9, 2.1) + vec2(uT * .16, uT * .34)) * .55
       + noise(w * vec2(2.3, 5.4) - vec2(uT * .22, uT * .2)) * .3
       + noise(w * vec2(6., 13.) + vec2(uT * .5, -uT * .3)) * .15;
}

void main(){
  vec2 p = vec2((gl_FragCoord.x - uRes.x * .5) / uRes.y, gl_FragCoord.y / uRes.y);
  if (uMirror > .5) { o = sky(vec2(p.x, 2. * uH - p.y)); return; }
  if (p.y >= uH) { o = sky(p); o.rgb += (grain(gl_FragCoord.xy) - .5) * .009; return; }

  vec2 ndc = gl_FragCoord.xy / uRes * 2. - 1.;
  vec3 dir = uRay * vec3(ndc.x / uLens.x, (ndc.y + uShift) / uLens.y, -1.);
  float t = uCam.y / max(-dir.y, 1e-3);
  vec2 w = uCam.xz + dir.xz * t;
  float far = clamp(t / 90., 0., 1.);

  float e = .05 + t * .012;
  float h0 = swell(w);
  vec2 grad = vec2(swell(w + vec2(e, 0.)) - h0, swell(w + vec2(0., e)) - h0) / e;
  float depth = uH - p.y;
  float calm = 1. / (1. + t * .07);
  vec2 bend = vec2(grad.x * .018, grad.y * .05) * (.25 + 2.6 * depth) * (.35 + calm);

  // Light on moving water smears toward the viewer.
  vec4 r = vec4(0.);
  float reach = .012 + depth * .16;
  float j = grain(gl_FragCoord.xy + 37.) - .5;
  for (int i = 0; i < 7; i++) {
    float k = (float(i) + j) / 6. - .5;
    vec2 q = p + bend + vec2(0., k * reach);
    q.y = min(q.y, uH - .0015);
    r += texture(uRefl, vec2(q.x * uRes.y / uRes.x + .5, max(q.y, 0.001)));
  }
  r /= 7.;
  float fres = mix(.42, .9, pow(1. - clamp(depth / max(uH, .08) * .8, 0., 1.), 1.6));
  vec3 c = mix(uC[9], r.rgb * 1.06, fres);
  c += (h0 - .5) * .07 * mix(uC[4], uC[3], .5) * calm;
  // The horizon keeps a thin line of light.
  c = mix(c, uC[4], .28 * exp(-depth * 70.));
  o = vec4(c + (grain(gl_FragCoord.xy) - .5) * .009, r.a * fres * .85);
}`;

export const cityVert = `${head}
layout(location = 0) in vec3 aP;
layout(location = 1) in vec2 aUV;
layout(location = 2) in vec4 aN;
layout(location = 3) in vec4 aM;
uniform mat4 uVP;
uniform vec3 uCam;
uniform float uFlip;
uniform vec3 uShove;
out vec3 vW; out vec2 vUV; out vec3 vN; out float vD;
flat out vec4 vM; flat out float vTone;
void main(){
  vec3 p = aP + uShove;
  vW = p; vUV = aUV; vN = aN.xyz; vTone = aN.w; vM = aM; vD = distance(p, uCam);
  if (uFlip > .5) p.y = -p.y;
  gl_Position = uVP * vec4(p, 1.);
}`;

export const cityFrag = `${head}${air}
uniform vec3 uKey;
uniform vec3 uCam;
uniform float uFog, uMist, uTorch, uRoll, uLit;
uniform vec2 uPtr;
uniform float uBusX;
uniform sampler2D uBusTex;
in vec3 vW; in vec2 vUV; in vec3 vN; in float vD;
flat in vec4 vM; flat in float vTone;
out vec4 o;

// How much of [m, 1 - m] a pixel of width w covers, summed over repeats: windows that never shimmer.
float pulse(float x, float m, float w){
  float s = 1. - 2. * m;
  float a = x - w * .5, b = x + w * .5;
  return clamp(((floor(b) * s + clamp(fract(b) - m, 0., s)) - (floor(a) * s + clamp(fract(a) - m, 0., s))) / max(w, 1e-4), 0., 1.);
}
vec3 lamp(float h){
  vec3 c = mix(vec3(1., .74, .46), vec3(1., .9, .74), fract(h * 7.31));
  float k = fract(h * 57.3);
  return k < .16 ? vec3(.82, .93, 1.) : k < .2 ? vec3(1., .5, .36) : k < .24 ? vec3(.62, .95, .9) : c;
}

void main(){
  int kind = int(vM.y + .5);
  float seed = vM.x;
  vec2 frag = gl_FragCoord.xy / uRes.y;
  vec3 n = normalize(vN);
  float lightSide = clamp(.42 + .58 * dot(n, uKey), 0., 1.);
  vec3 base = mix(uC[7], uC[8], lightSide) * (1. + .16 * vTone);
  vec3 c = base;
  float a = 0.;
  float P = supply(vW.xz, hash(vec2(seed, 3.)));

  if (kind == ${KIND.windows} || kind == ${KIND.ribbon} || kind == ${KIND.glass} || kind == ${KIND.site}) {
    vec2 fw = fwidth(vUV);
    float mx = kind == ${KIND.ribbon} ? .0 : kind == ${KIND.glass} ? .05 : .2 + .07 * hash(vec2(seed, 1.));
    float my = kind == ${KIND.glass} ? .07 : kind == ${KIND.ribbon} ? .29 : .23;
    float win = pulse(vUV.x, mx, fw.x) * pulse(vUV.y, my, fw.y);
    vec2 id = floor(vUV);
    vec2 f = fract(vUV);
    float h = hash(id + seed * 1.7);
    float occ = kind == ${KIND.site} ? .05 : mix(.26, .74, hash(vec2(seed, 9.)));
    // Whole floors work late together now and then.
    float late = step(.86, hash(vec2(id.y, seed)));
    float share = clamp(occ * P + late * P * .35, 0., 1.);
    float blur = smoothstep(.5, 1.3, max(fw.x, fw.y));
    float on = mix(step(h, share), share, blur) * step(.012, P);
    float level = mix(.45 + .55 * hash(id.yx + seed), .7, blur);
    // A shallow room behind every pane: lit ceiling, darker floor, walls that turn as the camera passes.
    vec3 vd = normalize(vW - uCam);
    vec3 side = vec3(n.z, 0., -n.x);
    vec3 dir = vec3(dot(vd, side), vd.y, max(-dot(vd, n), .05));
    vec3 hit = vec3((step(0., dir.x) - f.x) / (abs(dir.x) < 1e-3 ? 1e-3 : dir.x), (step(0., dir.y) - f.y) / (abs(dir.y) < 1e-3 ? 1e-3 : dir.y), 1.5 / dir.z);
    float dist = min(hit.x, min(hit.y, hit.z));
    float back = f.y + dir.y * dist;
    float room = dist == hit.z ? mix(.62, 1., smoothstep(0., .9, back)) : dist == hit.y ? (dir.y > 0. ? 1.22 : .42) : .66;
    float along = f.x + dir.x * dist;
    // Something against the back wall: shelves, a desk, somebody.
    if (dist == hit.z) room *= 1. - .62 * step(back, .22 + .3 * hash(id + 11.)) * step(abs(along - .2 - .6 * hash(id + 5.)), .13 + .12 * hash(id + 8.));
    room *= mix(1., .5, step(.74, hash(id + seed + 4.)) * step(f.x, .5));
    room = mix(room, .82, blur);
    // Frames, once they are wide enough to see.
    float bars = kind == ${KIND.glass} ? 1. : 1. - .7 * (1. - smoothstep(.0, .03, abs(f.x - .5) - .012)) * (1. - smoothstep(.02, .06, fw.x));
    room *= bars;
    vec3 pane = mix(uC[11], skyRamp(.55 + .3 * n.y), .22 + .3 * float(kind == ${KIND.glass}) * lightSide);
    pane *= .92 + .16 * h;
    if (kind == ${KIND.site}) { pane = uC[7] * .7; }
    vec3 lit = min(lamp(mix(h, hash(vec2(seed, 5.)), blur)) * level * room * 1.08, 1.);
    base *= mix(.86, 1.06, smoothstep(0., 7., vW.y)) * (1. - .1 * (1. - pulse(vUV.y, .06, fw.y)));
    c = mix(base, mix(pane, lit, on), win);
    a = win * on * level * room;
    // Light spills onto the wall around it.
    c += lamp(seed / 255.) * .07 * share * (1. - win) * uLit;
  } else if (kind == ${KIND.plain}) {
    c *= n.y > .5 ? 1.04 : 1.;
  } else if (kind == ${KIND.land}) {
    c = uC[7] * .82;
    if (n.y > .5) c += vec3(.2, .13, .09) * P * uLit * smoothstep(.45, .8, noise(vW.xz * .7)) * .7;
  } else if (kind == ${KIND.steel}) {
    c = mix(uC[7], uC[8], .25 + .5 * lightSide) * (1. + .2 * vTone);
  } else if (kind == ${KIND.road}) {
    vec3 tar = mix(uC[7], uC[8], .18);
    float across = vW.z - ${VIADUCT.z.toFixed(1)};
    if (n.y > .5) {
      c = tar * (.92 + .12 * noise(vW.xz * vec2(9., 60.)));
      float dash = pulse(vW.x / .42, .24, fwidth(vW.x / .42)) * (1. - smoothstep(.009, .013, abs(across)));
      float line = 1. - smoothstep(.006, .01, abs(abs(across) - .47));
      c = mix(c, uC[6] * .8, max(dash, line * .7) * .75);
      float lx = (fract((vW.x + 39.) / ${VIADUCT.lampEvery.toFixed(1)} + .5) - .5) * ${VIADUCT.lampEvery.toFixed(1)};
      c += vec3(1., .7, .46) * .3 * exp(-(lx * lx) * 5. - (across + .3) * (across + .3) * 4.5) * smoothstep(.1, .5, P);
      // The bus lights its own way.
      float ahead = max(vW.x - uBusX - .3, 0.);
      float side = across - .24;
      c += vec3(1., .88, .68) * .85 * smoothstep(0., .12, ahead) * exp(-ahead * 2.1) * exp(-side * side / (.004 + .035 * ahead));
      // And keeps its shadow.
      float under = length(max(abs(vec2(vW.x - uBusX, side)) - vec2(.27, .07), 0.));
      c *= 1. - .6 * exp(-under * under * 420.);
    } else c = tar * .75;
  } else if (kind == ${KIND.bus}) {
    vec2 uv = vec2(vUV.x * .5, 1. - vUV.y);
    vec4 t = texture(uBusTex, uv);
    float g = texture(uBusTex, uv + vec2(.5, 0.)).r;
    float dusk = mix(.72, 1., smoothstep(.95, .2, vUV.y));
    c = mix(t.rgb * dusk, t.rgb, g);
    a = g * .42;
  } else if (kind == ${KIND.wheel}) {
    float r = length(vUV);
    float s = sin(uRoll), k = cos(uRoll);
    vec2 q = mat2(k, s, -s, k) * vUV;
    float w = fwidth(r);
    c = mix(vec3(.035, .055, .06), vec3(.07, .1, .11), smoothstep(.78, .8, r) * (1. - smoothstep(.9, .92, r)));
    float hub = 1. - smoothstep(.54 - w, .54 + w, r);
    float ang = atan(q.y, q.x);
    float spoke = smoothstep(.24, .3, abs(fract(ang / 6.2832 * 6.) - .5)) ;
    c = mix(c, mix(vec3(.3, .33, .33), vec3(.86, .86, .82), max(spoke, 1. - smoothstep(.2, .22, abs(r - .46) * 3.))), hub);
    c = mix(c, vec3(.95, .26, .11), 1. - smoothstep(.15 - w, .15 + w, r));
  } else if (kind == ${KIND.paint}) {
    int k = int(vM.z + .5);
    vec3 t = k == ${PAINT.yellow} ? vec3(1., .706, .122) : k == ${PAINT.ink} ? vec3(.04, .115, .135) : k == ${PAINT.coral} ? vec3(.95, .263, .106) : k == ${PAINT.mint} ? vec3(.65, .84, .82) : k == ${PAINT.paper} ? vec3(.95, .93, .89) : k == ${PAINT.glass} ? vec3(.62, .55, .48) : k == ${PAINT.lamp} ? vec3(1., .95, .84) : vec3(1., .2, .1);
    c = t * (n.y > .5 ? 1. : n.y < -.5 ? .4 : .7 + .22 * max(n.z, 0.) + .12 * n.x);
    if (k == ${PAINT.lamp} || k == ${PAINT.tail}) { c = t; a = .95; }
  } else if (kind == ${KIND.beam}) {
    float fade = pow(max(1. - vUV.x, 0.), 1.7) * smoothstep(0., .5, .5 - abs(vUV.y - .5));
    o = vec4(vec3(1., .9, .72) * fade * .34, fade * .08);
    return;
  }

  // The visitor's torch, while the power is out.
  if (uTorch > .001) {
    vec2 q = frag - uPtr;
    float spot = uTorch * exp(-dot(q, q) / .021);
    c += (base * 2.2 + vec3(.2, .23, .24)) * spot * (.35 + .65 * max(n.z, n.y * .7));
  }

  // Air: things fade toward the sky behind them, more so near the water.
  float v = clamp((frag.y - uH) / (1. - uH), 0., 1.);
  vec3 airC = mix(uC[4], skyRamp(v), .45);
  airC = mix(airC, vec3(.62, .42, .34), .2 * P * uLit * exp(-vW.y * 1.1));
  float F = 1. - exp(-pow(max(vD - 6., 0.) * uFog, 1.15));
  F = max(F, uMist * exp(-vW.y * .85) * smoothstep(8., 46., vD));
  c = mix(c, airC, clamp(F * (1. - .55 * a), 0., 1.));
  o = vec4(c, a * (1. - F * .6) * .8);
}`;

export const lightVert = `${head}${air}
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aV;
layout(location = 2) in vec2 aT;
layout(location = 3) in vec4 aC;
uniform mat4 uVP;
uniform vec3 uCam;
uniform float uFlip, uPx, uFog;
out vec4 vC; out float vCore;
void main(){
  vec3 p = aP + aV * fract(aT.x + uT * aT.y);
  float d = distance(p, uCam);
  int kind = int(aC.w + .5);
  float s = supply(p.xz, aT.x);
  float on = kind == 0 ? smoothstep(aT.x * .3, aT.x * .3 + .12, s)
    : kind == 1 ? (.2 + .8 * step(.5, fract(uT * .55 + aT.x))) * smoothstep(.05, .4, max(uStars, uDrill))
    : kind == 2 ? smoothstep(.1, .35, max(s, uDrill * .5)) * smoothstep(0., .04, fract(aT.x + uT * aT.y)) * .8
    : smoothstep(.05, .4, uStars);
  if (uFlip > .5) p.y = -p.y;
  gl_Position = uVP * vec4(p, 1.);
  float want = uPx * (kind == 1 ? .5 : kind == 2 ? .26 : .42) / max(gl_Position.w, .1);
  float size = clamp(want, 2.2, uRes.y * .16);
  float thin = clamp(want / size, 0., 1.);
  gl_PointSize = size;
  float fade = exp(-max(d - 8., 0.) * uFog * .75);
  vC = vec4(aC.rgb, on * fade * mix(.25, 1., thin));
  vCore = clamp(4. / size, .12, .6);
  if (on < .004) gl_Position = vec4(2., 2., 2., 1.);
}`;

export const lightFrag = `${head}
in vec4 vC; in float vCore;
out vec4 o;
void main(){
  float r = length(gl_PointCoord * 2. - 1.);
  if (r > 1.) discard;
  float core = 1. - smoothstep(vCore * .6, vCore, r);
  float halo = pow(1. - r, 3.) * .42;
  vec3 c = mix(vC.rgb, vec3(1.), core * .55) * (core + halo) * vC.a;
  o = vec4(c, (core * .8 + halo * .25) * vC.a);
}`;

/** First step keeps only what glows; the rest just halve the picture. */
export const downFrag = `${head}
uniform sampler2D uTex; uniform vec2 uStep; uniform float uFirst;
out vec4 o;
vec3 tap(vec2 q){ vec4 t = texture(uTex, q); return uFirst > .5 ? t.rgb * t.a : t.rgb; }
void main(){
  vec2 uv = gl_FragCoord.xy * uStep * 2.;
  vec3 c = tap(uv) * 4.;
  c += tap(uv + uStep * vec2(.5, .5)) + tap(uv + uStep * vec2(-.5, .5)) + tap(uv + uStep * vec2(.5, -.5)) + tap(uv - uStep * vec2(.5, .5));
  o = vec4(c / 8., 1.);
}`;

export const upFrag = `${head}
uniform sampler2D uTex; uniform vec2 uStep; uniform float uGain;
out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy * uStep;
  vec2 h = uStep;
  vec3 c = texture(uTex, uv + vec2(-h.x, 0.)).rgb + texture(uTex, uv + vec2(h.x, 0.)).rgb + texture(uTex, uv + vec2(0., h.y)).rgb + texture(uTex, uv - vec2(0., h.y)).rgb;
  c += 2. * (texture(uTex, uv + h * .5).rgb + texture(uTex, uv - h * .5).rgb + texture(uTex, uv + vec2(h.x, -h.y) * .5).rgb + texture(uTex, uv + vec2(-h.x, h.y) * .5).rgb);
  o = vec4(c / 12. * uGain, 1.);
}`;

export const finishFrag = `${head}
uniform sampler2D uTex, uBloom; uniform vec2 uRes; uniform float uT, uGlow, uDim;
out vec4 o;
float grain(vec2 p){ uvec2 q = uvec2(p); uint h = q.x * 1597334677u ^ q.y * 3812015801u; h = (h ^ (h >> 16)) * 2246822519u; return float(h ^ (h >> 13)) / 4294967295.; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec3 c = texture(uTex, uv).rgb;
  vec3 b = texture(uBloom, uv).rgb * uGlow;
  c = 1. - (1. - c) * (1. - clamp(b, 0., 1.));
  vec2 q = uv - .5;
  c *= 1. - .22 * smoothstep(.35, .95, length(q * vec2(1.05, 1.15)) * 1.3) * uDim;
  float g = grain(gl_FragCoord.xy + floor(uT * 12.) * vec2(61., 17.)) - .5;
  c += g * mix(.034, .02, dot(c, vec3(.3, .5, .2)));
  o = vec4(c, 1.);
}`;
