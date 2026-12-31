// pour.js: draws a glass and pours real-looking liquid into it.
//
//   const cup = createCup(canvas, { drink, choices })               the customise screen
//   cup.change(newChoices)                                          pours whatever changed
//
//   const cup = createCup(canvas, { drink, choices, label, empty: true })   the making screen
//   await cup.add('Chocolate')     brings in the right tool, pours, then carries on
//   await cup.add('Art')           pours the design in choices.art on top
//   await cup.finish('#3a1a0f')    the lid drops on and the sticker is pressed on
//   await cup.wait(1)              waits one second
//   cup.pause() and cup.play()     freeze everything, then carry on from the same place
//
//   cup.stop()                     call this when the screen closes
//
//   const picture = await takePicture({ drink, choices, label })    a photo of the finished drink
//   add open: true to leave the lid off, so the art and toppings show
//
// How it works: two small fluid simulations run on the graphics chip. One is the glass seen
// from the front, one is the surface seen from above. Their colours are then painted onto
// a picture of a real glass, so the light always looks right.

import glassPicture from './glass.webp'
import lightPicture from './light.webp'
import icePicture from './ice.webp'
import lidPicture from './lid.webp'
import toppingPicture from './toppings.webp'
import whichPicture from './which.png'
import { linesOf } from './art'

// every picture in the tools folder, by name: { './tools/milk.webp': '/the/address.webp' }
const toolPictures = import.meta.glob('./tools/*.webp', { eager: true, import: 'default' })

const stickerPictures = import.meta.glob('./stickers/*.webp', { eager: true, import: 'default' })

// absorb: how much red, green and blue it swallows. scatter: how cloudy it is.
const liquids = {
  Espresso: { absorb: [36, 156, 560], scatter: 1.8, weight: 0, stream: 0.026, rise: 0.36, time: 2.6, crema: 1 },
  'Cold brew': { absorb: [24, 98, 330], scatter: 1.9, weight: 0, stream: 0.04, rise: 1.3, time: 3.4, crema: 0 },
  Matcha: { absorb: [33, 16, 186], scatter: 13, weight: 0, stream: 0.04, rise: 0.4, time: 2.6, crema: 0.5 },
  Whole: { absorb: [0.05, 0.25, 1.4], scatter: 42, weight: 1, stream: 0.046, time: 3.8 },
  Oat: { absorb: [0.4, 1.5, 6], scatter: 40, weight: 1, stream: 0.046, time: 3.8 },
  Almond: { absorb: [0.2, 0.9, 3.4], scatter: 38, weight: 1, stream: 0.046, time: 3.8 },
  Skimmed: { absorb: [0.05, 0.22, 1.1], scatter: 27, weight: 0.9, stream: 0.046, time: 3.8 },
  Soy: { absorb: [0.4, 1.7, 8.5], scatter: 38, weight: 1, stream: 0.046, time: 3.8 },
  Coconut: { absorb: [0.02, 0.1, 0.5], scatter: 47, weight: 1, stream: 0.046, time: 3.8 },
  Water: { absorb: [0, 0, 0], scatter: 0.5, weight: 0.1, stream: 0.04, time: 3 },
  Chocolate: { absorb: [248, 1066, 3066], scatter: 25, weight: 2.2, stream: 0.021, rise: 0.13, time: 2.8 },
  Caramel: { absorb: [7, 118, 900], scatter: 28, weight: 2.6, stream: 0.018, rise: 0.1, time: 2.8 },
  Vanilla: { absorb: [2, 9, 62], scatter: 22, weight: 2.4, stream: 0.018, rise: 0.1, time: 2.6 },
  Hazelnut: { absorb: [16, 150, 760], scatter: 22, weight: 2.5, stream: 0.018, rise: 0.1, time: 2.6 },
  'Brown sugar': { absorb: [34, 270, 1100], scatter: 16, weight: 2.7, stream: 0.018, rise: 0.1, time: 2.8 },
  Strawberry: { absorb: [1.5, 190, 95], scatter: 27, weight: 2.5, stream: 0.018, rise: 0.1, time: 2.6 },
}
const milks = ['Whole', 'Skimmed', 'Oat', 'Almond', 'Soy', 'Coconut', 'Water']
const powders = { Cinnamon: '#7d3010', Cocoa: '#3a1c10' }
const CREAM = 'Whipped cream'
// where each topping's picture is in toppings.webp, sitting on the drink or sitting on the cream
const cells = { [CREAM]: [0, 0], Marshmallows: [1, 0], 'Chocolate curls': [2, 0], 'Biscuit crumbs': [0, 1] }
const creamCells = { Marshmallows: [1, 1], 'Chocolate curls': [2, 1], 'Biscuit crumbs': [0, 2], Cinnamon: [1, 2], Cocoa: [2, 2] }
// where each piece lands, so they can fall one after another. which.png says which piece is which.
const places = {
  '1,0': [[0.237, 0.667], [0.711, 0.705], [0.599, 0.544], [0.295, 0.787], [0.736, 0.57], [0.474, 0.686], [0.817, 0.694], [0.651, 0.798], [0.432, 0.58], [0.572, 0.644], [0.384, 0.513], [0.477, 0.845]],
  '2,0': [[0.502, 0.649], [0.377, 0.674], [0.509, 0.63], [0.725, 0.737], [0.645, 0.751], [0.282, 0.67], [0.361, 0.711], [0.556, 0.532], [0.614, 0.767], [0.578, 0.576], [0.473, 0.757], [0.54, 0.644]],
  '0,1': [[0.494, 0.735], [0.668, 0.659], [0.606, 0.699], [0.499, 0.783], [0.382, 0.698], [0.464, 0.718], [0.455, 0.653], [0.658, 0.751], [0.317, 0.746], [0.463, 0.814], [0.526, 0.666], [0.611, 0.724]],
  '1,1': [[0.293, 0.466], [0.572, 0.583], [0.689, 0.248], [0.571, 0.198], [0, 0], [0.403, 0.238], [0.515, 0.125], [0.231, 0.388], [0, 0], [0, 0], [0, 0], [0, 0]],
  '2,1': [[0.524, 0.114], [0.35, 0.227], [0.661, 0.235], [0.517, 0.411], [0.485, 0.306], [0.326, 0.279], [0, 0], [0.629, 0.568], [0, 0], [0.438, 0.59], [0.539, 0.198], [0.289, 0.454]],
  '0,2': [[0.385, 0.392], [0.499, 0.475], [0.651, 0.309], [0.37, 0.376], [0.311, 0.357], [0.418, 0.315], [0.448, 0.447], [0.603, 0.456], [0.431, 0.38], [0.541, 0.449], [0.634, 0.417], [0.575, 0.527]],
}

const FLOOR = 0.078 // height of the inside bottom of the glass
const BOX = [1.24, 1.8] // width and height of the front simulation, in cup units
const DISC = 1.3 // width of the surface simulation
const SPOUT = 2.13 // how high the tools pour from, just above the rim
const PIN = [0.32, 0.1579] // where the spout is on every tool's picture

const vertex = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = p * .5 + .5; gl_Position = vec4(p, 0, 1); }`

const simulation = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv; out vec4 o;
uniform sampler2D V, D, P, C;
uniform vec2 cell, box; uniform float dt, L, disc, T;
bool solid(vec2 q) { return disc > .5 ? length(q - .5) > .485 : (q.x < 0. || q.x > 1. || q.y < 0.); }
bool air(vec2 q) { return disc < .5 && q.y > L; }
bool skip() { return disc > .5 ? length(uv - .5) > .5 : uv.y > L + cell.y * 3.; }
`

