import { useEffect, useRef, useState } from "react";
import { director } from "@/stage/director";
import { CARS, car } from "@/data/cars";
import { useLatest } from "./hooks";

const wait = (ms: number, s: AbortSignal) => new Promise<void>((ok, no) => { const t = setTimeout(ok, ms); s.addEventListener("abort", () => { clearTimeout(t); no(new Error("stop")); }, { once: true }); });
/** The museum shows itself. Escape, the button or a click ends it. */
export function Cinema({ from, onEnd }: { from: string; onEnd: (slug: string) => void }) {
  const [slug, setSlug] = useState(from), [line, setLine] = useState(""), btn = useRef<HTMLButtonElement>(null), at = useLatest(slug), end = useLatest(onEnd);
  useEffect(() => {
    const ab = new AbortController(), s = ab.signal, root = document.documentElement; root.classList.add("cinema"); director.hold(true); btn.current?.focus(); let full = false; void root.requestFullscreen?.().then(() => { full = true; }).catch(() => undefined);
    const stop = () => end.current(at.current), key = (e: KeyboardEvent) => { if (e.key === "Escape") stop(); }, fs = () => { if (full && !document.fullscreenElement) stop(); }; addEventListener("keydown", key); document.addEventListener("fullscreenchange", fs);
    let raf = 0; const sweep = (a: number, b: number, ms: number) => { cancelAnimationFrame(raf); const t0 = performance.now(); const f = (n: number) => { const t = Math.min(1, (n - t0) / ms); director.light(a + (b - a) * t, 0.12, 1.1, 0.5); if (t < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
    void (async () => { try { for (let k = CARS.findIndex((c) => c.slug === from); ; k = (k + 1) % CARS.length) { const c = CARS[k], n = CARS[(k + 1) % CARS.length], v = { slug: c.slug, name: c.name }, [f, g] = c.focus; setSlug(c.slug); setLine(""); director.preload([n.slug]);
      director.show({ ...v, night: 1, wall: false }); sweep(-0.1, 0.9, 5200); await wait(4600, s); setLine(f.title); director.show({ ...v, night: 0.8, wall: false, zoom: { x: f.x, y: f.y, k: f.k } }); sweep(0.9, 0.3, 3600); await wait(3600, s); setLine(g.title); director.show({ ...v, night: 0.8, wall: false, zoom: { x: g.x, y: g.y, k: g.k } }); sweep(0.3, 0.75, 3600); await wait(3600, s); setLine(`${c.brand} ${c.full}, ${c.year}`); director.show(v); sweep(0.75, 0.2, 4600); await wait(4800, s); } } catch { /* ended */ } })();
    return () => { ab.abort(); cancelAnimationFrame(raf); root.classList.remove("cinema"); director.hold(false); removeEventListener("keydown", key); document.removeEventListener("fullscreenchange", fs); if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined); };
  }, [from, at, end]);
  return <div className="film" role="dialog" aria-modal="true" aria-label="Mode cinéma" onClick={() => onEnd(slug)}><p aria-live="polite">{line || <span className="vh">{car(slug)!.full}</span>}</p><button ref={btn} type="button" className="go">Quitter</button></div>;
}
