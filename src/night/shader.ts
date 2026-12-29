export const vert = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

// Drawn like a screen print: flat bands of ink, hard-edged discs, a little paper grain.
export const frag = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uT, uH, uZoom, uPan, uStars, uPower, uFlicker, uTorch, uLod, uFull;
uniform vec3 uC[12];
uniform vec3 uSun, uMoon;
uniform vec2 uPtr;
uniform sampler2D uNear, uFar;
out vec4 o;

const float ASPECT = ${(4096 / 768).toFixed(4)};
float px;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float disc(float d){ return 1. - smoothstep(-px, px, d); }
float capsule(vec2 p, float w, float h){ return length(vec2(max(abs(p.x) - w, 0.), p.y)) - h; }

vec3 sky(float v){
  float x = (1. - v) * 4.;
  vec3 c = mix(uC[0], uC[1], clamp(x, 0., 1.));
  c = mix(c, uC[2], clamp(x - 1., 0., 1.));
  c = mix(c, uC[3], clamp(x - 2., 0., 1.));
  return mix(c, uC[4], clamp(x - 3., 0., 1.));
}

void city(inout vec3 c, sampler2D tex, vec2 p, float size, float par, vec3 paint, float bias, float torch){
  vec2 uv = vec2((p.x + uPan * par) / (size * ASPECT) + .5, (p.y - uH) / size);
  if (uv.y <= 0. || uv.y >= 1.) return;
  vec4 t = textureLod(tex, uv, max(uLod + bias, 0.));
  float wallMask = smoothstep(.0, .55, t.r);
  vec3 body = paint * mix(.86, 1.08, smoothstep(.78, 1., t.r));
  body += torch * vec3(.16, .15, .1);
  c = mix(c, body, wallMask);

  float inWall = smoothstep(.35, .6, t.r);
  float win = t.g * inWall;
  float asp = uRes.x / uRes.y;
  float power = uPower * 1.22 - .22 * abs(p.x) / (asp * .5) + torch * .0;
  power *= 1. - uFlicker * step(.45, hash(vec2(floor(uT * 17.), floor(p.x * 5.))));
  float on = smoothstep(t.b - .03, t.b + .03, power) * step(.004, power);
  float pick = fract(t.b * 57.3);
  vec3 lit = mix(vec3(1., .71, .16), vec3(1., .88, .56), fract(t.b * 13.7));
  lit = pick < .1 ? vec3(.80, .95, .86) : pick < .17 ? vec3(1., .44, .16) : lit;
  vec3 pane = mix(uC[11] + torch * vec3(.42, .38, .24), lit, on);
  c = mix(c, pane, win);

  // Lamps and beacons live outside the walls.
  float lamp = t.g * (1. - inWall);
  float kind = t.b / max(t.g, .01);
  float blink = .25 + .75 * step(.5, fract(uT * .5 + uv.x * 9.));
  vec3 lampC = kind > .75 ? vec3(.98, .23, .08) * blink : vec3(1., .82, .42);
  float lampOn = kind > .75 ? smoothstep(.2, .5, uStars) : smoothstep(.12, .3, power);
  c = mix(c, lampC, lamp * lampOn);
}

