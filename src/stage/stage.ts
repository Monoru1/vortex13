import geo from "../data/geo.json";
import { FRAG, VERT } from "./shader";
import { ENV, type Env } from "./env";

type Geo = Record<string, { w: number; h: number; g: number[]; t: number[]; f: number }>;
export const picture = (slug: string, part = "") => `/voitures/${slug}${part}.webp?${__CARS__}`;
export const GEO = geo as Geo;
/** What the wall says behind a car, and how the car stands in the frame. */
export interface View { slug: string; name: string; zoom?: { x: number; y: number; k: number }; night?: number; x?: number; y?: number; w?: number; wall?: boolean; speed?: number }
interface Car { slug: string; T: WebGLTexture; N: WebGLTexture; S: WebGLTexture; W: number; used: number }
interface Wall { tex: WebGLTexture; key: string; w: number; h: number; x: number; y: number }

const FONT = '"Dela Gothic One"';
const lin = (h: string) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const same = (a: View | null, b: View | null) => !!a && !!b && a.slug === b.slug && (a.night ?? 0) === (b.night ?? 0) && a.name === b.name;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** The five numbers every pose is made of; they ease towards their target. */
interface Pose { zx: number; zy: number; zk: number; night: number; x: number; y: number; w: number; sp: number }

export interface Layout { left: number; top: number; width: number; height: number; name: { size: number; x: number; y: number; lines: string[] } }
let pen: CanvasRenderingContext2D | null = null; const widths = new Map<string, number>();
/** Width of a name in Dela Gothic One, for a size of one. */
function widthOf(t: string) { const k = widths.get(t); if (k) return k; pen ??= document.createElement("canvas").getContext("2d")!; const on = document.fonts.check(`100px ${FONT}`); pen.font = `100px ${FONT}, sans-serif`; const w = on ? pen.measureText(t).width / 100 : t.length * 0.74; if (on) widths.set(t, w); return w; }
/** Shared by the shader and by the plain image shown before (or instead of) it. */
export function layout(slug: string, name: string, W: number, H: number, o: { x?: number; y?: number; w?: number } = {}): Layout {
  const g = GEO[slug], a = g.w / g.h, tall = H > W * 1.05;
  const width = (o.w ?? (tall ? 1.12 : 0.66)) * (tall ? Math.min(W, H * 0.62) : Math.min(W, H * 1.72));
  const height = width / a, ground = (o.y ?? (tall ? 0.61 : 0.83)) * H;
  const left = (o.x ?? 0.5) * W - width / 2, top = ground - height * Math.max(...g.g);
  const words = name.split(" "), lines = tall && words.length > 1 && name.length > 7 ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")] : [name];
  const size = Math.min((W * (tall ? 0.9 : 0.92)) / Math.max(...lines.map(widthOf)), H * (tall ? 0.2 : 0.4));
  return { left, top, width, height, name: { size, x: W / 2, y: tall ? H * 0.13 : Math.max(H * 0.13, top + height * 0.18 - size * 0.62), lines } };
}

export class Stage {
  readonly canvas: HTMLCanvasElement;
  private gl!: WebGL2RenderingContext; private pr!: WebGLProgram; private loc = new Map<string, WebGLUniformLocation | null>();
  private cars = new Map<string, Promise<Car>>(); private ready = new Map<string, Car>(); private walls = new Map<string, Wall>();
  private a: View | null = null; private b: View | null = null; private p = 0;
  private pose: [Pose, Pose] = [{ zx: 0.5, zy: 0.5, zk: 1, night: 0, x: 0.5, y: 0, w: 1, sp: 0 }, { zx: 0.5, zy: 0.5, zk: 1, night: 0, x: 0.5, y: 0, w: 1, sp: 0 }];
  private light = { x: 0.8, a: 0.12, i: 1, tube: 0.4 }; private aim = { x: 0.8, a: 0.12, i: 1, tube: 0.4 }; private lean = { x: 0, y: 0, tx: 0, ty: 0 };
  private W = 0; private H = 0; private dpr = 1; private raf = 0; private last = 0; private lost = false; private asleep = false; private tick = 0; private wipe: { t0: number; ms: number; done: () => void } | null = null;
  private wind = 0; private blow = 0; private t = 0; soft = false; private slow = 0; private calm: boolean; private small: boolean;
  onfirst: (() => void) | null = null; onfail: ((why: string) => void) | null = null; private live = false; frames = 0;

