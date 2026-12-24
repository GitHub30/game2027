// The sheet of paper everything is drawn on. Two pressure layers (background, foreground)
// are pressed against a grainy sheet in a fragment shader. Falls back to plain 2D.

import { rng, rgb, clamp } from './util.js';

const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS = `
precision highp float;
varying vec2 v;
uniform sampler2D tBg, tFg, tN;
uniform vec2 res;
uniform vec3 paper;
uniform vec2 reveal;   // background, foreground
uniform vec2 boil;     // wobble size in px: background, foreground
uniform vec2 sBg, sFg; // wobble phase
uniform float vig, veil;
uniform vec3 veilC;

vec4 press(sampler2D t, vec2 uv, float grain, float k) {
  vec4 c = texture2D(t, uv);
  float a = c.a;
  vec3 rgb = a > .003 ? c.rgb / a : vec3(0.);
  float soft = .16;
  float m = smoothstep(grain - soft, grain + soft, a * k * 1.06 - (1. - k) * .55) * smoothstep(0., .05, a);
  return vec4(rgb, m);
}
void main() {
  vec2 px = vec2(v.x, 1. - v.y) * res;
  vec4 n = texture2D(tN, px / 256.);
  float fibre = texture2D(tN, px / vec2(610., 95.)).a;
  float grain = clamp(n.r * .84 + .06, 0., .9);
  vec2 dB = (texture2D(tN, px / 900. + sBg).gb - .5) * boil.x;
  vec2 dF = (texture2D(tN, px / 700. + sFg).gb - .5) * boil.y;
  vec3 col = paper * (.955 + n.r * .06 + (fibre - .5) * .05);
  vec4 b = press(tBg, v + dB / res, grain, reveal.x);
  col = mix(col, b.rgb * (.94 + (1. - n.r) * .1), b.a);
  vec4 f = press(tFg, v + dF / res, grain, reveal.y);
  col = mix(col, f.rgb * (.95 + (1. - n.r) * .08), f.a);
  vec2 q = (v - .5) * vec2(min(res.x / res.y, 1.3), 1.15);
  col *= 1. - vig * smoothstep(.32, 1.05, length(q));
  col = mix(col, veilC, smoothstep(n.r * .5, n.r * .5 + .5, veil * 1.02));
  gl_FragColor = vec4(col, 1.);
}`;

/** Tileable noise. r: grain with a flat histogram, g/b: slow wobble, a: fibre. */
function noiseTile(size = 256) {
  const r = rng(20270101);
  const lattice = cells => {
    const g = new Float32Array(cells * cells).map(() => r());
    return (x, y) => {
      const fx = x / size * cells, fy = y / size * cells;
      const ix = Math.floor(fx), iy = Math.floor(fy);
      let u = fx - ix, w = fy - iy;
      u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w);
      const at = (i, k) => g[((k + cells) % cells) * cells + (i + cells) % cells];
      return (at(ix, iy) * (1 - u) + at(ix + 1, iy) * u) * (1 - w)
        + (at(ix, iy + 1) * (1 - u) + at(ix + 1, iy + 1) * u) * w;
    };
  };
  const a = lattice(128), b = lattice(74), c = lattice(26);
  const gx = lattice(9), gy = lattice(9), gx2 = lattice(23), gy2 = lattice(23), f = lattice(40);
  const n = size * size, h = new Float32Array(n), out = new Uint8Array(n * 4);
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) {
    h[i] = a(x, y) * .5 + b(x, y) * .38 + c(x, y) * .16 + r() * .2;
    out[i * 4 + 1] = 255 * (gx(x, y) * .7 + gx2(x, y) * .3);
    out[i * 4 + 2] = 255 * (gy(x, y) * .7 + gy2(x, y) * .3);
    out[i * 4 + 3] = 255 * f(x, y);
  }
  // Equalise, so "pressure 0.4" really does cover 40% of the paper.
  const order = Array.from(h.keys()).sort((p, q) => h[p] - h[q]);
  order.forEach((i, rank) => { out[i * 4] = 255 * rank / n; });
  return out;
}

export class Paper {
  constructor(canvas) {
    this.canvas = canvas;
    this.bg = document.createElement('canvas');
    this.fg = document.createElement('canvas');
    this.bgDirty = true;
    this.quality = 1;     // lowered by the stage when a device cannot keep up
    this.look = {
      paper: '#1c2747', bg: 1, fg: 1, boilBg: 1.2, boilFg: 2, vig: .45, veil: 0, veilColor: '#f3ead6',
    };
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (gl) {
      this.gl = gl;
      this._init();
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
      canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this._init(); this.bgDirty = true; });
    } else {
      this.c2d = canvas.getContext('2d');
    }
  }

  _init() {
    const { gl } = this;
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(pr, k)) });
    const tex = (unit, wrap) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      return t;
    };
    tex(0, gl.CLAMP_TO_EDGE); tex(1, gl.CLAMP_TO_EDGE); tex(2, gl.REPEAT);
    this._noise ??= noiseTile();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, this._noise);
    gl.uniform1i(this.u.tBg, 0); gl.uniform1i(this.u.tFg, 1); gl.uniform1i(this.u.tN, 2);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  }

  resize(w, h) {
    // Crisp on phones, but never more pixels than a mid-range GPU likes to fill.
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (w * h))) * this.quality;
    this.w = w; this.h = h; this.dpr = dpr;
    for (const c of [this.canvas, this.bg, this.fg]) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    this.bgDirty = true;
  }

  /** 2D context of a layer, cleared, in CSS pixels. */
  layer(name) {
    const ctx = this[name].getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this[name].width, this[name].height);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (name === 'bg') this.bgDirty = true;
    return ctx;
  }

  present(boilBg, boilFg) {
    const L = this.look;
    if (this.c2d) {
      const c = this.c2d;
      c.globalAlpha = 1; c.fillStyle = L.paper; c.fillRect(0, 0, this.canvas.width, this.canvas.height);
      c.globalAlpha = clamp(L.bg); c.drawImage(this.bg, 0, 0);
      c.globalAlpha = clamp(L.fg); c.drawImage(this.fg, 0, 0);
      if (L.veil > 0) { c.globalAlpha = clamp(L.veil); c.fillStyle = L.veilColor; c.fillRect(0, 0, this.canvas.width, this.canvas.height); }
      return;
    }
    if (this.lost) return;
    const { gl, u } = this;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    if (this.bgDirty) {
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.bg);
      this.bgDirty = false;
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.fg);
    const col = h => rgb(h).map(x => x / 255);
    gl.uniform2f(u.res, this.w, this.h);
    gl.uniform3fv(u.paper, col(L.paper));
    gl.uniform2f(u.reveal, L.bg, L.fg);
    gl.uniform2f(u.boil, L.boilBg, L.boilFg);
    gl.uniform2f(u.sBg, boilBg * .37, boilBg * .61);
    gl.uniform2f(u.sFg, boilFg * .43, boilFg * .29);
    gl.uniform1f(u.vig, L.vig);
    gl.uniform1f(u.veil, L.veil);
    gl.uniform3fv(u.veilC, col(L.veilColor));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
