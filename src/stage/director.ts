/* The only door to the stage. Without WebGL it drives two plain pictures instead: same frames, same crossings, no relit bodywork. */
import { Stage, layout, type View } from "./stage";
import { accent, ENV } from "./env";

type Listener = () => void;
class Director {
  stage: Stage | null = null; calm = false; ink = ""; private host: HTMLElement | null = null; private layers: HTMLElement[] = []; private listeners = new Set<Listener>();
  private a: View | null = null; private b: View | null = null; private p = 0; private covers = new Set<Element>(); private held = false; private lx = 0.8; private touch = false;

  mount(host: HTMLElement) {
    this.host = host; const mq = matchMedia("(prefers-reduced-motion: reduce)"); const read = () => { this.calm = mq.matches || localStorage.getItem("vortex-calme") === "1"; this.stage?.setCalm(this.calm); document.documentElement.classList.toggle("calm", this.calm); };
    try { read(); } catch { this.calm = mq.matches; } mq.addEventListener("change", read); this.touch = matchMedia("(hover: none)").matches;
    this.layers = [0, 1].map((i) => { const d = document.createElement("div"); d.className = "plain"; d.innerHTML = '<p aria-hidden="true"></p><img alt="" decoding="async">'; if (i) d.hidden = true; host.append(d); return d; });
    const fit = () => { this.stage?.resize(host.clientWidth, host.clientHeight); this.plain(); }; new ResizeObserver(fit).observe(host);
    document.addEventListener("visibilitychange", () => this.rest()); addEventListener("pointermove", (e) => { if (e.pointerType !== "touch" && !this.held) { const x = e.clientX / innerWidth; this.light(x); this.stage?.tilt(x * 2 - 1, (e.clientY / innerHeight) * 2 - 1); } }, { passive: true });
    if (new URLSearchParams(location.search).get("rendu") === "simple") { host.dataset.rendu = "simple"; return; }
    const start = async () => {
      try { await document.fonts.load('40px "Dela Gothic One"'); const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); host.append(c); this.stage = new Stage(c, this.calm); this.stage.onfail = (why) => { console.warn("Rendu simple :", why); this.stage = null; host.dataset.rendu = "simple"; this.plain(); }; this.stage.onfirst = () => { c.classList.add("on"); host.dataset.rendu = "lumiere"; }; fit(); this.stage.aimLight(this.lx); if (this.a) { if (this.b) this.stage.blend(this.a, this.b, this.p); else void this.stage.show(this.a, false).catch(() => undefined); } this.rest(); }
      catch (e) { console.warn("Rendu simple :", e); this.stage = null; host.dataset.rendu = "simple"; }
    };
    // the plain picture paints first; the light comes right after
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 60)); requestAnimationFrame(() => idle(() => void start(), { timeout: 500 } as IdleRequestOptions));
  }
  on(f: Listener) { this.listeners.add(f); return () => void this.listeners.delete(f); }
  get view() { return this.a; }
  private tint() { const v = this.p > 0.5 && this.b ? this.b : this.a; if (!v) return; const key = v.slug + (v.night ? "n" : ""); if (key === this.ink) return; this.ink = key; const E = ENV[v.slug], r = document.documentElement.style; r.setProperty("--text", v.night ? "#f4efe6" : E.text); r.setProperty("--floor", v.night ? "#0a0908" : E.floor); r.setProperty("--wall", v.night ? "#050505" : E.wall); r.setProperty("--ink", accent(v.slug, v.night)); document.querySelector('meta[name="theme-color"]')?.setAttribute("content", v.night ? "#0a0908" : E.wall); this.listeners.forEach((f) => f()); }
  private plain() {
    if (!this.host) return; const W = this.host.clientWidth, H = this.host.clientHeight; if (!W) return;
    [this.a, this.b].forEach((v, i) => {
      const d = this.layers[i]; d.hidden = !v || (i === 1 && !this.p); if (!v || d.hidden) return; const E = ENV[v.slug], L = layout(v.slug, v.name, W, H, v), [t, im] = d.children as unknown as [HTMLElement, HTMLImageElement], k = v.zoom?.k ?? 1;
      d.style.background = v.night ? "linear-gradient(#070605,#1c1815 55%,#0b0a09 75%)" : `linear-gradient(${E.wall},${E.horizon} 58%,${E.floor} 74%)`; const src = `/voitures/${v.slug}${Math.min(W, H) < 600 ? "-m" : ""}.webp`; if (im.getAttribute("src") !== src) im.src = src;
      im.width = Math.round(L.width); im.height = Math.round(L.height); im.style.cssText = `left:${L.left}px;top:${L.top}px;width:${L.width}px;height:${L.height}px;transform-origin:${(v.zoom?.x ?? 0.5) * 100}% ${(v.zoom?.y ?? 0.5) * 100}%;transform:${k > 1 ? `translate(${W / 2 - L.left - L.width * v.zoom!.x}px,${H * 0.45 - L.top - L.height * v.zoom!.y}px) ` : ""}scale(${k});filter:${v.night ? "brightness(.5)" : "none"}`;
      t.textContent = v.wall === false ? "" : L.name.lines.join("\n"); t.style.cssText = `font-size:${L.name.size}px;top:${L.name.y}px;color:${v.night ? "#6d6254" : E.ink}`;
      if (i) { const [x, y] = Stage.edge(this.p, W, H); d.style.clipPath = `polygon(${x}px 0,100% 0,100% 100%,${y}px 100%)`; }
    });
  }
  show(v: View, cross = true) { this.a = v; this.b = null; this.p = 0; this.tint(); if (this.stage) void this.stage.show(v, cross).catch(() => undefined); this.plain(); }
  blend(a: View, b: View | null, p: number) { this.a = a; this.b = b; this.p = p; this.tint(); if (this.stage) this.stage.blend(a, b, p); if (!this.stage || this.host?.dataset.rendu !== "lumiere") this.plain(); }
  light(x: number, a?: number, i?: number, tube?: number) { this.lx = x; this.stage?.aimLight(x, a, i, tube); }
  /** While something else holds the light (studio, cinema), the pointer lets go of it. */
  hold(v: boolean) { this.held = v; if (!v) this.stage?.aimLight(this.lx, 0.12, 1, 0.4); }
  preload(slugs: string[]) { if (this.stage) slugs.forEach((s) => void this.stage!.load(s).catch(() => undefined)); }
  /** Opaque blocks that hide the stage put it to sleep. */
  cover(el: Element, yes: boolean) { if (yes) this.covers.add(el); else this.covers.delete(el); this.rest(); }
  private rest() { this.stage?.sleep(document.hidden || this.covers.size > 0); }
  setCalm(v: boolean) { this.calm = v; try { localStorage.setItem("vortex-calme", v ? "1" : "0"); } catch { /* private mode */ } this.stage?.setCalm(v); document.documentElement.classList.toggle("calm", v); this.listeners.forEach((f) => f()); }
  get isTouch() { return this.touch; }
}
export const director = new Director();
if (import.meta.env.DEV || location.search.includes("mesure")) (window as unknown as { vortex: Director }).vortex = director;
