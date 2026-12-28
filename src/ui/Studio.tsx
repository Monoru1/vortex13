import { useEffect, useRef, useState } from "react";
import { director } from "@/stage/director";
import type { Car } from "@/data/cars";
import masters from "@/data/masters.json";
import { useWide } from "./hooks";

/** Light Studio: the visitor holds the tube. */
export function Studio({ c, night = false }: { c: Car; night?: boolean }) {
  const box = useRef<HTMLDivElement>(null), wide = useWide(), [on, setOn] = useState(false), [x, setX] = useState(0.42), [a, setA] = useState(8), [i, setI] = useState(100), [dark, setDark] = useState(night), [air, setAir] = useState(false), [run, setRun] = useState(false), [msg, setMsg] = useState("");
  useEffect(() => { const io = new IntersectionObserver(([e]) => setOn(e.intersectionRatio > 0.55), { threshold: [0, 0.55, 1] }); io.observe(box.current!); return () => io.disconnect(); }, []);
  useEffect(() => { if (!on) return; director.hold(true); director.stage?.blowWind(air); director.show({ slug: c.slug, name: run ? String(c.kmh) : c.name, night: dark ? 1 : 0, speed: run ? Math.min(1, (c.kmh ?? 0) / 490) * 0.9 : 0, ...(wide ? { y: 0.72, w: 0.6 } : { y: 0.42, w: 0.96 }) }); return () => { director.hold(false); director.stage?.blowWind(false); }; }, [on, dark, air, run, c, wide]);
  useEffect(() => { if (on) director.light(x, (a * Math.PI) / 180, i / 100, 0.6); }, [on, x, a, i]);
  const drag = (e: React.PointerEvent) => { if (e.type === "pointermove" && !(e.buttons & 1) && e.pointerType === "touch") return; setX(e.clientX / innerWidth); if (e.buttons & 1) setA(Math.round((e.clientY / innerHeight - 0.4) * 110)); };
  const save = () => { const s = director.stage; if (!s) { setMsg("L'image a besoin du rendu lumineux, absent de ce navigateur."); return; } const m = masters.find((q) => q.car === c.slug)!, k = s.capture(), g = k.getContext("2d")!, u = Math.max(11, k.width / 110); g.font = `500 ${u}px "Instrument Sans Variable", sans-serif`; g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--text"); g.fillText(`VORTEX. ${c.full}, ${c.year}. Photographie : ${m.author}, ${m.license}, rééclairée.`, u * 2, k.height - u * 2);
    k.toBlob((b) => { if (!b) return; const l = document.createElement("a"); l.href = URL.createObjectURL(b); l.download = `vortex-${c.slug}.png`; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4000); setMsg("Votre affiche est enregistrée."); }, "image/png"); };
  return (
    <section ref={box} className="studio" aria-label="Studio de lumière">
      <div className="pad" onPointerDown={drag} onPointerMove={drag} aria-hidden="true" />
      <div className="plate desk"><h2>Éclairez-la vous-même</h2>
        <label>Position du tube<input type="range" min={0} max={100} value={Math.round(x * 100)} onChange={(e) => setX(+e.target.value / 100)} /></label>
        <label>Inclinaison<input type="range" min={-60} max={60} value={a} onChange={(e) => setA(+e.target.value)} aria-valuetext={`${a} degrés`} /></label>
        <label>Intensité<input type="range" min={0} max={200} value={i} onChange={(e) => setI(+e.target.value)} aria-valuetext={`${i} pour cent`} /></label>
        <div className="keys"><button type="button" aria-pressed={dark} onClick={() => setDark(!dark)}>Éteindre la salle</button><button type="button" aria-pressed={air} onClick={() => setAir(!air)}>Dessiner l'air</button>{c.kmh && c.kmh >= 280 ? <button type="button" aria-pressed={run} onClick={() => setRun(!run)}>{run ? "Freiner" : `La lancer à ${c.kmh} km/h`}</button> : null}<button type="button" onClick={save}>Garder l'affiche</button></div>
        <p className="tiny" role="status">{msg || (air ? "Le tracé de l'air est un dessin, pas un calcul de soufflerie." : "Faites glisser sur la voiture. L'éclairage est recalculé à partir d'une photographie.")}</p></div>
    </section>
  );
}