const programs = {
  // move the flow along, then push it: gravity, the falling stream, stirring
  move: `uniform vec4 jet, weight; uniform float mean, stir, spin;
    void main() {
      if (skip()) { o = vec4(0); return; }
      vec2 q = disc > .5 ? uv : vec2(uv.x, min(uv.y, L - cell.y));
      vec2 v = texture(V, q).xy; v = texture(V, q - v * dt / box).xy;
      if (disc < .5) {
        v.y -= (dot(texture(D, q), weight) - mean) * dt;
        float d = (uv.x - jet.x) * box.x / jet.z;
        float w = exp(-d * d) * smoothstep(L - jet.y, L - jet.y * .3, uv.y) * step(.001, jet.w);
        v.y = mix(v.y, -jet.w, 1. - exp(-w * dt * 30.));
        v.x += w * jet.w * dt * 9. * sin(T * 13. + uv.y * 40.);
        float h = uv.y / max(L, .05), a = 3.14159;
        vec2 one = vec2(sin(a * uv.x) * cos(a * h), -cos(a * uv.x) * sin(a * h));
        vec2 two = vec2(sin(2. * a * uv.x) * cos(a * h), -2. * cos(2. * a * uv.x) * sin(a * h));
        v += ((one * cos(T * 2.1) * 1.1 + two * sin(T * 1.6 + 1.) * .8) - v) * (1. - exp(-stir * dt * 5.));
      } else {
        vec2 r = (uv - .5) * box, away = (uv - jet.xy) * box; float d = length(away) / jet.z;
        v += (vec2(-r.y, r.x) * spin - v) * (1. - exp(-abs(spin) * dt * 1.6));
        v += normalize(away + 1e-4) * exp(-d * d) * jet.w * dt * 9.;
      }
      o = vec4(v * exp(-dt * .6), 0, 1);
    }`,
  curl: `void main() {
      float a = texture(V, uv + vec2(cell.x, 0)).y - texture(V, uv - vec2(cell.x, 0)).y;
      float b = texture(V, uv + vec2(0, cell.y)).x - texture(V, uv - vec2(0, cell.y)).x;
      o = vec4(a - b, 0, 0, 1);
    }`,
  // keep the little whirls alive
  whirl: `uniform float amount;
    void main() {
      if (skip()) { o = vec4(0); return; }
      float r = abs(texture(C, uv + vec2(cell.x, 0)).x), l = abs(texture(C, uv - vec2(cell.x, 0)).x);
      float t = abs(texture(C, uv + vec2(0, cell.y)).x), b = abs(texture(C, uv - vec2(0, cell.y)).x), c = texture(C, uv).x;
      vec2 n = vec2(r - l, t - b); n /= length(n) + 1e-4;
      o = vec4(texture(V, uv).xy + vec2(n.y, -n.x) * c * amount * dt, 0, 1);
    }`,
  squeeze: `vec2 at(vec2 q, vec2 me) { return solid(q) ? -me : texture(V, q).xy; }
    void main() {
      vec2 me = texture(V, uv).xy;
      float d = at(uv + vec2(cell.x, 0), me).x - at(uv - vec2(cell.x, 0), me).x + at(uv + vec2(0, cell.y), me).y - at(uv - vec2(0, cell.y), me).y;
      o = vec4(d * .5, 0, 0, 1);
    }`,
  pressure: `float at(vec2 q, float me) { return solid(q) ? me : air(q) ? 0. : texture(P, q).x; }
    void main() {
      if (air(uv) || solid(uv)) { o = vec4(0); return; }
      float me = texture(P, uv).x;
      o = vec4((at(uv + vec2(cell.x, 0), me) + at(uv - vec2(cell.x, 0), me) + at(uv + vec2(0, cell.y), me) + at(uv - vec2(0, cell.y), me) - texture(C, uv).x) * .25, 0, 0, 1);
    }`,
  settle: `float at(vec2 q, float me) { return solid(q) ? me : air(q) ? 0. : texture(P, q).x; }
    void main() {
      if (skip() || solid(uv)) { o = vec4(0); return; }
      float me = texture(P, uv).x;
      vec2 v = texture(V, uv).xy - .5 * vec2(at(uv + vec2(cell.x, 0), me) - at(uv - vec2(cell.x, 0), me), at(uv + vec2(0, cell.y), me) - at(uv - vec2(0, cell.y), me));
      if (disc > .5) { vec2 n = (uv - .5) / .485; float r = length(n); if (r > .9) v -= n / r * max(dot(v, n / r), 0.) * smoothstep(.9, 1., r); }
      else { if (uv.x < cell.x * 2.) v.x = max(v.x, 0.); if (uv.x > 1. - cell.x * 2.) v.x = min(v.x, 0.); if (uv.y < cell.y * 2.) v.y = max(v.y, 0.); }
      o = vec4(v, 0, 1);
    }`,
  // a finished drink, painted in one go
  still: `uniform vec4 average, skin; uniform float iced, seed;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
    float fuzz(vec2 p) { return noise(p) * .5 + noise(p * 2.1 + 3.) * .3 + noise(p * 4.3 + 7.) * .2; }
    void main() {
      if (disc < .5) {
        o = average; if (iced < .5 || average.y < .05) return;
        float y = uv.y / max(L, .02); vec2 w = vec2(fuzz(uv * vec2(5., 4.) + seed), fuzz(uv * vec2(5., 4.) + seed + 20.)) - .5;
        if (iced > 1.5) {
          // a layered drink: syrup, then milk, then the coffee or matcha, each one sitting on the last
          float bowl = pow(abs(uv.x - .5) * 2., 2.), sweet = min(1., (average.z + average.w) * 30.);
          vec4 deep = vec4(0, 0, average.z, average.w) / max(average.z + average.w, .001), pale = mix(deep, vec4(0, 1, 0, 0), .5);
          vec4 under = mix(mix(deep, pale, smoothstep(.0, .22, y + w.y * .2)), vec4(0, 1, 0, 0), smoothstep(.27, .48, y + w.x * .16 - bowl * .1));
          o = mix(mix(vec4(0, 1, 0, 0), under, sweet), vec4(1, 0, 0, 0), average.x < .01 ? 0. : smoothstep(.69, .77, y + w.y * .12 - bowl * .07));
          return;
        }
        float k = smoothstep(.16, .84, y + w.x * .5 + .22 * (fuzz(vec2(uv.x * 9. + w.y * 5. + seed, uv.y * 3. + w.x * 4.)) - .5) * 2.);
        vec4 low = vec4(average.x * .10, average.y * 1.5, 0, 0), high = vec4(average.x * 2.6, average.y * .55, 0, 0), syrup = vec4(0, 0, step(.01, average.z), step(.01, average.w));
        o = mix(mix(low / (low.x + low.y), high / (high.x + high.y), k), syrup, smoothstep(.24, .06, y + w.y * .3) * min(1., syrup.z + syrup.w));
      } else {
        vec2 r = (uv - .5) * box; float R = skin.w, far = length(r), a = atan(r.y, r.x), near = 9.;
        for (int n = 0; n < 4; n++) near = min(near, abs(far - R * .76 * ((a - .6) / 6.28318 + float(n)) / 2.35));
        float swirl = smoothstep(.072, .045, near + (fuzz(uv * 14.) - .5) * .02) * smoothstep(R * .80, R * .74, far) * smoothstep(-.02, .05, far + .03);
        o = vec4(skin.x * (.85 + .3 * fuzz(uv * 6.)), skin.y * swirl, skin.z, 0);
      }
    }`,
  // carry the colours along with the flow, sharply, and drip new colour in
  carry: `uniform vec4 jet, paint, average; uniform float rise, flow, blend, wipe; uniform vec2 grid;
    vec4 sharp(vec2 q) {
      vec2 s = q * grid, c = floor(s - .5) + .5, f = s - c;
      vec2 a = f * (-.5 + f * (1. - .5 * f)), b = 1. + f * f * (-2.5 + 1.5 * f), d = f * (.5 + f * (2. - 1.5 * f)), e = f * f * (-.5 + .5 * f);
      vec2 m = b + d, x = d / m, p0 = (c - 1.) / grid, p1 = (c + x) / grid, p2 = (c + 2.) / grid;
      vec4 r = texture(D, vec2(p1.x, p0.y)) * m.x * a.y + texture(D, vec2(p0.x, p1.y)) * a.x * m.y + texture(D, p1) * m.x * m.y + texture(D, vec2(p2.x, p1.y)) * e.x * m.y + texture(D, vec2(p1.x, p2.y)) * m.x * e.y;
      return max(r / (m.x * a.y + a.x * m.y + m.x * m.y + e.x * m.y + m.x * e.y), 0.);
    }
    void main() {
      if (disc < .5) {
        vec2 q = vec2(uv.x, min(uv.y, L - .004));
        vec2 back = q - texture(V, q).xy * dt / box - vec2(0, rise * dt * q.y / max(L, .02));
        back = clamp(back, vec2(.003), vec2(.997, max(L - .004, .003)));
        vec4 c = sharp(back); float d = (uv.x - jet.x) * box.x / jet.z;
        float w = exp(-d * d) * smoothstep(L - jet.y, L - jet.y * .2, uv.y);
        c = mix(c, paint, 1. - exp(-w * flow * dt));
        o = mix(c, average, 1. - exp(-blend * dt));
      } else {
        vec2 n = uv - .5; float r = length(n); vec2 q = r > .48 ? .5 + n / r * .48 : uv;
        vec4 c = sharp(q - texture(V, q).xy * dt / box); float d = length((uv - jet.xy) * box) / jet.z;
        float w = (1. - exp(-exp(-d * d * d) * flow * dt));
        c.rgb = mix(c.rgb, paint.rgb, w); c.a *= 1. - w * .7;
        o = vec4(mix(c.rgb, average.rgb, 1. - exp(-blend * dt)), c.a * exp(-(blend * .6 + wipe) * dt));
      }
    }`,
}

