/**
 * One fragment shader with a scene per lineup year, drawn behind each flyer's type.
 * WebGL 1 / GLSL ES 1.0 so it runs nearly everywhere; callers fall back to the SVG art when it doesn't.
 * Scenes take the flyer's inks as uniforms, so colours stay in sync with posterStyles / THEMES.
 */

export const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

export const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_scene;
uniform vec3 u_bg, u_ink, u_acc, u_i1, u_i2, u_i3;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
vec3 pick3(float k) { return k < 1.0 ? u_i1 : (k < 2.0 ? u_i2 : u_i3); }

/* 2014: photocopied paper, halftone ink blooms, cassette stripes */
vec3 sTape(vec2 uv, vec2 q, float t) {
  vec3 c = u_bg - fbm(uv * vec2(90.0, 7.0)) * 0.07 - fbm(uv * 14.0) * 0.05;
  float b1 = smoothstep(0.62, 0.2, length(q - vec2(-0.32 + 0.05 * sin(t * 0.2), 0.22)) + 0.2 * fbm(q * 3.0 + t * 0.05));
  float b2 = smoothstep(0.6, 0.2, length(q - vec2(0.38, -0.28 + 0.05 * cos(t * 0.17))) + 0.2 * fbm(q * 3.0 - t * 0.04));
  float d1 = step(length(fract(gl_FragCoord.xy / 7.0) - 0.5), 0.55 * sqrt(b1));
  float d2 = step(length(fract(gl_FragCoord.xy / 8.0 + 0.3) - 0.5), 0.55 * sqrt(b2));
  c = mix(c, u_i2, d1 * 0.38);
  c = mix(c, u_i3, d2 * 0.32);
  float stripe = step(0.0, sin(uv.y * 70.0)) * smoothstep(0.34, 0.32, uv.y) * smoothstep(0.02, 0.06, uv.y);
  return mix(c, u_acc, stripe * 0.14);
}

/* 2015: outrun sky, banded sun, scrolling laser grid */
vec3 sOutrun(vec2 uv, vec2 q, float t) {
  float hz = 0.4;
  vec3 c = mix(u_i2 * 0.7, u_bg, smoothstep(hz, 1.0, uv.y));
  c = mix(c, u_i1, smoothstep(hz + 0.18, hz, uv.y) * 0.65);
  c += step(0.997, hash(floor(gl_FragCoord.xy / 2.0))) * smoothstep(hz + 0.15, 1.0, uv.y) * 0.8;
  vec2 sp = q - vec2(0.0, hz - 0.5 + 0.17);
  float r = length(sp);
  float cut = sp.y < 0.03 ? step(0.42 + sp.y * 2.0, fract(sp.y * 26.0 - t * 0.35)) : 1.0;
  c = mix(c, mix(u_i1, u_i2, smoothstep(0.18, -0.2, sp.y)), smoothstep(0.215, 0.205, r) * cut);
  c += u_i2 * 0.3 * smoothstep(0.5, 0.18, r);
  if (uv.y < hz) {
    float y = hz - uv.y;
    float persp = 1.0 / (y + 0.002);
    vec2 g = vec2(q.x * persp * 0.55, persp * 0.4 + t * 1.4);
    vec2 f = abs(fract(g) - 0.5);
    float line = max(smoothstep(0.05, 0.0, f.x), smoothstep(0.05, 0.0, f.y)) * smoothstep(0.0, 0.18, y);
    c = mix(u_bg * 0.55, u_i2 * 0.18, smoothstep(0.4, 0.0, y));
    c += u_i3 * line * 0.9;
    c += u_i2 * 0.35 * smoothstep(0.03, 0.0, y);
  }
  return c;
}