  constructor(canvas: HTMLCanvasElement, calm: boolean) {
    this.canvas = canvas; this.calm = calm; this.small = Math.min(innerWidth, innerHeight) < 600;
    if (!this.init()) throw new Error("webgl2");
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.lost = true; cancelAnimationFrame(this.raf); this.raf = 0; });
    canvas.addEventListener("webglcontextrestored", () => { this.lost = false; this.cars.clear(); this.ready.clear(); this.walls.clear(); this.loc.clear(); if (this.init()) this.reload(); });
  }
  private init() {
    const gl = this.canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) return false; this.gl = gl;
    const info = gl.getExtension("WEBGL_debug_renderer_info"); const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); this.soft = /swiftshader|llvmpipe|software|basic render/i.test(name);
    // compiled off the main thread where the browser allows it: nothing is asked of the program before it is ready
    const par = gl.getExtension("KHR_parallel_shader_compile") as { COMPLETION_STATUS_KHR: number } | null, sh = (t: number, src: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, src); gl.compileShader(x); return x; }, V = sh(gl.VERTEX_SHADER, VERT), F = sh(gl.FRAGMENT_SHADER, FRAG), pr = gl.createProgram()!; gl.attachShader(pr, V); gl.attachShader(pr, F); gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); this.live = false;
    const done = () => {
      if (this.lost || gl.isContextLost()) return; if (par && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) { setTimeout(done, 20); return; }
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { this.onfail?.(gl.getShaderInfoLog(F) || gl.getProgramInfoLog(pr) || "shader"); return; }
      gl.useProgram(pr); this.pr = pr; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      ["TA", "NA", "SA", "WA", "TB", "NB", "SB", "WB"].forEach((n, i) => gl.uniform1i(this.u(n), i)); this.live = true; this.wake();
    }; setTimeout(done, 0); return true;
  }
  private u(n: string) { if (!this.loc.has(n)) this.loc.set(n, this.gl.getUniformLocation(this.pr, n)); return this.loc.get(n)!; }
  resize(W: number, H: number) {
    if (W === this.W && H === this.H) return; this.W = W; this.H = H; const cap = this.soft ? 0.55 : this.slow > 1 ? 1 : 1.6; this.dpr = Math.min(this.soft ? 0.55 : devicePixelRatio || 1, cap);
    this.canvas.width = Math.round(W * this.dpr); this.canvas.height = Math.round(H * this.dpr); this.gl.viewport(0, 0, this.canvas.width, this.canvas.height); this.walls.clear(); if (this.a) this.snap(0, this.a); if (this.b) this.snap(1, this.b); this.wake();
  }
  private image(src: string, premultiplied = false): Promise<WebGLTexture> {
    const gl = this.gl; return new Promise((ok, no) => {
      const i = new Image(); i.decoding = "async"; i.onerror = no; i.onload = () => {
        const put = () => { if (this.lost) return no(new Error("lost")); const t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiplied); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); ok(t); };
        (i.decode ? i.decode().catch(() => undefined) : Promise.resolve()).then(put);
      }; i.src = src;
    });
  }
  load(slug: string): Promise<Car> {
    let c = this.cars.get(slug); if (c) return c;
    c = Promise.all([this.image(picture(slug, this.small ? "-m" : "")), this.image(picture(slug, "-n")), this.image(picture(slug, "-s"))]).then(([T, N, S]) => { const car = { slug, T, N, S, W: this.small ? 1080 : 1920, used: performance.now() }; this.ready.set(slug, car); this.trim(); this.wake(); return car; });
    c.catch(() => this.cars.delete(slug)); this.cars.set(slug, c); return c;
  }
  /** Never keeps more than six cars in video memory. */
  private trim() { while (this.ready.size > 6) { const o = [...this.ready.values()].filter((c) => c.slug !== this.a?.slug && c.slug !== this.b?.slug).sort((x, y) => x.used - y.used)[0]; if (!o) return; for (const t of [o.T, o.N, o.S]) this.gl.deleteTexture(t); this.ready.delete(o.slug); this.cars.delete(o.slug); } }
  private reload() { const v = [this.a, this.b].filter(Boolean) as View[]; Promise.all(v.map((x) => this.load(x.slug))).then(() => this.wake()); }

  private target(v: View): Pose { const tall = this.H > this.W * 1.05; return { zx: v.zoom?.x ?? 0.5, zy: v.zoom?.y ?? 0.5, zk: v.zoom?.k ?? 1, night: v.night ?? 0, x: v.x ?? 0.5, y: v.y ?? (tall ? 0.61 : 0.83), w: v.w ?? (tall ? 1.12 : 0.66), sp: v.speed ?? 0 }; }
  private snap(i: 0 | 1, v: View) { Object.assign(this.pose[i], this.target(v)); }

  /** Shows one car. With `cross`, the tube sweeps the old one away. */
  async show(v: View, cross = true): Promise<void> {
    if (this.a?.slug === v.slug && this.a.name === v.name && !this.b) { this.a = v; this.wake(); return; }
    const t = ++this.tick; await this.load(v.slug); if (t !== this.tick) return;
    if (!this.a || !cross || this.calm) { this.a = v; this.b = null; this.wipe = null; this.p = 0; this.snap(0, v); this.wake(); return; }
    if (this.wipe) { this.wipe.done(); if (this.b) { this.a = this.b; Object.assign(this.pose[0], this.pose[1]); } }
    this.b = v; this.snap(1, v); this.pose[1].zk *= 1.06; await new Promise<void>((done) => { this.wipe = { t0: performance.now(), ms: 1100, done }; this.wake(); });
  }
  /** Scrubbed crossing, for scroll: p runs from 0 (a) to 1 (b). */
  blend(a: View, b: View | null, p: number) {
    if (this.wipe) { this.wipe.done(); this.wipe = null; } this.tick++; const na = !same(this.a, a), nb = !same(this.b, b);
    this.load(a.slug); if (b) this.load(b.slug); this.a = a; this.b = b && p > 0 ? b : null; this.p = p; if (na) this.snap(0, a); if (b && nb) this.snap(1, b); this.wake();
  }
  /** Position (0–1 of the frame), lean, strength of the light, and how much of the tube itself is seen. */
  aimLight(x: number, a?: number, i?: number, tube?: number) { this.aim.x = x; if (a != null) this.aim.a = a; if (i != null) this.aim.i = i; if (tube != null) this.aim.tube = tube; this.wake(); }
  blowWind(on: boolean) { this.blow = on ? 1 : 0; this.wake(); }
  /** The current frame as a picture. */
  capture(): HTMLCanvasElement { cancelAnimationFrame(this.raf); this.raf = 0; const keep = this.light.tube; this.frame(performance.now()); const c = document.createElement("canvas"); c.width = this.canvas.width; c.height = this.canvas.height; c.getContext("2d")!.drawImage(this.canvas, 0, 0); this.light.tube = keep; this.wake(); return c; }
  tilt(x: number, y: number) { if (this.calm) return; this.lean.tx = x; this.lean.ty = y; this.wake(); }
  setCalm(v: boolean) { this.calm = v; this.wake(); }
  sleep(v: boolean) { this.asleep = v; if (!v) this.wake(); }
  wake() { if (this.live && !this.raf && !this.lost && !this.asleep && this.W) this.raf = requestAnimationFrame(this.frame); }

  private wall(v: View, box: Layout): Wall {
    const key = `${v.slug}|${v.name}|${Math.round(box.name.size)}|${this.canvas.width}`; let w = this.walls.get(key); if (w) return w; const gl = this.gl, s = box.name.size * this.dpr, L = box.name.lines;
    const c = document.createElement("canvas"), x = c.getContext("2d")!; x.font = `${s}px ${FONT}, sans-serif`; const tw = Math.max(...L.map((l) => x.measureText(l).width)); c.width = Math.max(2, Math.ceil(tw + s * 0.1)); c.height = Math.max(2, Math.ceil(s * (0.98 * L.length + 0.2)));
    x.font = `${s}px ${FONT}, sans-serif`; x.textAlign = "center"; x.fillStyle = "#fff"; L.forEach((l, i) => x.fillText(l, c.width / 2, s * (0.84 + 0.98 * i)));
    const t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); for (const [k, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, q);
    if (this.walls.size > 6) { const [k, o] = this.walls.entries().next().value!; gl.deleteTexture(o.tex); this.walls.delete(k); }
    w = { tex: t, key, w: c.width, h: c.height, x: 0, y: 0 }; this.walls.set(key, w); return w;
  }
  private side(k: "A" | "B", v: View, po: Pose): boolean {
    const c = this.ready.get(v.slug); if (!c) return false; c.used = performance.now(); const gl = this.gl, D = this.dpr, g = GEO[v.slug], E: Env = ENV[v.slug], base = layout(v.slug, v.name, this.W, this.H, { x: po.x, y: po.y, w: po.w });
    const z = po.zk, fx = base.left + base.width * po.zx, fy = base.top + base.height * po.zy, cx = mix(fx, this.W * (this.W > this.H * 1.05 ? 0.5 : 0.5), z > 1.01 ? clamp((z - 1) * 2) : 0), cy = mix(fy, this.H * (this.W > this.H * 1.05 ? 0.5 : 0.36), z > 1.01 ? clamp((z - 1) * 2) : 0);
    const w = base.width * z, h = base.height * z, x = cx - w * po.zx, y = cy - h * po.zy, n = k === "A" ? 0 : 4, W = this.wall(v, base);
    [c.T, c.N, c.S, W.tex].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + n + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.uniform4f(this.u("B" + k), x * D, y * D, w * D, h * D); gl.uniform1fv(this.u("G" + k + "[0]"), g.g);
    const nt = po.night, dark = (h: string, f: number) => lin(h).map((q) => q * mix(1, f, nt)); gl.uniform3fv(this.u("E" + k + "[0]"), [...dark(E.wall, 0.012), ...dark(E.horizon, 0.05), ...dark(E.floor, 0.02), ...(lin(E.ink)[1] > 0.12 || nt < 0.3 ? dark(E.ink, 0.3) : dark(E.horizon, 0.5))]);
    const nz = 1 + (z - 1) * 0.35; gl.uniform4f(this.u("Y" + k), W.w * nz, W.h * nz, v.wall === false ? 0 : 1, Math.max(...g.g)); gl.uniform4f(this.u("V" + k), base.name.x * D - (W.w * nz) / 2 + (0.5 - po.zx) * (z - 1) * this.W * 0.3 * D, base.name.y * D - W.h * (nz - 1) * 0.5, po.sp, g.f);
    gl.uniform4f(this.u("P" + k), E.bright * (1 - nt), mix(E.gloss, 0.4, nt), mix(1, 0.16, nt), Math.max(0, Math.log2(c.W / (w * D)))); return true;
  }
  private frame = (now: number) => {
    this.raf = 0; if (this.lost || this.asleep || !this.a) return; const dt = Math.min(50, now - (this.last || now)); this.last = now; const gl = this.gl; let busy = false;
    const e = (k: number) => (this.calm ? 1 : 1 - Math.exp(-dt / k)); const go = <T extends object>(o: T, t: T, k: number) => { for (const q of Object.keys(t) as (keyof T)[]) { const d = (t[q] as number) - (o[q] as number); if (Math.abs(d) > 0.0004) { (o[q] as number) += d * e(k); busy = true; } } };
    go(this.pose[0], this.target(this.a), this.a.speed ? 700 : 260); if (this.b) go(this.pose[1], this.target(this.b), this.b.speed ? 700 : 260); go(this.light, this.aim, 130);
    const dx = this.lean.tx - this.lean.x, dy = this.lean.ty - this.lean.y; if (Math.abs(dx) + Math.abs(dy) > 0.002) { this.lean.x += dx * e(180); this.lean.y += dy * e(180); busy = true; }
    if (Math.abs(this.blow - this.wind) > 0.004) { this.wind += (this.blow - this.wind) * e(300); busy = true; } if (this.wind > 0.01) { this.t += dt / 1000; if (!this.calm) busy = true; }
    let p = this.p; if (this.wipe) { const t = clamp((now - this.wipe.t0) / this.wipe.ms); p = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; busy = true; if (t >= 1) { const d = this.wipe.done; this.a = this.b; Object.assign(this.pose[0], this.pose[1]); this.b = null; this.wipe = null; this.p = p = 0; d(); } }
    const D = this.dpr, okA = this.side("A", this.a!, this.pose[0]), okB = !!this.b && this.side("B", this.b, this.pose[1]); if (!okA) return;
    const slope = -0.1, span = this.W + Math.abs(slope) * this.H, crossing = okB && p > 0 ? p : 0, edge = this.W / 2 + span / 2 - span * crossing, pull = crossing ? clamp(Math.min(crossing, 1 - crossing) * 14) : 0;
    gl.uniform2f(this.u("uR"), this.canvas.width, this.canvas.height); gl.uniform2f(this.u("uP"), this.lean.x * 0.02, this.lean.y * 0.014); gl.uniform3f(this.u("uW"), edge * D, slope, crossing > 0 ? 1 : 0);
    gl.uniform4f(this.u("uL"), mix(this.light.x * this.W, edge, pull) * D, this.light.a, Math.max(this.light.i, pull), Math.max(this.light.tube, pull * 1.5)); gl.uniform3f(this.u("uT"), 1, 0.955, 0.875);
    const go0 = GEO[this.a!.slug]; gl.uniform3f(this.u("uF"), this.wind, this.t, go0.f); gl.uniform1fv(this.u("uR0[0]"), go0.t);
    gl.drawArrays(gl.TRIANGLES, 0, 3); this.frames++; if (this.onfirst) { this.onfirst(); this.onfirst = null; }
    if (busy) { if (dt > 45 && !this.soft) { if (++this.slow === 24) { this.slow = 2; const w = this.W; this.W = 0; this.resize(w, this.H); this.slow = -1e6; } } else if (this.slow > 0 && this.slow < 24) this.slow = Math.max(0, this.slow - 0.5); this.raf = requestAnimationFrame(this.frame); } else this.last = 0;
  };
  /** Where the crossing line stands, in per cent of the frame, for the texts that are cut by the same tube. */
  static edge(p: number, W: number, H: number) { const s = -0.1, span = W + Math.abs(s) * H; const x = W / 2 + span / 2 - span * p; return [x - (H / 2) * s, x + (H / 2) * s] as const; }
}