vec3 scene(vec2 p, float mirrored){
  float v = clamp((p.y - uH) / (1. - uH), 0., 1.);
  float e = v * 10. + sin(p.x * 1.7 + uT * .03) * .16 + sin(p.x * 4.3 - 1.) * .06;
  float stepV = (floor(e) + smoothstep(0., .06, fract(e))) / 10.;
  vec3 c = sky(clamp(mix(v, stepV, .85), 0., 1.));

  if (uStars > .01 && mirrored < .5) {
    vec2 g = p * 24.; vec2 id = floor(g); float h = hash(id);
    if (h > .86) {
      vec2 at = vec2(hash(id + 7.), hash(id + 13.)) * .7 + .15;
      float s = .025 + .05 * fract(h * 91.);
      float tw = .65 + .35 * sin(uT * (.6 + h) + h * 60.);
      c = mix(c, uC[6], (1. - smoothstep(s * .5, s, length(fract(g) - at))) * uStars * smoothstep(.12, .45, v) * tw);
    }
  }

  float ds = length(p - uSun.xy);
  c = mix(c, uC[5], .13 * disc(ds - uSun.z * 1.72) + .16 * disc(ds - uSun.z * 1.34));
  c = mix(c, uC[5], disc(ds - uSun.z));

  float dm = length(p - uMoon.xy);
  c = mix(c, uC[6], .035 * disc(dm - uMoon.z * 3.2) + .05 * disc(dm - uMoon.z * 2.1));
  c = mix(c, uC[6], disc(dm - uMoon.z) * (1. - disc(length(p - uMoon.xy - uMoon.z * vec2(-.46, .2) * (1. + uFull * 3.4)) - uMoon.z * .88)));

  // Grey seas on the full moon.
  if (uFull > .3 && dm < uMoon.z) {
    vec2 q = (p - uMoon.xy) / uMoon.z;
    float s = min(min(length(q - vec2(-.62, .3)) - .2, length(q - vec2(-.72, -.2)) - .12), min(length(q - vec2(.66, .42)) - .15, length(q - vec2(.74, -.1)) - .17));
    c = mix(c, uC[6] * vec3(.94, .93, .89), (1. - smoothstep(-.01, .01, s)) * smoothstep(.3, 1., uFull));
  }

  for (int i = 0; i < 4; i++) {
    float f = float(i);
    float len = 1.25 + f * .3;
    float x = (p.x + uT * .0035 * (1. + f * .5) + f * 3.71) / len;
    float r = hash(vec2(floor(x), f + 3.));
    if (r < .42) continue;
    vec2 q = vec2((fract(x) - .5) * len, p.y - mix(uH + .24, .95, (f + r * .5) / 4.));
    float h = .008 + .007 * f;
    float w = .09 + .17 * r;
    float d = min(capsule(q, w, h), capsule(q - vec2(w * (r - .5) * 1.4, h * 1.9), w * .56, h));
    c = mix(c, uC[10], disc(d) * .8);
  }

  float torch = 0.;
  if (uTorch > .001 && mirrored < .5) {
    vec2 q = p - uPtr;
    torch = uTorch * exp(-dot(q, q) / .022);
  }
  city(c, uFar, p, .36 * uZoom, .45, uC[8], .25, torch * .6);
  c = mix(c, uC[4], .3 * (1. - smoothstep(0., .13 * uZoom, p.y - uH)));
  city(c, uNear, p, .42 * uZoom, 1., uC[7], 0., torch);
  return c;
}

void main(){
  px = 1. / uRes.y;
  vec2 p = vec2((gl_FragCoord.x - uRes.x * .5) / uRes.y, gl_FragCoord.y / uRes.y);
  vec3 c;
  if (p.y >= uH) c = scene(p, 0.);
  else {
    float d = (uH - p.y) / uH;
    float z = 7. / (d + .11);
    float row = floor(z);
    float sway = sin(uT * .9 + row * 2.4 + p.x * 5.) * .6 + sin(uT * .5 - row * 1.3 + p.x * 13.) * .4;
    vec2 q = vec2(p.x + sway * (.004 + .035 * d), uH + (uH - p.y) * 1.25);
    c = scene(q, 1.);
    float strip = smoothstep(.0, .1, fract(z)) * step(fract(z), .42);
    c = mix(c, uC[9], min(.34 + .42 * d + .3 * strip, .94));
    float g = hash(vec2(row, floor(p.x * mix(26., 7., d) + row * .37 + uT * .12)));
    c = mix(c, uC[4], step(.94, g) * strip * .5);
  }
  c += (hash(gl_FragCoord.xy * .731) - .5) * .032;
  o = vec4(c, 1.);
}`;