/* 2016: ombre sunset, cloud bands, striped sun, shimmering sea */
vec3 sSunset(vec2 uv, vec2 q, float t) {
  float hz = 0.33;
  vec3 c = mix(u_i1, mix(u_i2, u_bg, 0.3), smoothstep(hz, hz + 0.28, uv.y));
  c = mix(c, u_bg, smoothstep(hz + 0.28, 0.98, uv.y));
  float cl = fbm(vec2(uv.x * 2.5 + t * 0.015, uv.y * 13.0));
  c = mix(c, u_i2 * 1.15, smoothstep(0.55, 0.78, cl) * smoothstep(hz + 0.05, hz + 0.4, uv.y) * 0.4);
  vec2 sp = q - vec2(0.0, hz - 0.5 + 0.07);
  float r = length(sp);
  float cut = sp.y < 0.07 ? step(0.3 + (0.07 - sp.y) * 2.2, fract(sp.y * 20.0)) : 1.0;
  c = mix(c, mix(u_i3, u_i1, smoothstep(0.2, -0.12, sp.y)), smoothstep(0.205, 0.195, r) * cut);
  c += u_i1 * 0.28 * smoothstep(0.55, 0.15, r);
  if (uv.y < hz) {
    float y = hz - uv.y;
    float w = noise(vec2(q.x * 30.0 / (y * 6.0 + 0.4), y * 90.0 - t * 1.6));
    vec3 sea = mix(u_bg * 1.25, u_i2 * 0.5, smoothstep(0.22, 0.0, y));
    float refl = smoothstep(0.14, 0.0, abs(q.x)) * step(0.55, w) * smoothstep(0.33, 0.0, y);
    c = sea + u_i1 * refl * 0.85 + u_i3 * 0.06 * w;
  }
  return c;
}

/* 2017: main stage: sweeping beams through haze, lasers, crowd */
vec3 sStage(vec2 uv, vec2 q, float t) {
  vec3 c = u_bg * 0.7;
  float haze = fbm(q * 2.4 + vec2(t * 0.05, -t * 0.08));
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    vec2 d = q - vec2(-0.62 + fi * 0.177, -0.56);
    float a = atan(d.x, d.y);
    float beam = smoothstep(0.07, 0.0, abs(a - sin(t * 0.55 + fi * 1.7) * 0.6)) * smoothstep(1.5, 0.0, length(d));
    c += pick3(mod(fi, 3.0)) * beam * (0.22 + 0.65 * haze);
  }
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    vec2 d = q - vec2(0.0, -0.5);
    c += u_i3 * smoothstep(0.006, 0.0, abs(atan(d.x, d.y) - sin(t * 1.2 + fi * 2.1) * 1.1)) * 0.55 * smoothstep(1.3, 0.2, length(d));
  }
  c += haze * 0.07;
  float crowd = step(uv.y, 0.075 + 0.03 * noise(vec2(uv.x * 38.0, 0.0)) + 0.012 * sin(uv.x * 80.0 + t * 3.0) * step(0.6, noise(vec2(uv.x * 9.0, t * 0.5))));
  return mix(c, vec3(0.0), crowd);
}

/* 2018: cochlea nebula: a glowing logarithmic spiral */
vec3 sSpiral(vec2 uv, vec2 q, float t) {
  vec2 p = q - vec2(0.0, -0.02);
  float r = length(p), a = atan(p.y, p.x);
  float s = a * 2.0 - log(r + 0.001) * 4.2 + t * 0.12;
  float neb = fbm(vec2(s * 0.5, r * 6.0) + t * 0.03);
  float glow = pow(0.5 + 0.5 * sin(s), 3.0) * smoothstep(0.95, 0.04, r) * (0.45 + neb);
  vec3 c = u_bg + mix(u_i1, u_i2, neb) * glow * 0.55;
  c += fbm(q * 3.0 - t * 0.02) * u_i2 * 0.08;
  c += u_i3 * 0.35 * smoothstep(0.16, 0.0, r);
  return c + step(0.996, hash(floor(gl_FragCoord.xy / 1.5))) * 0.6;
}

