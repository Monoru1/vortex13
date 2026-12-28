import { useEffect, useRef, type ReactNode } from "react";
import { director } from "@/stage/director";
import { Stage, type View } from "@/stage/stage";
import { accent, ENV } from "@/stage/env";

export interface Act { id: string; view: View; label: string; panel: ReactNode }
/** A sequence of frames cut one from the other by the tube. The scroll carries the tube; texts are cut by the same line. */
export function Crossing({ acts, step = 1.2, start, override, onact, className = "" }: { acts: Act[]; step?: number; start?: string | null; override?: View | null; onact?: (i: number) => void; className?: string }) {
  const box = useRef<HTMLDivElement>(null), panels = useRef<(HTMLElement | null)[]>([]), over = useRef(override), cur = useRef(-1), redraw = useRef<() => void>(() => undefined);
  useEffect(() => { over.current = override; redraw.current(); }, [override]);
  useEffect(() => {
    const el = box.current!; let raf = 0, lastA = -1, lastP = -1;
    const draw = () => {
      raf = 0; const H = innerHeight, W = el.clientWidth, y = -el.getBoundingClientRect().top, s = Math.min(acts.length - 1, Math.max(0, y / (H * step))); let i = Math.min(acts.length - 1, Math.floor(s + 1e-4)); const f = s - i;
      let p = Math.min(1, Math.max(0, (f - 0.3) / 0.7)); p = p * p * (3 - 2 * p); if (director.calm) p = f > 0.6 ? 1 : 0; if (p >= 0.999 && i < acts.length - 1) { i++; p = 0; }
      const next = p > 0 ? acts[i + 1] : null; const o = over.current && !p ? over.current : null;
      if (o) director.show(o); else if (lastA === -2) director.show(acts[i].view); else director.blend(acts[i].view, next?.view ?? null, p); lastA = o ? -2 : i; lastP = p; void lastP;
      if (director.isTouch) director.light(0.2 + 0.6 * Math.min(1, f * 2.2 + (i % 2) * 0.15));
      const [x0, x1] = Stage.edge(p, W, H); panels.current.forEach((q, k) => { if (!q) return; const on = k === i || (k === i + 1 && p > 0); q.classList.toggle("on", on); q.style.clipPath = !on || !p ? "" : k === i ? `polygon(0 0,${x0}px 0,${x1}px 100%,0 100%)` : `polygon(${x0}px 0,100% 0,100% 100%,${x1}px 100%)`; });
      const now = p > 0.5 ? i + 1 : i; if (now !== cur.current) { cur.current = now; onact?.(now); director.preload([now + 1, now - 1].filter((k) => acts[k]).map((k) => acts[k].view.slug)); }
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); }; redraw.current = ask;
    const go = (id: string) => { const k = acts.findIndex((a) => a.id === id); if (k >= 0) scrollTo({ top: el.getBoundingClientRect().top + scrollY + k * innerHeight * step + 1, behavior: "instant" }); };
    const k0 = start ?? location.hash.slice(1); if (k0) go(k0); draw(); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask); cur.current = -1; };
  }, [acts, step, start, onact]);
  const focus = (k: number) => { if (panels.current[k]?.classList.contains("on") || !box.current) return; scrollTo({ top: box.current.getBoundingClientRect().top + scrollY + k * innerHeight * step + 1, behavior: "instant" }); };
  return (
    <div ref={box} className={`crossing ${className}`} style={{ height: `calc(${(acts.length - 1) * step * 100}vh + 100svh)` }}>
      <div className="hang">{acts.map((a, k) => { const E = ENV[a.view.slug], n = a.view.night; return (
        <section key={a.id} id={a.id} aria-label={a.label} ref={(q) => { panels.current[k] = q; }} onFocusCapture={() => focus(k)} className={`panel ${k ? "" : "on"}`} style={{ "--text": n ? "#f4efe6" : E.text, "--floor": n ? "#0a0908" : E.floor, "--ink": accent(a.view.slug, n), "--wall": n ? "#050505" : E.wall } as React.CSSProperties}>{a.panel}</section>); })}
      </div>
    </div>
  );
}