const picture = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv; out vec4 o;
uniform sampler2D SIDE, TOP, GLASS, LIGHT, ICE, STICKER, LID, PIECES, WHICH;
uniform vec4 topped[7]; uniform vec2 land_[12], from; uniform float piped, falling, fall, twin;
uniform vec4 frame; uniform vec2 screen;
uniform float L, foam, T, busy, stick, lidDrop, lidOn;
uniform vec3 absorb[4]; uniform float scatter[4];
uniform vec4 stream, cubes[6]; uniform vec3 ice_[6]; uniform vec3 streamColor, lidColor, dustColor, dustColor2; uniform float dustMix; uniform vec2 land; uniform float coil;
const vec3 EYE = vec3(0, -7.97378, 4.30162); const float A = .5165, B = .1045;
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); } vec3 out_(vec3 c) { return pow(max(c, 0.), vec3(1. / 2.2)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float fuzz(vec2 p) { return noise(p) * .5 + noise(p * 2.1) * .3 + noise(p * 4.3) * .2; }
// how milk, coffee and chocolate look when they mix (the same maths paint makers use)
vec3 blendColor(vec4 c) {
  c /= max(c.x + c.y + c.z + c.w, .001);
  vec3 a = absorb[0] * c.x + absorb[1] * c.y + absorb[2] * c.z + absorb[3] * c.w;
  float s = scatter[0] * c.x + scatter[1] * c.y + scatter[2] * c.z + scatter[3] * c.w;
  vec3 k = a / max(s, .01); return 1. + k - sqrt(k * k + 2. * k);
}
vec4 over(vec4 top, vec4 under) { return top + under * (1. - top.a); }
vec4 pic(sampler2D t, vec2 q) { return q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1. ? vec4(0) : texture(t, q); }
void main() {
  vec2 s = (uv * screen - frame.xy) / frame.zw;              // 0 to 1 across the picture of the cup
  vec2 f = vec2(s.x, 1. - s.y);
  if (s.x < 0. || s.x > 1.) { o = vec4(0); return; }
  vec3 ray = normalize(vec3((s.x * 2. - 1.) * .1152, .92718 + (s.y * 2. - 1.) * .144 * .37461, -.37461 + (s.y * 2. - 1.) * .144 * .92718));
  vec4 col = vec4(0);
  // where does this ray meet the liquid?
  float r0 = A + B * EYE.z, qa = dot(ray.xy, ray.xy) - B * B * ray.z * ray.z, qb = dot(EYE.xy, ray.xy) - B * ray.z * r0, qc = dot(EYE.xy, EYE.xy) - r0 * r0, disc = qb * qb - qa * qc;
  float wall = disc > 0. ? (-qb - sqrt(disc)) / qa : -1.; vec3 hit = EYE + ray * wall;
  float ts = (L - EYE.z) / ray.z; vec3 surf = EYE + ray * ts; float R = A + B * L;
  float across = length(surf.xy), wet = step(${FLOOR} + .002, L);
  float soft = clamp(fwidth(hit.z), 1e-4, .012), onSide = wet * step(0., disc) * clamp((L - hit.z) / soft + .5, 0., 1.) * clamp((hit.z - .042) / soft + .5, 0., 1.) * clamp(disc / max(fwidth(disc), 1e-6), 0., 1.);
  float onTop = wet * clamp((R - across) / clamp(fwidth(across), 1e-4, .012) + .5, 0., 1.);
  bool side = onSide > .5, top = !side && onTop > .5;
  float tr = (1.83 - EYE.z) / ray.z; bool open = length((EYE + ray * tr).xy) < .662;
  vec3 dark = lin(texture(LIGHT, vec2(f.x / 3., f.y)).rgb), lit = lin(texture(LIGHT, vec2((f.x + 1.) / 3., f.y)).rgb), clear = texture(LIGHT, vec2((f.x + 2.) / 3., f.y)).rgb;
  vec4 sideCol = vec4(0);
  if (onSide > 0.) {
    vec2 q = vec2(hit.x / (A + B * hit.z) * .5 + .5, max(hit.z - ${FLOOR}, .004) / ${BOX[1]});
    vec3 c = blendColor(texture(SIDE, q)); float around = asin(clamp(q.x * 2. - 1., -1., 1.));
    float edge = L - foam * (1. + .4 * (fuzz(vec2(around * 2.6, 3.)) - .5));
    vec3 white = mix(blendColor(texture(SIDE, vec2(q.x, max((L - foam) / ${BOX[1]} - .06, .01)))), vec3(.93, .84, .70), .86) * (.95 + .08 * fuzz(vec2(around, hit.z) * 60.));
    c = mix(c, white, smoothstep(edge - .06, edge + .035, hit.z + .02 * (noise(vec2(around, hit.z) * 26.) - .5)) * step(.004, foam));
    c = mix(c, vec3(.50, .24, .07), smoothstep(L - .05, L - .008, hit.z) * texture(TOP, vec2(q.x, .06)).r * (1. - step(.004, foam)) * .8);
    sideCol = vec4(out_(dark + c / .8 * lit), 1);
  }
  if (onTop > 0.) {
    vec2 d = surf.xy - land; float far = length(d), ring = sin(far * 62. - T * 21.) * exp(-far * 5.) * busy;
    vec2 tilt = d / (far + .001) * ring * .085 + (vec2(noise(surf.xy * 7. + T * .7), noise(surf.xy * 7. - T * .6 + 9.)) - .5) * .03 * (.3 + busy);
    vec2 q = surf.xy / ${DISC} + .5 + tilt * .05; vec4 k = texture(TOP, q); float rr = length(surf.xy) / R;
    float deep = max((L - foam - ${FLOOR}) / ${BOX[1]} - .03, .004), wide = rr * .46 + tilt.x * .6; vec3 body = blendColor(texture(SIDE, vec2(.5 + wide, deep)) + texture(SIDE, vec2(.5 - wide, deep)));
    float grain = fuzz(surf.xy * 90.), soft = fuzz(surf.xy * 14.);
    vec3 crema = vec3(.44, .205, .065) * (.8 + .4 * soft), milk = vec3(.95, .87, .75) * (.96 + .06 * grain);
    vec3 tan_ = mix(body, vec3(.62, .36, .17), .55);
    vec3 c = mix(body, foam > .004 ? tan_ : crema, clamp(k.r, 0., 1.) * (.86 + .14 * grain));
    c = mix(c, milk, smoothstep(.12, .75, k.g)); c = mix(c, blendColor(vec4(0, .15, absorb[2].x > 1. ? 1. : 0., absorb[3].x > 1. ? 1. : 0.)), clamp(k.b, 0., 1.) * .92);
    float dust = smoothstep(.25, .7, k.a + (grain - .5) * .35 * step(.03, k.a)); vec2 grain_ = floor(surf.xy * 110.); c = mix(c, (hash(grain_ + 5.) < dustMix ? dustColor2 : dustColor) * (.7 + .6 * hash(floor(surf.xy * 300.))), dust * .95);
    float cover = clamp(k.r * .9 + k.g + k.b * .3, 0., 1.);
    vec3 n = normalize(vec3(-tilt * (1. - cover * .6), 1.)), ref = reflect(ray, n);
    vec2 w = vec2(ref.x / ref.y, ref.z / ref.y); float pane = smoothstep(-.62, -.56, w.x) * smoothstep(.02, -.04, w.x) * smoothstep(.22, .27, w.y) * smoothstep(.66, .60, w.y) * (1. - smoothstep(.012, .004, abs(w.x + .29)) * .8);
    float shine = .02 + .98 * pow(1. - max(dot(-ray, n), 0.), 5.);
    c = c * (1.12 - .1 * surf.y / R - .22 * smoothstep(.86, 1., rr)) + (pane * 2.2 + .22) * shine * mix(1., .12, cover);
    c *= 1. - .35 * exp(-pow(far / .06, 2.)) * busy;
    col = vec4(out_(open ? c : dark + clear * c), 1) * onTop;
  }
  col = mix(col, sideCol, onSide);
  // ice. ice_ says how much of each cube is above the drink, where the drink reaches on it, and how big it is
  for (int i = 0; i < 6; i++) if (cubes[i].x > .5) {
    vec2 at = vec2(float(i % 3), float(i / 3)), q = (f - vec2(cubes[i].z, cubes[i].w - cubes[i].y)) / (vec2(.32, .256) * ice_[i].z);
    if (q.x > .01 && q.x < .99 && q.y > .01 && q.y < .99) {
      vec4 c = texture(ICE, (at + q) / vec2(3, 2)); float shape = dot(c.rgb / max(c.a, .01), vec3(.34));
      // a soft shadow on whatever is under it, so it looks like it's touching
      float under = 0.; for (int n = 0; n < 6; n++) { vec2 p = q + vec2(sin(float(n) * 1.05) * .05, -.05 + cos(float(n) * 1.05) * .045); under += texture(ICE, (at + clamp(p, .012, .988)) / vec2(3, 2)).a / 6.; }
      if (side) { col.rgb *= mix(1., .86 + .30 * smoothstep(.45, 1., shape), i < 4 ? c.a * .55 : 0.); continue; }
      // the part of it that's under the drink is only a faint change in the light
      float wet_ = top ? smoothstep(ice_[i].y - .14, ice_[i].y + .14, q.y + .05 * sin(q.x * 9.)) : 0., show = top ? ice_[i].x : 1.;
      if (top) col.rgb *= mix(1., .92 + .14 * shape, c.a * .5 * (i < 4 ? 1. - show : 0.));
      float shade = max(under - c.a, 0.) * .34 * show * (1. - wet_); col = over(vec4(vec3(.20, .10, .05) * shade, shade), col);
      c *= (1. - .85 * wet_) * show;
      // seen through the front of the glass, it picks up the glass's shine and edges
      if (top || !open) c.rgb = out_(dark * c.a * (top ? 1. : .55) + clear * lin(c.rgb / max(c.a, .01))) * c.a;
      col = over(c, col);
    }
  }
  // everything sitting on top: cream, marshmallows, curls, crumbs
  for (int i = 0; i < 7; i++) if (topped[i].w > 0.) {
    vec2 q = (f - vec2(.10, .02 - topped[i].z)) / vec2(.80, .40); vec4 c = vec4(0);
    if (float(i) == falling) for (int n = 0; n < 12; n++) {
      // each piece leaves the jar a little after the one before it
      float t = clamp(fall * 1.75 - float(n) * .068, 0., 1.); if (t <= 0.) continue;
      vec2 p = q - (from - land_[n]) * vec2(1. - t, 1. - t * t); if (p.x < 0. || p.x > 1. || p.y < .004 || p.y > .996) continue;
      if (abs(textureLod(WHICH, (topped[i].xy + p) / 3., 0.).r * 12.75 - float(n + 1)) < .5) c = over(textureLod(PIECES, (topped[i].xy + p) / 3., 0.), c);
    } else if (q.x > 0. && q.x < 1. && q.y > .004 && q.y < .996) {
      c = textureLod(PIECES, (topped[i].xy + q) / 3., 0.);
      if (i == 0 && piped < 1.) c *= smoothstep(-.05, .02, piped * 1.08 - (.94 - q.y) + .03 * sin(q.x * 9. + T * 9.));
    }
    col = over(c * topped[i].w, col);
  }
  // the falling stream
  if (stream.x > 0.) {
    float t = (land.y - EYE.y) / ray.y; vec3 at = EYE + ray * t; float h = at.z - L;
    float bend = coil * exp(-h * 7.) * cos(at.z * 34. + T * 17.) + .006 * sin(at.z * 5. + T * 6.);
    float w = stream.x * (1. + .5 * exp(-h * 16.) + .35 * smoothstep(0., 2., h)) * (1. + .09 * sin(at.z * 13. + T * 30.) + .05 * sin(at.z * 29. + T * 47.)), x = ((twin > 0. ? (at.x > land.x ? 1. : -1.) * (abs(at.x - land.x) - twin) : at.x - land.x) - bend) / w;
    float aa = fwidth(x), body = smoothstep(1., 1. - aa * 1.6, abs(x)) * step(h, 6.) * smoothstep(stream.z - .02, stream.z, at.z) * smoothstep(stream.y + .03, stream.y, at.z) * smoothstep(-.006, .006, h + w * .42 * sqrt(max(1. - x * x, 0.)));
    vec3 c = streamColor * (.62 + .62 * smoothstep(1., -.7, x)) * (1. - .45 * pow(abs(x), 4.));
    c += vec3(1, .97, .92) * (.62 * smoothstep(.17, .04, abs(x + .46)) + .28 * smoothstep(.10, .02, abs(x - .66))) * (.7 + .3 * sin(at.z * 9. + T * 22.));
    col = mix(col, vec4(out_(c), 1), body * stream.w);
  }
  // the glass itself
  col = over(pic(GLASS, f) * (1. - max(onSide, onTop)), col);
  if (lidOn > 0.) { vec2 q = vec2(f.x, f.y + lidDrop); if (q.y > 0. && q.y < .5) { vec4 b = texture(LID, vec2(q.x * .5, q.y * 2.)), w = texture(LID, vec2(q.x * .5 + .5, q.y * 2.)); if (b.a > .003) { vec3 lo = lin(b.rgb / b.a), hi = lin(w.rgb / max(w.a, .01)); vec3 c = max(lo - .035, 0.) * .92 + max(hi - lo, 0.) * lidColor / .8; col = over(vec4(out_(c), 1) * b.a, col); } } }
  // the sticker, rolled on from left to right
  if (stick > 0.) {
    float w0 = r0 + .02, b0 = dot(EYE.xy, ray.xy) - B * ray.z * w0, d0 = b0 * b0 - qa * (dot(EYE.xy, EYE.xy) - w0 * w0);
    if (d0 > 0.) {
      vec3 at = EYE + ray * (-b0 - sqrt(d0)) / qa; float a = atan(at.x, -at.y); vec2 q = vec2(a * .63 / 1.26 + .5, .5 - (at.z - .87) / 1.134); float p = stick * 1.14;
      if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) {
        // pick the sharpness ourselves, because phones guess wrong along the sticker's edge
        float fine = max(0., log2(1250. / frame.z)); vec4 c = textureLod(STICKER, q, fine); float light = .93 + .10 * cos(a + .8) - .10 * smoothstep(.5, 1.1, a), edge = textureLod(STICKER, q + vec2(.004, .005), fine).a - textureLod(STICKER, q - vec2(.004, .005), fine).a;
        c.rgb = c.rgb * (light + edge * .12) + c.a * vec3(1, .98, .95) * .13 * smoothstep(.20, .05, abs(a + .52 + at.z * .06));
        if (q.x > p) { float t = (q.x - p) / .12; c = t < 1. && p < 1.12 ? vec4(vec3(.74 + .26 * sin(t * 3.14159)), 1) * c.a : vec4(0); }
        col = over(c, col);
      }
    }
  }
  o = col;
}`

const specks = `#version 300 es
in vec4 a; uniform vec2 size; uniform float dot_; out float shade;
void main() { gl_Position = vec4(a.xy * 2. - 1., 0, 1); gl_PointSize = max(a.z * dot_, 1.); shade = a.w; }`
const speck = `#version 300 es
precision highp float; in float shade; out vec4 o; uniform vec3 color; uniform float stamp;
void main() { vec2 p = gl_PointCoord - .5; float a = smoothstep(.5, .3, length(p)); o = stamp > 1.5 ? vec4(0, a, 0, 0) : stamp > .5 ? vec4(0, 0, 0, a) : vec4(color * (.55 + .7 * shade), 1) * a; }`

// a tool, turned around its spout
const hold = `#version 300 es
in vec2 p; out vec2 uv; uniform vec4 box; uniform vec2 pin, screen; uniform float turn;
void main() { uv = p * .5 + .5; vec2 q = (uv - pin) * box.zw; float c = cos(turn), s = sin(turn); gl_Position = vec4((box.xy + vec2(q.x * c - q.y * s, q.x * s + q.y * c)) / screen * 2. - 1., 0, 1); }`
const tool = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D TOOL; uniform float show;
void main() { if (uv.x > 1. || uv.y > 1.) discard; o = texture(TOOL, vec2(uv.x, 1. - uv.y)) * show; }`

const sizes = { Small: 0.85, Medium: 1, Large: 1.13 }
const load = (src) => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src })
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const toLinear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2)
const slug = (name) => name.toLowerCase().replace('&', 'and').replaceAll(' ', '-')
const listOf = (topping) => (Array.isArray(topping) ? topping : topping && topping !== 'None' ? [topping] : [])
const colorOf = (l) => l.absorb.map((a) => { const k = a / l.scatter; return 1 + k - Math.sqrt(k * k + 2 * k) })
const bounce = (x) => (x < 0.6 ? (x / 0.6) ** 2 : 1 - 0.11 * Math.sin(((x - 0.6) / 0.4) * Math.PI) * (1.6 - x))
// the middle of each ice cube: where it ends up once the drink is in, and where it lies before that, in a pile
const icePlaces = [[0.3594, 0.8017], [0.6219, 0.6992], [0.4375, 0.59], [0.6812, 0.4892], [0.3563, 0.3533], [0.5833, 0.3475]]
const icePile = [[0.385, 0.775], [0.6, 0.765], [0.492, 0.8], [0.4, 0.63], [0.605, 0.62], [0.505, 0.505]]