/* 2019: aurora curtains over a dark ridge */
vec3 sAurora(vec2 uv, vec2 q, float t) {
  vec3 c = mix(u_bg * 0.6, u_bg * 1.4, uv.y);
  c += step(0.996, hash(floor(gl_FragCoord.xy / 1.5))) * 0.7 * smoothstep(0.3, 1.0, uv.y);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float y0 = 0.5 + fi * 0.09 + 0.08 * sin(uv.x * 2.6 + t * 0.18 + fi * 2.0) + 0.07 * fbm(vec2(uv.x * 3.0 + fi, t * 0.05));
    float rays = 0.4 + 0.8 * fbm(vec2(uv.x * 26.0 + fi * 7.0, t * 0.25));
    float cur = smoothstep(y0 - 0.015, y0 + 0.01, uv.y) * exp(-(uv.y - y0) * (7.0 - fi)) * rays;
    c += pick3(fi) * cur * 0.55;
  }
  float ridge = 0.16 + 0.06 * fbm(vec2(uv.x * 4.0, 1.0)) + 0.03 * noise(vec2(uv.x * 30.0, 2.0));
  return mix(c, u_bg * 0.35, step(uv.y, ridge));
}

/* 2020: CRT feed: a drifting image with chromatic split, scanlines and a rolling bar */
float feed(vec2 p, float t) { return fbm(p * 2.2 + vec2(fbm(p * 1.5 + t * 0.07), fbm(p * 1.3 - t * 0.05)) * 1.8); }
vec3 sStream(vec2 uv, vec2 q, float t) {
  float row = floor(uv.y * 90.0);
  float glitch = step(0.985, hash(vec2(row, floor(t * 6.0)))) * 0.04;
  vec2 p = q + vec2(glitch, 0.0);
  float off = 0.006 + 0.004 * sin(t);
  vec3 img = vec3(feed(p + vec2(off, 0.0), t), feed(p, t), feed(p - vec2(off, 0.0), t));
  vec3 c = u_bg + img.r * u_i1 * 0.7 * vec3(1.0, 0.4, 0.8) + img.g * u_i1 * 0.25 + img.b * u_i3 * 0.45;
  c *= 0.82 + 0.18 * sin(gl_FragCoord.y * 1.6);
  c += 0.06 * smoothstep(0.06, 0.0, abs(fract(uv.y - t * 0.08) - 0.5));
  return c + (hash(gl_FragCoord.xy + t) - 0.5) * 0.08;
}

/* 2021: concrete room, light through a door, dust in the beams */
vec3 sReturn(vec2 uv, vec2 q, float t) {
  vec3 c = u_bg * (0.75 + 0.5 * fbm(uv * vec2(6.0, 18.0)));
  vec2 door = vec2(0.0, -0.12);
  vec2 d = q - door;
  float inDoor = step(abs(d.x), 0.12) * step(abs(d.y + 0.05), 0.25);
  float a = atan(d.x, -d.y);
  float rays = smoothstep(0.35, 0.95, fbm(vec2(a * 9.0, t * 0.08))) * smoothstep(1.2, 0.1, length(d)) * step(d.y, 0.2);
  c += u_acc * rays * 0.28 + vec3(1.0, 0.95, 0.85) * inDoor * 0.55;
  vec2 g = q * 18.0 + vec2(0.0, -t * 0.4);
  float mote = step(0.985, hash(floor(g))) * smoothstep(0.25, 0.0, length(fract(g) - 0.5));
  return c + mote * (0.3 + rays) * 0.9;
}

/* 2022: psychedelic marbling, the Fillmore palette pulled through itself */
vec3 sMarble(vec2 uv, vec2 q, float t) {
  vec2 p = q * 2.6;
  float w = fbm(p + 1.6 * vec2(fbm(p + t * 0.05), fbm(p + vec2(5.2, 1.3) - t * 0.04)));
  float b = sin(w * 18.0 + t * 0.4);
  vec3 c = mix(u_bg, u_acc, smoothstep(0.55, 0.95, b) * 0.4);
  c = mix(c, u_i2, smoothstep(-0.6, -0.95, b) * 0.28);
  c = mix(c, u_i3, smoothstep(0.88, 1.0, sin(w * 9.0 - t * 0.3)) * 0.35);
  return c * (0.78 + 0.25 * w);
}

