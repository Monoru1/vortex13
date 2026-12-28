import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { director } from "@/stage/director";
import { ENV } from "@/stage/env";
import { car, ROOMS } from "@/data/cars";
import photos from "@/data/photos.json";
import { useCover, useMeta } from "@/ui/hooks";

const srcset = (p: (typeof photos)[number]) => `/photos/${p.id}-m.webp ${Math.round((p.w * 800) / Math.max(p.w, p.h))}w, /photos/${p.id}.webp ${p.w}w`;
export default function Gallery() {
  useMeta("Photographies", "Volants, moteurs, ailerons, signatures : les détails des vingt voitures."); const box = useRef<HTMLDivElement>(null), dlg = useRef<HTMLDialogElement>(null), strip = useRef<HTMLUListElement>(null), [n, setN] = useState<number | null>(null), [tint, setTint] = useState(0); useCover(box);
  useEffect(() => { director.show({ slug: "ferrari-250-gto", name: "Détails", night: 1 }, false); }, []);
  useEffect(() => { if (n != null) { if (!dlg.current!.open) dlg.current!.showModal(); } else dlg.current?.close(); }, [n]);
  useEffect(() => { const el = strip.current!; let raf = 0, down = 0, from = 0, moved = false; const see = () => { raf = 0; const mid = el.getBoundingClientRect().left + el.clientWidth / 2; let b = 0, d = 1e9; [...el.children].forEach((c, i) => { const r = c.getBoundingClientRect(), k = Math.abs(r.left + r.width / 2 - mid); if (k < d) { d = k; b = i; } }); setTint(b); };
    const sc = () => { if (!raf) raf = requestAnimationFrame(see); }, pd = (e: PointerEvent) => { if (e.pointerType !== "mouse" || e.button) return; down = e.clientX; from = el.scrollLeft; moved = false; }, pm = (e: PointerEvent) => { if (!down) return; if (Math.abs(e.clientX - down) > 5) { moved = true; el.classList.add("drag"); } if (moved) el.scrollLeft = from - (e.clientX - down); }, pu = () => { down = 0; el.classList.remove("drag"); }, ck = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    el.addEventListener("scroll", sc, { passive: true }); el.addEventListener("pointerdown", pd); addEventListener("pointermove", pm); addEventListener("pointerup", pu); el.addEventListener("click", ck, true); return () => { cancelAnimationFrame(raf); el.removeEventListener("scroll", sc); el.removeEventListener("pointerdown", pd); removeEventListener("pointermove", pm); removeEventListener("pointerup", pu); el.removeEventListener("click", ck, true); }; }, []);
  const jump = (id: string) => { const i = photos.findIndex((p) => car(p.car)!.room === id), el = strip.current!, c = el.children[i] as HTMLElement; el.scrollTo({ left: c.offsetLeft - 24, behavior: director.calm ? "instant" : "smooth" }); }, E = ENV[photos[tint].car], p = n != null ? photos[n] : null, step = (d: number) => setN((v) => (v == null ? v : (v + d + photos.length) % photos.length));
  return (
    <div ref={box} className="sheet full gallery" style={{ background: E.floor, color: E.text }}><header><h1>De plus près</h1><p className="lead">{photos.length} photographies de détail, prises dans les musées, les salons et les paddocks.</p><div className="picks" role="group" aria-label="Aller à une salle">{ROOMS.map((r) => <button type="button" key={r.id} aria-pressed={car(photos[tint].car)!.room === r.id} onClick={() => jump(r.id)}>{r.label}</button>)}</div></header>
      <ul ref={strip} className="strip">{photos.map((q, i) => <li key={q.id} className={`h${i % 3}`}><button type="button" onClick={() => setN(i)}><img src={`/photos/${q.id}-m.webp`} srcSet={srcset(q)} sizes="(min-width: 900px) 46vw, 80vw" width={q.w} height={q.h} loading={i < 3 ? "eager" : "lazy"} decoding="async" draggable={false} alt={`${car(q.car)!.full}. ${q.caption}.`} /><span><b>{car(q.car)!.name}</b> {q.caption}</span></button></li>)}</ul>
      <dialog ref={dlg} className="viewer" aria-label="Photographie agrandie" onClose={() => setN(null)} onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>{p ? <><img key={p.id} src={`/photos/${p.id}.webp`} width={p.w} height={p.h} alt={`${car(p.car)!.full}. ${p.caption}.`} /><p><b>{car(p.car)!.full}.</b> {p.caption}. <span>{p.author}, {p.license}</span></p><div className="keys"><button type="button" onClick={() => step(-1)}>Précédente</button><button type="button" onClick={() => step(1)}>Suivante</button><Link to={`/vehicules/${p.car}`}>Voir la voiture</Link><button type="button" onClick={() => dlg.current?.close()}>Fermer</button></div></> : null}</dialog></div>
  );
}