// the sticker, with the name of the drink or the person written on its ribbon
async function makeSticker(drink, label) {
  const image = await load(stickerPictures[`./stickers/${slug(drink.name)}.webp`] ?? Object.values(stickerPictures)[0])
  const paper = document.createElement('canvas'), pen = paper.getContext('2d'), k = image.width / 1000
  paper.width = image.width; paper.height = image.height; pen.drawImage(image, 0, 0)
  await document.fonts?.load('600 60px Fredoka').catch(() => {})
  pen.scale(k, k); pen.translate(500, 440); pen.rotate(-0.105); pen.fillStyle = '#fff'; pen.textAlign = 'center'; pen.textBaseline = 'middle'
  let size = 74; do pen.font = `600 ${size}px Fredoka, sans-serif`; while (pen.measureText(label).width > 520 && --size > 24)
  pen.fillText(label, 0, 232)
  return paper
}

export function createCup(canvas, { drink, choices, label = drink.name, empty = false, photo = false }) {
  const iced = drink.type === 'Iced', foamy = drink.name === 'Cappuccino', base = drink.base, live = !empty
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false })
  const works = gl && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
  if (!works) {
    // no graphics chip to use: show the ordinary picture instead
    canvas.style.background = `url(${drink.image}) center / contain no-repeat`
    const wait = (seconds) => new Promise((r) => setTimeout(r, seconds * 1000))
    return { change() {}, add: () => wait(1.2), finish: () => wait(0.8), wait, pause() {}, play() {}, stop() {} }
  }

  /* ----- setting up the graphics chip ----- */
  const compile = (vs, fs) => {
    const p = gl.createProgram()
    for (const [type, code] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
      gl.attachShader(p, s)
    }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p)
    const u = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n) }
    return { p, u }
  }
  const run = {}
  for (const name in programs) run[name] = compile(vertex, simulation + programs[name])
  const draw = compile(vertex, picture), dots = compile(specks, speck), arm = compile(hold, tool)
  const quad = gl.createVertexArray(), corners = gl.createBuffer(), cloud = gl.createVertexArray(), grains = gl.createBuffer()
  gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, corners); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindVertexArray(cloud); gl.bindBuffer(gl.ARRAY_BUFFER, grains); const spot = gl.getAttribLocation(dots.p, 'a'); gl.enableVertexAttribArray(spot); gl.vertexAttribPointer(spot, 4, gl.FLOAT, false, 0, 0)

  const sheet = (w, h) => {
    const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    return { t, f, w, h }
  }
  const pair = (w, h) => { const s = { a: sheet(w, h), b: sheet(w, h), swap() { const x = s.a; s.a = s.b; s.b = x } }; return s }
  const tank = (disc, box, w, h, W, H) => ({ disc, box, v: pair(w, h), p: pair(w, h), c: sheet(w, h), d: pair(W, H) })
  const front = tank(0, BOX, 112, 160, 336, 480), surface = tank(1, [DISC, DISC], 112, 112, 448, 448)

  const set = (u, values) => {
    let unit = 0
    for (const k in values) {
      const v = values[k], at = u[k]; if (at == null) continue
      if (v && v.t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.t); gl.uniform1i(at, unit++) }
      else if (typeof v === 'number') gl.uniform1f(at, v)
      else if (Array.isArray(v[0])) gl[`uniform${v[0].length}fv`](at, v.flat())
      else if (k === 'scatter') gl.uniform1fv(at, v)
      else gl[`uniform${v.length}fv`](at, v)
    }
  }
  const pass = (prog, target, values) => {
    gl.useProgram(prog.p); set(prog.u, values); gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.f : null)
    gl.viewport(0, 0, target ? target.w : canvas.width, target ? target.h : canvas.height); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  /* ----- what is in the cup right now ----- */
  const now = {
    level: FLOOR, foam: 0, amounts: [0, 0, 0, 0], T: 0, stir: 0, spin: 0, blend: 0, mixTop: 0, stream: null, busy: 0, cubes: [0, 0, 0, 0, 0, 0], stick: 0, lid: -1, on: [], powders: [], piped: 1, tool: null, spout: SPOUT, near: empty ? 1.28 : 1, size: sizes[choices.size] ?? 1, lidColor: [0.05, 0.02, 0.01], dust: null, dustColor: [0.2, 0.05, 0.01], dustColor2: [0.2, 0.05, 0.01], dustMix: 0,
    mix: [liquids.Espresso, liquids.Whole, { absorb: [0, 0, 0], scatter: 0, weight: 0 }, { absorb: [0, 0, 0], scatter: 0, weight: 0 }], hot: !iced, jet: [0.5, 0.3, 0.07, 0], land: [0, 0], flow: 0, rise: 0, paint: [0, 0, 0, 0], topPaint: [0, 0, 0, 0], topFlow: 0, topSize: 0.08, calm: 0, still: 0,
  }
  const jobs = new Set()
  const during = (seconds, each) => new Promise((done) => jobs.add({ t: 0, seconds, each, done }))
  const mean = () => { const s = now.amounts.reduce((a, b) => a + b, 0) || 1; return now.amounts.map((a) => a / s) }

  function fluid(tank, dt) {
    const { box, disc } = tank, L = disc ? 1 : (now.level - now.foam - FLOOR) / BOX[1], cell = [1 / tank.v.a.w, 1 / tank.v.a.h]
    const base = { cell, box, dt, L: Math.max(L, 0.004), disc, T: now.T }, avg = mean(), weight = now.mix.map((m) => m.weight * (now.hot ? 1.1 : 0.8))
    const jet = disc ? [now.land[0] / DISC + 0.5, now.land[1] / DISC + 0.5, now.topSize, now.flow ? 0.5 : 0] : now.jet
    pass(run.move, tank.v.b, { ...base, V: tank.v.a, D: tank.d.a, jet, weight, mean: avg.reduce((s, a, i) => s + a * weight[i], 0), stir: now.stir, spin: now.spin }); tank.v.swap()
    pass(run.curl, tank.c, { ...base, V: tank.v.a })
    pass(run.whirl, tank.v.b, { ...base, V: tank.v.a, C: tank.c, amount: disc ? 0.06 : 0.26 }); tank.v.swap()
    pass(run.squeeze, tank.c, { ...base, V: tank.v.a })
    for (let i = 0; i < 18; i++) { pass(run.pressure, tank.p.b, { ...base, P: tank.p.a, C: tank.c }); tank.p.swap() }
    pass(run.settle, tank.v.b, { ...base, V: tank.v.a, P: tank.p.a }); tank.v.swap()
    pass(run.carry, tank.d.b, disc
      ? { ...base, V: tank.v.a, D: tank.d.a, grid: [tank.d.a.w, tank.d.a.h], jet, paint: now.topPaint, flow: now.topFlow, average: now.topAverage || [0, 0, 0, 0], blend: now.mixTop, wipe: now.wipe || 0, rise: 0 }
      : { ...base, V: tank.v.a, D: tank.d.a, grid: [tank.d.a.w, tank.d.a.h], jet, paint: now.paint, flow: now.flow, average: avg, blend: now.blend, rise: now.rise / BOX[1] }); tank.d.swap()
  }

  function sprinkle(points, target, size, color, stamp) {
    if (!points.length) return
    gl.useProgram(dots.p); gl.uniform1f(dots.u.dot_, size); gl.uniform1f(dots.u.stamp, stamp); if (dots.u.color) gl.uniform3fv(dots.u.color, color)
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.f : null); gl.viewport(0, 0, target ? target.w : canvas.width, target ? target.h : canvas.height)
    gl.bindVertexArray(cloud); gl.bindBuffer(gl.ARRAY_BUFFER, grains); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.DYNAMIC_DRAW)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, stamp ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.POINTS, 0, points.length / 4); gl.disable(gl.BLEND)
  }

  // cup units to a place on the picture (0 to 1, from the bottom left)
  const project = (x, y, z) => { const dy = y + 7.97378, dz = z - 4.30162, far = dy * 0.92718 - dz * 0.37461; return [(x / far / 0.1152 + 1) / 2, ((dy * 0.37461 + dz * 0.92718) / far / 0.144 + 1) / 2] }

  const pictures = {}
  let alive = true, last = 0, timer = 0, frames = 0, pace = 0.016, sharpness = Math.min(2, window.devicePixelRatio || 1)
  const ready = Promise.all(Object.entries({ GLASS: glassPicture, LIGHT: lightPicture, ICE: icePicture, STICKER: null, LID: lidPicture, PIECES: toppingPicture, WHICH: whichPicture }).map(async ([name, src]) => {
    const image = src ? await load(src) : await makeSticker(drink, label), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, name !== 'LIGHT' && name !== 'WHICH'); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, name === 'WHICH' ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, name === 'WHICH' ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    if (name === 'STICKER') { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR) }
    pictures[name] = { t }
  }))

  // the tools this drink needs
  const tools = {}
  const needed = live || photo ? [] : [...(iced ? ['Ice', 'Ice empty'] : []), base, 'Milk', 'Water', choices.syrup, ...listOf(choices.topping)]
  const toolsReady = Promise.all(needed.map(async (name) => {
    const src = toolPictures[`./tools/${slug(name ?? '')}.webp`]; if (!src) return
    const image = await load(src), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    tools[name] = { t, shape: image.height / image.width }
  }))

  function step(dt) {
    now.T += dt; now.rise = 0
    for (const job of [...jobs]) { job.t += dt; job.each(Math.min(1, job.t / job.seconds), dt); if (job.t >= job.seconds) { jobs.delete(job); job.done() } }
    now.busy += ((now.flow ? 1 : 0) - now.busy) * Math.min(1, dt * 6)
    now.calm = now.flow || now.stir || now.blend || jobs.size || now.dust ? 0 : now.calm + dt
    // the liquid only swirls for a few seconds after something is poured, stirred or taken out
    now.still = now.flow || now.topFlow || now.stir || now.blend || now.mixTop || now.wipe || now.rise ? 0 : now.still + dt
    if (now.level > FLOOR + 0.004 && now.still < (layered ? 0.25 : 3.5)) { fluid(front, dt); fluid(surface, dt) }
    now.level += now.rise * dt
    const d = now.dust
    if (d && !d.high) { const landed = []; for (const g of d.grains) if (!g.done && d.t > g.at + 0.42) { g.done = true; landed.push(g.x / DISC + 0.5, g.y / DISC + 0.5, g.size, 1) } sprinkle(landed, surface.d.a, 3.3, [0, 0, 0], 1) }
  }

  function paintPicture() {
    const scale = sharpness, w = photo ? canvas.width : Math.round(canvas.clientWidth * scale), h = photo ? canvas.height : Math.round(canvas.clientHeight * scale)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    // the glass grows from its base, a little more in height than in width, like real cup sizes.
    // when it's being made, leave room above for the tools and below for the steps
    const free = h - 276 * scale, room = photo ? w * 1.1 : live ? Math.min(w * 0.8, h * 0.68) : Math.min(w * 1.05, free / 1.72) * now.near, width = room * now.size ** 0.72, height = room * 1.25 * now.size
    const frame = [(w - width) / 2, (photo ? 0 : live ? h * 0.09 : 196 * scale) - height * (photo ? 0.012 : live ? 0.02 : 0.06), width, height], s = now.stream
    const lift = ((now.level - 1.5) * 0.92718) / 8.4 / 0.288
    // the ice lies in a pile until the drink lifts it, then the top pieces float
    const surface_ = 1 - project(0, 0, now.level)[1], ice = now.cubes.map((c, i) => {
      const home = icePlaces[i], pile = icePile[i], y = Math.min(pile[1], home[1] - lift), risen = pile[1] > home[1] ? Math.min(1, (pile[1] - y) / (pile[1] - home[1])) : now.level > 1 ? 1 : 0
      const big = 1.3 - 0.3 * risen, x = pile[0] + (home[0] - pile[0]) * risen, t = bounce(Math.min(1, c)), k = live ? 1 : Math.min(1, c * 1.6)
      const drop = (1 - t) * (live ? 0.95 : y - 0.128 * big - (1 - project(0, 0, SPOUT)[1]) + 0.2), bob = i > 3 ? Math.sin(now.T * 1.4 + i) * 0.0015 * risen : 0
      return { cube: [c > 0 ? 1 : 0, drop + bob, 0.5 + (x - 0.5) * k - 0.16 * big, y - 0.128 * big], about: [i > 3 ? 1 : smooth(-0.09, 0.03, surface_ - y), (surface_ - y) / (0.256 * big) + 0.7, big] }
    })
    pass(draw, null, {
      SIDE: front.d.a, TOP: surface.d.a, ...pictures, frame, screen: [w, h], L: now.level, foam: now.foam, T: now.T, busy: now.busy, stick: now.stick, lidOn: now.lid >= 0 ? 1 : 0, lidDrop: now.lid >= 0 ? (1 - bounce(now.lid)) * 0.75 : 0, lidColor: now.lidColor, dustColor: now.dustColor,
      absorb: now.mix.map((m) => m.absorb), scatter: now.mix.map((m) => m.scatter), land: now.land, coil: s ? s.coil : 0, streamColor: s ? s.color : [0, 0, 0], stream: s ? [s.width, s.tail, s.head, s.solid] : [0, 0, 0, 0],
      topped: Array.from({ length: 7 }, (_, i) => { const p = now.on[i]; return p ? [...p.cell, ((now.level - 1.57) * 0.92718) / 8.4 / 0.288, p.show] : [0, 0, 0, 0] }), piped: now.piped, twin: s ? s.twin : 0, dustColor2: now.dustColor2, dustMix: now.dustMix,
      falling: now.on.findIndex((p) => p.fall < 1), fall: now.on.find((p) => p.fall < 1)?.fall ?? 1, land_: places[now.on.find((p) => p.fall < 1)?.cell] ?? places['1,0'], from: live ? [0.5, -1.3] : [0.5, (1 - project(0, 0, now.spout)[1] - 0.02 + ((now.level - 1.57) * 0.92718) / 8.4 / 0.288) / 0.4],
cubes: ice.map((c) => c.cube), ice_: ice.map((c) => c.about),
    })
    const d = now.dust, top = live ? 3.3 : now.spout, spread = live ? 0.35 : 0.24
    if (d) {
      const falling = []
      for (const g of d.grains) {
        const t = (d.t - g.at) / 0.42; if (t <= 0 || t >= 1 || g.done) continue
        const low = now.level + (d.high ? Math.max(0, 0.58 - Math.hypot(g.x, g.y)) : 0), [px, py] = project(g.x * (spread + (1 - spread) * t), g.y * t, top + (low - top) * t * t)
        falling.push((frame[0] + px * width) / w, (frame[1] + py * height) / h, g.size, g.shade)
      }
      sprinkle(falling, null, width / 210, d.color.map((c) => c ** 0.4545), 0)
    }
    const held = now.tool
    if (held && tools[held.name]) {
      const [px, py] = project(now.land[0], now.land[1], now.spout), wide = room * 1.278, put = (name, show) => {
        const { t, shape } = tools[name]
        gl.useProgram(arm.p); set(arm.u, { TOOL: { t }, box: [frame[0] + px * width + held.x * room, frame[1] + py * height + held.y * room, wide, wide * shape], pin: PIN, screen: [w, h], turn: held.turn, show })
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.bindVertexArray(quad); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND)
      }
      if (held.name === 'Ice' && tools['Ice empty']) put('Ice empty', 1)
      put(held.name, 1 - held.used)
    }
  }

  let target = now.size, grow = 0, paused = false
  const speed = live ? 1.5 : 1.4 // a bit quicker than real life, so nobody gets bored waiting

  function loop(time) {
    if (!alive) return
    timer = requestAnimationFrame(loop)
    const passed = Math.min(0.05, (time - last) / 1000 || 0.016); last = time
    if (paused) { if (canvas.width !== Math.round(canvas.clientWidth * sharpness)) paintPicture(); return }
    // on a slower phone, draw a little less sharply so it stays smooth
    pace += (passed - pace) * 0.05; if (++frames > 45 && pace > 0.03 && sharpness > 1) { sharpness = 1; frames = 0 }
    // the glass grows and shrinks with a tiny spring
    grow += ((target - now.size) * 210 - grow * 21) * passed; now.size += grow * passed
    if (live && now.calm > 6 && Math.abs(target - now.size) < 0.0005 && frames > 30 && canvas.width === Math.round(canvas.clientWidth * sharpness)) return // nothing is moving, so save the battery
    // pour faster when more is waiting, and faster still if this choice has already been changed
    const hurry = !live || !working ? 1 : current && differs(current) ? 3 : waiting() ? 1.6 : 1
    const steps = Math.ceil((passed * speed * hurry) / 0.02)
    for (let i = 0; i < steps; i++) step((passed * speed * hurry) / steps)
    paintPicture()
  }

  /* ----- the tools ----- */
  // how far each one is turned, and how high it's held, before it starts to pour
  const tilts = { Milk: [-0.75, 0.3], Water: [-0.6, 0.34], Matcha: [-0.7, 0.26], 'Cold brew': [-1, 0.42], Ice: [-0.4, 0.2], Marshmallows: [-1, 0.42], 'Chocolate curls': [-1, 0.42], 'Biscuit crumbs': [-1, 0.42] }

  // it comes in from the side, then tips
  async function bring(name) {
    if (!tools[name]) return
    if (now.tool?.name === name) return
    const [turn, up] = tilts[name] ?? [0, 0], held = (now.tool = { name, x: 1.3, y: 0.3, turn, used: 0 }), near = now.near
    now.land = [0, 0]; now.spout = SPOUT + (hasCream() ? 0.25 : 0) // clear of the cream
    await during(up ? 1.05 : 0.7, (t) => {
      const come = 1 - Math.min(1, t / (up ? 0.6 : 1)), tip = up ? smooth(0.45, 1, t) : 1
      now.near = near + (1 - near) * smooth(0, 0.7, t)
      held.x = 1.3 * come ** 3; held.y = 0.25 * come ** 3 + up * (1 - tip); held.turn = turn * (1 - tip)
    })
  }

  // and goes back the way it came
  async function away() {
    const held = now.tool; if (!held) return
    const [turn, up] = tilts[held.name] ?? [0, 0], { x, y } = held
    await during(up ? 0.8 : 0.6, (t) => { const tip = smooth(0, up ? 0.55 : 0.01, t), go = smooth(up ? 0.3 : 0, 1, t) ** 1.4; held.turn = turn * tip; held.y = y + up * tip + 0.25 * go; held.x = x + 1.4 * go })
    if (now.tool === held) now.tool = null
  }

  /* ----- pouring ----- */
  async function pour(name, { to, foam = now.foam, swirl = true } = {}) {
    const liquid = liquids[name], channel = milks.includes(name) ? 1 : name === 'Chocolate' ? 2 : liquid.weight > 2 ? 3 : 0
    const isMilk = channel === 1 && name !== 'Water', isSyrup = channel > 1, first = now.level < FLOOR + 0.01
    const from = now.level, end = to ?? from + liquid.rise, volume = end - foam - (from - now.foam), foamFrom = now.foam
    now.mix[channel] = liquid
    const paint = [0, 0, 0, 0]; paint[channel] = 1; now.paint = paint
    if (first) for (const s of [front.d.a, front.d.b]) { gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.clearColor(...paint); gl.clear(gl.COLOR_BUFFER_BIT) }
    const top = live ? 5 : SPOUT
    if (!live) await bring(milks.includes(name) && name !== 'Water' ? 'Milk' : name)
    const s = (now.stream = { twin: !live && name === 'Espresso' ? 0.108 : 0, solid: name === 'Water' ? 0.5 : 1, width: liquid.stream * (!live && name === 'Espresso' ? 0.72 : 1), color: name === 'Water' ? [0.5, 0.68, 0.8] : colorOf(liquid).map((c) => Math.min(0.9, c * 0.95)), tail: top, head: top, coil: isSyrup ? 0.045 : 0 })
    now.land = [0, 0]
    await during(0.34, (t) => { s.head = top + (now.level - top) * t * t })
    await during(liquid.time, (t, dt) => {
      const speed = volume / liquid.time
      now.rise = speed + (foam - foamFrom > 0 && t > 0.45 ? (foam - foamFrom) / (liquid.time * 0.55) : 0)
      if (foam > foamFrom && t > 0.45) now.foam = Math.min(foam, now.foam + ((foam - foamFrom) / (liquid.time * 0.55)) * dt)
      now.amounts[channel] += speed * dt; s.head = now.level
      const depth = Math.min(0.9, (now.level - now.foam - FLOOR) / BOX[1])
      now.flow = isSyrup ? 14 : 13; now.blend = isMilk && !first ? (now.hot ? 0.55 + 1.3 * t : layered ? 0 : 0.16) : isSyrup && !first && !now.hot ? 1.1 : 0
      now.jet = [0.5 + (isSyrup ? 0.05 : 0.02) * Math.sin(now.T * 5), depth * (isMilk ? 0.62 : isSyrup ? 0.55 : 0.5), isSyrup ? 0.03 : 0.062, isMilk ? 2.1 : isSyrup ? 1.7 : 1.3]
      // a layered drink is poured gently over the ice, so each layer sits on the one below
      if (layered && !first) now.jet = [0.5 + 0.3 * Math.sin(now.T * 1.9), Math.min(0.09, depth * 0.4), 0.16, 0.22]
      if (isMilk && foam && !swirl) { now.topPaint = [0.75, 0, 0, 0]; now.topSize = 0.16; now.topFlow = 6 }
      else if (isMilk && foam) {
        // latte art: draw a swirl from the middle outwards as the foam arrives
        const k = smooth(0.42, 0.98, t), turn = k * Math.PI * 4.7 + 0.6, far = k * (now.level * 0.106 + 0.4995) * 0.76
        now.land = [Math.cos(turn) * far, Math.sin(turn) * far * 0.95]; now.topPaint = [0, 1, 0, 0]; now.topSize = 0.05 + 0.02 * k; now.topFlow = t > 0.42 ? 34 : 0; now.spin = t > 0.42 ? 0.25 : 0
        now.paintR = 1
      } else if (isMilk) { now.topPaint = [0, 0.25, 0, 0]; now.topSize = 0.11; now.topFlow = 7 }
      else if (isSyrup) { now.land = [0.05 * Math.cos(now.T * 7), 0.05 * Math.sin(now.T * 7)]; now.topPaint = [0, 0, 1, 0]; now.topSize = 0.03; now.topFlow = 30 }
      else if (liquid.crema) { now.topPaint = [0.95 * liquid.crema, 0, 0, 0]; now.topSize = 0.3; now.topFlow = 3; now.topAverage = [0.9 * liquid.crema, 0, 0, 0]; now.mixTop = 0.8 }
    })
    now.flow = 0; now.topFlow = 0; now.jet[3] = 0; now.mixTop = 0; now.spin = 0
    during(0.3, (t) => { s.tail = top + (now.level - top) * t * t; if (t >= 1 && now.stream === s) now.stream = null })
    if (swirl) away()
    if (isSyrup && !first && now.hot) {
      // stir it through
      await during(2.6, (t) => { now.stir = Math.sin(t * Math.PI) * 1.1; now.spin = Math.sin(t * Math.PI) * (now.foam ? 0.9 : 5); now.blend = t > 0.35 ? 2.2 * t : 0; now.mixTop = now.foam ? 0 : 1.6; now.topAverage = [0.5, 0, 0, 0] })
      now.stir = now.spin = now.blend = now.mixTop = 0
    } else if (isMilk && now.hot) {
      await during(2.1, (t) => { now.stir = Math.sin(t * Math.PI) * 0.5; now.blend = 2.6 * t }); now.stir = 0; during(1.5, () => { now.blend = 3 }).then(() => { now.blend = 0 })
    } else if (isSyrup && !first) await during(1.6, (t) => { now.blend = 1.4 * (1 - t); now.mixTop = 1.5; now.topAverage = [0.5, 0, 0, 0] }).then(() => { now.blend = now.mixTop = 0 })
    else if (isMilk) await during(1.2, () => {})
    else await during(0.6, () => { if (!first && channel === 1) now.blend = 3 }).then(() => { now.blend = 0 })
  }

  // pours a design on top, line by line, with a thin stream of milk
  const topWidth = () => (now.level * 0.106 + 0.4995) * 0.86
  async function pourArt(lines) {
    if (!live) await bring('Milk')
    const R = topWidth(), top = live ? 5 : SPOUT, long = lines.reduce((sum, { path }) => sum + path.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0), 0), pace = Math.min(5.5, Math.max(1.8, long * 0.42)) / Math.max(long, 0.01)
    // calm the surface first, so nothing smudges
    for (const s of [surface.v.a, surface.v.b]) { gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT) }
    const milk = liquids[made.milk] ?? liquids.Whole, s = { twin: 0, solid: 1, width: 0.018, color: colorOf(milk).map((c) => Math.min(0.9, c * 0.95)), tail: top, head: top, coil: 0 }
    for (const { w, path } of lines) {
      const steps = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])), whole = Math.max(0.02, steps.reduce((a, b) => a + b, 0)), from = [...now.land], start = [path[0][0] * R, path[0][1] * R]
      await during(0.16, (t) => { now.land = [from[0] + (start[0] - from[0]) * t, from[1] + (start[1] - from[1]) * t] })
      s.tail = s.head = top; now.stream = s
      await during(0.12, (t) => { s.head = top + (now.level - top) * t })
      await during(Math.max(0.12, whole * pace), (t) => {
        let left = t * whole, i = 0
        while (i < steps.length - 1 && left > steps[i]) left -= steps[i++]
        const k = steps[i] ? Math.min(1, left / steps[i]) : 0, a = path[i], b = path[i + 1] ?? a
        now.land = [(a[0] + (b[0] - a[0]) * k) * R, (a[1] + (b[1] - a[1]) * k) * R]
        s.head = now.level; now.topPaint = [0, 1, 0, 0]; now.topSize = w * R * 0.92; now.topFlow = 70
      })
      now.topFlow = 0; now.stream = null
    }
    away(); await during(0.5, () => {})
  }

  // back to plain foam, ready for another design
  async function erase() {
    now.topAverage = [(liquids[base].crema ?? 0) * (made.strength === 'None' ? 0 : 0.85), 0, 0, 0]
    await during(0.45, () => { now.mixTop = 9 }); now.mixTop = 0
  }

  async function ice() {
    if (!live) await bring('Ice')
    during(1.2, (t) => { if (now.tool) { now.tool.used = smooth(0.1, 0.9, t); now.tool.turn = 0.16 * smooth(0, 0.6, t) } })
    await Promise.all(now.cubes.map(async (_, i) => { await during(0.01 + i * 0.2, () => {}); await during(0.62, (t) => { now.cubes[i] = Math.max(t, 0.001) }) })); away(); await during(0.5, () => {})
  }

  function grainsFor(count) {
    const R = now.level * 0.106 + 0.4995
    return Array.from({ length: count }, () => { const a = Math.random() * 6.283, r = R * 0.8 * Math.random() ** 0.72; return { x: Math.cos(a) * r, y: Math.sin(a) * r, at: Math.random() ** 0.9 * 1.7, size: 1.3 + Math.random() ** 2 * 2.6, shade: Math.random() } })
  }

  const hasCream = () => now.on.some((p) => p.name === CREAM)

  // two powders on one drink share the top between them
  async function dust(name) {
    const color = toLinear(powders[name]), high = hasCream(), second = !high && now.powders.length > 0, held = now.tool
    const layer = high ? { name, cell: creamCells[name], show: 0, fall: 1 } : null
    if (high) now.on.push(layer)
    else { now.powders.push(name); if (second) now.dustColor2 = color; else { now.dustColor = color; now.dustMix = 0 } }
    now.dust = { t: 0, grains: grainsFor(high ? 700 : special(made) ? 600 : 1300), color, high }
    await during(2.3, (t, dt) => {
      now.dust.t += dt
      if (layer) layer.show = smooth(0.15, 0.95, t)
      if (second) now.dustMix = 0.5 * smooth(0.1, 0.9, t)
      if (held) { held.x = 0.05 * Math.sin(now.T * 4); held.y = 0.03 * Math.sin(now.T * 22); held.turn = 0.07 * Math.sin(now.T * 22 + 0.6) }
    })
    now.dust = null; away(); await during(0.4, () => {})
  }

  // the can goes round and round, and the cream grows under it
  async function pipe() {
    const held = now.tool
    if (held) await during(0.3, (t) => { now.spout = SPOUT + (now.level + 0.1 - SPOUT) * t; now.land = [0.29 * t, 0.29 * t] })
    now.on.unshift({ name: CREAM, cell: cells[CREAM], show: 1, fall: 1 }); now.piped = 0
    await during(held ? 2.8 : 1.9, (t) => {
      const k = held ? t : t * t * (3 - 2 * t), turn = k * 22.3 + 0.8, far = 0.4 * (1 - k ** 1.15) + 0.02
      now.piped = k; if (held) { now.land = [Math.cos(turn) * far, Math.sin(turn) * far]; now.spout = now.level + 0.1 + 0.56 * k }
    })
    now.piped = 1; away(); await during(0.4, () => {})
  }

  // everything else drops in, piece by piece
  async function drop(name) {
    const layer = { name, cell: (hasCream() ? creamCells : cells)[name], show: 1, fall: 0 }, held = now.tool
    now.on.push(layer)
    await during(1.25, (t) => { layer.fall = Math.min(0.999, t); if (held) { held.turn = 0.05 * Math.sin(now.T * 26); held.y = 0.012 * Math.sin(now.T * 26) } })
    layer.fall = 1; away(); await during(0.4, () => {})
  }

  async function putOn(name) {
    if (!live) await bring(name)
    if (powders[name]) return dust(name)
    return name === CREAM ? pipe() : drop(name)
  }

  async function takeOff(names) {
    const layers = now.on.filter((p) => names.includes(p.name)), gone = now.powders.filter((name) => names.includes(name)), from = now.dustMix
    const left = now.powders.filter((name) => !names.includes(name)), goal = left.length && now.powders.indexOf(left[0]) === 1 ? 1 : 0
    if (gone.length && !left.length) now.wipe = 9
    if (layers.length || gone.length) await during(0.35, (t) => { for (const p of layers) p.show = 1 - t; if (left.length && gone.length) now.dustMix = from + (goal - from) * t })
    now.wipe = 0; now.on = now.on.filter((p) => !layers.includes(p)); now.powders = left
    if (left.length && gone.length) { now.dustColor = toLinear(powders[left[0]]); now.dustMix = 0 }
  }

  /* ----- recipes ----- */
  const full = () => (now.hot ? 1.57 : 1.5), foamFor = () => (now.hot ? (foamy ? 0.42 : 0.17) : 0)
  const strengths = { Light: 0.7, Strong: 1.4 }
  const baseRise = (c) => (liquids[base].rise > 1 ? 1.5 - FLOOR : liquids[base].rise * (strengths[c.strength] ?? 1) + (now.hot ? 0 : 0.12))
  const syrupRise = (c) => (liquids[c.syrup]?.rise ?? 0)

  const special = (c) => c.art !== undefined && c.art !== 'Swirl', layered = Boolean(drink.layered && iced)

  // how much of everything a finished drink holds
  function recipe(c, without = []) {
    const has = (n) => !without.includes(n), syrup = has('syrup') ? syrupRise(c) : 0, coffee = has('strength') && c.strength && c.strength !== 'None' ? baseRise(c) : 0
    const milky = has('milk') && c.milk && base !== 'Cold brew', foam = milky && c.milk !== 'None' ? foamFor() : 0
    const milk = milky ? full() - FLOOR - foam - coffee - syrup : 0, amounts = [coffee, milk, 0, 0]
    if (syrup) amounts[c.syrup === 'Chocolate' ? 2 : 3] = syrup
    return { amounts, foam, level: FLOOR + coffee + milk + syrup + foam }
  }

  function setLiquids(c) {
    now.mix[0] = liquids[base]; now.mix[1] = liquids[c.milk] ?? liquids.Water
    if (liquids[c.syrup]) now.mix[c.syrup === 'Chocolate' ? 2 : 3] = liquids[c.syrup]
  }

  function showFinished(c) {
    const { amounts, foam, level } = recipe(c), R = level * 0.106 + 0.4995, L = (level - foam - FLOOR) / BOX[1], look = { dt: 0, T: 0, average: mean(), iced: now.hot ? 0 : layered ? 2 : 1, seed: drink.name.length * 1.7 }
    setLiquids(c); Object.assign(now, { amounts, foam, level }); look.average = mean()
    pass(run.still, front.d.a, { ...look, disc: 0, box: BOX, cell: [1 / 112, 1 / 160], L, skin: [0, 0, 0, R] })
    pass(run.still, surface.d.a, { ...look, disc: 1, box: [DISC, DISC], cell: [1 / 112, 1 / 112], L: 1, skin: [(liquids[base].crema ?? 0) * (now.hot ? 0.95 : 0.5), foam && !special(c) ? 1 : 0, 0, R] })
    if (foam && special(c)) {
      const wide = topWidth(), spots = []
      for (const { w, path } of linesOf(c.art)) for (let i = 1; i < path.length; i++) { const [a, b] = [path[i - 1], path[i]], count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.02) || 1; for (let n = 0; n <= count; n++) spots.push(((a[0] + ((b[0] - a[0]) * n) / count) * wide) / DISC + 0.5, ((a[1] + ((b[1] - a[1]) * n) / count) * wide) / DISC + 0.5, w, 1) }
      sprinkle(spots, surface.d.a, (wide / DISC) * 448 * 2.5, [0, 0, 0], 2)
    }
    if (!now.hot) now.cubes = now.cubes.map(() => 1)
    const names = listOf(c.topping), high = names.includes(CREAM)
    now.on = names.filter((name) => high || cells[name]).map((name) => ({ name, cell: name === CREAM || !high ? cells[name] : creamCells[name], show: 1, fall: 1 }))
    now.powders = high ? [] : names.filter((name) => powders[name])
    if (now.powders.length) { [now.dustColor, now.dustColor2 = now.dustColor2] = now.powders.map((name) => toLinear(powders[name])); now.dustMix = now.powders.length > 1 ? 0.5 : 0; sprinkle(grainsFor(special(c) ? 600 : 1300).flatMap((g) => [g.x / DISC + 0.5, g.y / DISC + 0.5, g.size, 1]), surface.d.a, 3.3, [0, 0, 0], 1) }
  }

  // take something back out: the level drops and the colour settles
  async function undo(c, without, seconds = 0.5) {
    const goal = recipe(c, without), from = { level: now.level, foam: now.foam }, milkGone = without.includes('milk')
    now.amounts = goal.amounts; now.topAverage = [(liquids[base].crema ?? 0) * (without.includes('strength') || c.strength === 'None' ? 0 : 0.9), 0, 0, 0]
    await during(seconds, (t, dt) => {
      const k = t * t * (3 - 2 * t), level = from.level + (goal.level - from.level) * k
      now.rise = (level - now.level) / dt; now.foam = from.foam + (goal.foam - from.foam) * k; now.blend = 9; now.mixTop = milkGone ? 9 : 0
    })
    now.blend = 0; now.mixTop = 0
  }
  function add(name) {
    if (name === 'Ice') return ice()
    if (powders[name] || cells[name]) return putOn(name)
    if (name === 'Art') return pourArt(linesOf(made.art))
    if (milks.includes(name)) return pour(name, { to: full() - (layered && made.strength !== 'None' ? baseRise({ ...wanted, ...made }) : 0), foam: name === 'Water' ? 0 : foamFor(), swirl: !(now.hot && name !== 'Water' && special(made)) })
    if (name === base) return pour(name, { to: layered ? full() : now.level + baseRise(made) })
    return pour(name)
  }

  // `made` is what is in the glass, `wanted` is what has been picked. The cream always goes on first.
  const tidy = (c) => {
    const neat = { ...c }
    if (c.topping !== undefined) neat.topping = listOf(c.topping).toSorted((a, b) => (b === CREAM) - (a === CREAM))
    if (iced || !c.milk || c.milk === 'None') delete neat.art // art needs hot milk foam
    return neat
  }
  let made = tidy(choices), wanted = { ...made }, working = false, current = null
  const text = (value) => (value === undefined || value.length === 0 ? '' : JSON.stringify(value)), differs = (key) => text(wanted[key]) !== text(made[key])
  const order = layered ? ['syrup', 'milk', 'strength', 'topping'] : iced ? ['syrup', 'strength', 'milk', 'topping'] : ['strength', 'syrup', 'milk', 'art', 'topping'], waiting = () => order.find(differs)

  const clearTop = () => takeOff([...now.on.map((p) => p.name), ...now.powders]).then(() => { if (made.topping) made.topping = [] })

  // makes one change to the glass, taking the old choice out first if there was one
  async function make(what) {
    const before = { ...made }, option = wanted[what], again = before[what] !== undefined
    made[what] = option; current = what
    if (!now.hot && !now.cubes[0] && what !== 'syrup') await ice()
    if (what === 'strength') {
      if (again) { await clearTop(); await undo(before, ['milk', 'strength']); if (made.milk) made.milk = undefined }
      setLiquids(made); if (option !== 'None') await add(base)
    }
    if (what === 'milk') {
      if (again) { await clearTop(); await undo(before, layered ? ['milk', 'strength'] : ['milk']); if (layered) made.strength = undefined }
      made.art = wanted.art; setLiquids(made)
      if (option !== 'None') { await add(option); if (now.hot && special(made)) await pourArt(linesOf(made.art)) } else if (base !== 'Cold brew') await add('Water')
    }
    if (what === 'syrup') {
      if (again && before.syrup !== 'None') await undo(before, ['syrup'], 0.45)
      setLiquids(made); if (option !== 'None') await add(option)
      if (now.foam && option !== 'None') { await clearTop(); await erase(); await pourArt(linesOf(made.art)) }
    }
    if (what === 'art') { await clearTop(); await erase(); await pourArt(linesOf(option)) }
    if (what === 'topping') {
      // cream goes under everything, so if it comes or goes, the rest comes off and back on
      const old = before.topping ?? [], all = old.includes(CREAM) !== option.includes(CREAM)
      await takeOff(old.filter((name) => all || !option.includes(name)))
      for (const name of option) if (all || !old.includes(name)) await putOn(name)
    }
    current = null
  }

  ready.then(() => {
    if (!alive) return
    if (photo) return
    if (live && made.strength) showFinished(made)
    timer = requestAnimationFrame(loop)
  })

  return {
    ready,
    async add(name) { await ready; await toolsReady; return add(name) },
    async wait(seconds) { await ready; await during(seconds, () => {}) },
    pause() { paused = true },
    play() { paused = false },

    async change(next) {
      wanted = tidy(next); target = sizes[next.size] ?? 1; now.calm = 0
      await ready
      if (working) return
      working = true
      while (alive && waiting()) await make(waiting())
      working = false
    },

    async finish(color = '#3a1a0f') {
      await ready; now.lidColor = toLinear(color)
      const near = now.near; during(0.9, (t) => { now.near = near + (1.28 - near) * smooth(0, 1, t) })
      await during(0.75, (t) => { now.lid = t }); await during(0.25, () => {}); await during(1, (t) => { now.stick = t * t * (3 - 2 * t) }); await during(0.8, () => {})
    },

    stop() {
      alive = false; cancelAnimationFrame(timer); jobs.clear()
      // once the glass has left the page, hand its memory back to the phone
      setTimeout(() => { if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext() })
    },
    // everything in at once: the drink, the toppings, the lid and the sticker
    async photograph(color, open, glass) {
      await ready; setLiquids(made); showFinished(made)
      Object.assign(now, glass ? { near: 1 } : { stick: 1, lid: open ? -1 : 1, lidColor: toLinear(color), near: 1 }); step(0.001); paintPicture()
      if (!glass) return new Promise((done) => canvas.toBlob(done))
      // the same size and place as the photos on the menu
      const card = Object.assign(document.createElement('canvas'), { width: 760, height: 896 })
      card.getContext('2d').drawImage(canvas, ...(now.hot ? [104.3, -53.1, 552.4, 840.8] : [70.6, -155.2, 619.8, 943.4]))
      return new Promise((done) => card.toBlob(done))
    },
    test: { now, step, paintPicture, during, showFinished }, // only used to check frames
  }
}

// A photo of a finished drink, exactly the way it was ordered
export async function takePicture({ drink, choices, label, open = false, glass = false }) {
  const canvas = Object.assign(document.createElement('canvas'), { width: glass ? 657 : 640, height: 1000 })
  const cup = createCup(canvas, { drink, choices, label, empty: true, photo: true })
  const photo = await cup.photograph?.(drink.lid, open, glass)
  cup.stop()
  return photo ? URL.createObjectURL(photo) : drink.image
}