/* 2023: the abyss: caustics from far above, marine snow, bioluminescence */
vec3 sAbyss(vec2 uv, vec2 q, float t) {
  float depth = 1.0 - uv.y;
  vec3 c = mix(u_bg * 0.35, u_bg * 1.6 + u_i2 * 0.03, smoothstep(0.3, 1.0, uv.y));
  vec2 p = q * 5.0;
  float ca = abs(sin(fbm(p + t * 0.12) * 6.0)) * abs(sin(fbm(p * 1.3 - t * 0.09) * 6.0));
  c += mix(u_i2, u_acc, 0.5) * pow(1.0 - ca, 10.0) * smoothstep(0.55, 1.0, uv.y) * 0.16;
  float rays = smoothstep(0.5, 0.9, fbm(vec2(q.x * 6.0 + q.y * 1.5, t * 0.05))) * smoothstep(0.3, 1.0, uv.y);
  c += u_i1 * rays * 0.05;
  vec2 g = q * vec2(26.0, 16.0) + vec2(sin(t * 0.3) * 0.3, t * 0.35);
  float snow = step(0.97, hash(floor(g))) * smoothstep(0.22, 0.0, length(fract(g) - 0.5));
  c += snow * 0.35;
  vec2 bg = q * 9.0;
  float bio = step(0.992, hash(floor(bg))) * smoothstep(0.5, 0.0, length(fract(bg) - 0.5)) * (0.5 + 0.5 * sin(t * 2.0 + hash(floor(bg)) * 30.0));
  return c + u_acc * bio * smoothstep(0.7, 0.1, uv.y) * 1.4;
}

/* 2024: 70s funk: stacked rainbow bands, warping */
vec3 sWonk(vec2 uv, vec2 q, float t) {
  vec3 c = u_bg - fbm(uv * 40.0) * 0.05;
  float y = uv.y + 0.06 * sin(uv.x * 5.0 + t * 0.6) + 0.04 * sin(uv.x * 11.0 - t * 0.9) + 0.03 * fbm(vec2(uv.x * 3.0, t * 0.1));
  float band = floor(y * 14.0);
  float k = mod(band, 5.0);
  vec3 col = k < 1.0 ? u_ink : (k < 2.0 ? u_i1 : (k < 3.0 ? u_i2 : (k < 4.0 ? u_i3 : u_bg)));
  float zone = smoothstep(0.18, 0.24, y) * smoothstep(0.72, 0.66, y);
  return mix(c, col, zone * 0.42);
}

/* 2025: risograph: two inks as halftone, off register */
vec3 sRiso(vec2 uv, vec2 q, float t) {
  vec3 c = u_bg - fbm(uv * 60.0) * 0.04;
  float f1 = fbm(q * 2.2 + vec2(t * 0.03, 0.0));
  float f2 = fbm(q * 2.0 + vec2(3.0, -t * 0.025));
  vec2 g1 = fract(gl_FragCoord.xy / 6.0) - 0.5;
  vec2 g2 = fract((gl_FragCoord.xy + vec2(2.5, 1.5)) / 6.0) - 0.5;
  float d1 = step(length(g1), smoothstep(0.35, 0.75, f1) * 0.62);
  float d2 = step(length(g2), smoothstep(0.38, 0.78, f2) * 0.62);
  float fade = 0.35 + 0.65 * smoothstep(0.95, 0.45, uv.y);
  c *= mix(vec3(1.0), u_i1, d1 * 0.5 * fade);
  c *= mix(vec3(1.0), u_i2, d2 * 0.42 * fade);
  return c;
}

/* 2026: Swiss kinetic grid: dots swelling with a travelling wave */
vec3 sSwiss(vec2 uv, vec2 q, float t) {
  vec3 c = u_bg;
  vec2 g = gl_FragCoord.xy / 18.0;
  vec2 cell = floor(g);
  vec2 cp = (cell + 0.5) * 18.0 / u_res.y;
  float wave = 0.5 + 0.5 * sin(length(cp - vec2(0.2, 0.3) * u_res / u_res.y) * 9.0 - t * 1.2);
  float r = 0.08 + 0.32 * wave * wave;
  float dotm = smoothstep(r, r - 0.06, length(fract(g) - 0.5));
  c = mix(c, u_ink, dotm * 0.16);
  vec2 o = vec2(0.5 * u_res.x / u_res.y - 0.12 + 0.03 * sin(t * 0.3), 0.36 + 0.03 * cos(t * 0.23));
  return mix(c, u_acc, smoothstep(0.17, 0.165, length(q - o)) * 0.85);
}

void main() {
  vec2 uv = v_uv;
  vec2 q = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  q += (u_mouse - 0.5) * 0.04;
  float t = u_time;
  vec3 c;
  float s = u_scene;
  if (s < 0.5) c = sTape(uv, q, t);
  else if (s < 1.5) c = sOutrun(uv, q, t);
  else if (s < 2.5) c = sSunset(uv, q, t);
  else if (s < 3.5) c = sStage(uv, q, t);
  else if (s < 4.5) c = sSpiral(uv, q, t);
  else if (s < 5.5) c = sAurora(uv, q, t);
  else if (s < 6.5) c = sStream(uv, q, t);
  else if (s < 7.5) c = sReturn(uv, q, t);
  else if (s < 8.5) c = sMarble(uv, q, t);
  else if (s < 9.5) c = sAbyss(uv, q, t);
  else if (s < 10.5) c = sWonk(uv, q, t);
  else if (s < 11.5) c = sRiso(uv, q, t);
  else c = sSwiss(uv, q, t);
  float vig = smoothstep(1.25, 0.25, length(q * vec2(0.9, 1.0)));
  c *= mix(0.72, 1.0, vig);
  c += (hash(gl_FragCoord.xy + fract(t)) - 0.5) * 0.025;
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

export type Inks = { bg: string; ink: string; acc: string; i1: string; i2: string; i3: string };

const rgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((x) => x + x).join('') : h.slice(0, 6);
  return [parseInt(v.slice(0, 2), 16) / 255, parseInt(v.slice(2, 4), 16) / 255, parseInt(v.slice(4, 6), 16) / 255];
};

export const sceneFor = (year: number) => Math.max(0, Math.min(12, year - 2014));

export type Renderer = {
  draw: (o: { time: number; scene: number; inks: Inks; mouse?: [number, number] }) => void;
  size: (w: number, h: number) => void;
  dispose: () => void;
};

/** Compiles the shader on a canvas. Returns null when WebGL or the compile isn't available. */
export function createRenderer(canvas: HTMLCanvasElement, preserve = false): Renderer | null {
  const gl = (canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: preserve, powerPreference: 'low-power' }) ??
    canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('[lineups] shader', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT);
  const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('[lineups] link', gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = { res: u('u_res'), time: u('u_time'), mouse: u('u_mouse'), scene: u('u_scene'), bg: u('u_bg'), ink: u('u_ink'), acc: u('u_acc'), i1: u('u_i1'), i2: u('u_i2'), i3: u('u_i3') };
  return {
    size(w, h) {
      canvas.width = Math.max(1, Math.round(w));
      canvas.height = Math.max(1, Math.round(h));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw({ time, scene, inks, mouse = [0.5, 0.5] }) {
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform1f(U.time, time);
      gl.uniform2f(U.mouse, mouse[0], mouse[1]);
      gl.uniform1f(U.scene, scene);
      gl.uniform3fv(U.bg, rgb(inks.bg));
      gl.uniform3fv(U.ink, rgb(inks.ink));
      gl.uniform3fv(U.acc, rgb(inks.acc));
      gl.uniform3fv(U.i1, rgb(inks.i1));
      gl.uniform3fv(U.i2, rgb(inks.i2));
      gl.uniform3fv(U.i3, rgb(inks.i3));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
