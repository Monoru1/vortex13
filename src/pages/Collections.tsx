import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { director } from "@/stage/director";
import { ENV } from "@/stage/env";
import { CARS, ROOMS, roomOf, type Car } from "@/data/cars";
import { nf, useMeta, useWide } from "@/ui/hooks";

const SORTS: Record<string, [string, (c: Car) => number, (c: Car) => string]> = { annee: ["Année", (c) => c.year, (c) => String(c.year)], puissance: ["Puissance", (c) => -c.ch, (c) => `${nf(c.ch)} ch`], vitesse: ["Vitesse", (c) => -(c.kmh ?? 0), (c) => (c.kmh ? `${c.kmh} km/h` : "non mesurée")], hauteur: ["Hauteur", (c) => c.mm, (c) => `${(c.mm / 10).toFixed(0)} cm`] };
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export default function Collections() {
  const [q, setQ] = useSearchParams(), room = roomOf(q.get("salle") ?? q.get("collection")), sort = SORTS[q.get("tri") ?? ""] ? q.get("tri")! : "annee", text = q.get("recherche") ?? "", wide = useWide(), list = useRef<HTMLOListElement>(null), [now, setNow] = useState(0);
  useMeta(room ? `Salle ${room.roman}, ${room.label}` : "Les vingt voitures", "Vingt voitures dans quatre salles : classiques, supercars, hypercars et concept-cars. Filtrer, trier, chercher.");
  const cars = useMemo(() => { const t = plain(text.trim()); return CARS.filter((c) => (!room || c.room === room.id) && (!t || plain(`${c.full} ${c.brand} ${c.country} ${c.designer} ${c.year} ${c.engine.label}`).includes(t))).sort((a, b) => SORTS[sort][1](a) - SORTS[sort][1](b)); }, [room, sort, text]);
  const put = (k: string, v: string | null) => { const n = new URLSearchParams(q); n.delete("collection"); if (v) n.set(k, v); else n.delete(k); setQ(n, { replace: k === "recherche", preventScrollReset: true }); };
  const show = useCallback((c?: Car) => { if (c) director.show({ slug: c.slug, name: c.name, wall: false, ...(wide ? { x: 0.68, y: 0.7, w: 0.56 } : { x: 0.5, y: 0.41, w: 0.98 }) }); }, [wide]);
  const key = cars.map((c) => c.slug).join(); const first = useRef(true);
  useEffect(() => { setNow(0); if (!first.current && list.current && scrollY > 0) scrollTo({ top: 0, behavior: "instant" }); first.current = false; }, [key]);
  useEffect(() => { show(cars[Math.min(now, cars.length - 1)]); }, [now, cars, show]);
  useEffect(() => { let raf = 0; const f = () => { raf = 0; const it = list.current?.children; if (!it) return; const line = innerHeight * (wide ? 0.5 : 0.68); let best = 0, d = 1e9; for (let i = 0; i < it.length; i++) { const r = it[i].getBoundingClientRect(), k = Math.abs(r.top + r.height / 2 - line); if (k < d) { d = k; best = i; } } setNow(best); }; const ask = () => { if (!raf) raf = requestAnimationFrame(f); }; addEventListener("scroll", ask, { passive: true }); return () => { removeEventListener("scroll", ask); cancelAnimationFrame(raf); }; }, [key, wide]);
  return (
    <div className="cars">
      <div className="bar" style={{ background: `color-mix(in srgb, ${cars[now] ? ENV[cars[now].slug].floor : "var(--floor)"} 99.6%, transparent)` }}>
        <h1>{room ? room.title : "Vingt voitures"}</h1>
        <div className="picks" role="group" aria-label="Salles"><button type="button" aria-pressed={!room} onClick={() => put("salle", null)}>Toutes</button>{ROOMS.map((r) => <button type="button" key={r.id} aria-pressed={room?.id === r.id} onClick={() => put("salle", r.id)}>{r.label}</button>)}</div>
        <div className="finds"><label>Trier par <select value={sort} onChange={(e) => put("tri", e.target.value === "annee" ? null : e.target.value)}>{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v[0].toLowerCase()}</option>)}</select></label><label className="seek"><span className="vh">Chercher une voiture</span><input type="search" placeholder="Chercher" value={text} onChange={(e) => put("recherche", e.target.value || null)} /></label></div>
        <p className="vh" role="status">{cars.length} voiture{cars.length > 1 ? "s" : ""}</p>
      </div>
      {cars.length ? <ol ref={list} className="list">{cars.map((c, i) => <li key={c.slug} className={i === now ? "now" : i < now - 1 ? "past" : ""}><Link to={`/vehicules/${c.slug}`} onMouseEnter={() => wide && setNow(i)} onFocus={() => setNow(i)}><span className="big">{c.name}</span><span className="sub">{c.brand}, {sort === "annee" ? c.year : `${c.year}, ${SORTS[sort][2](c)}`}</span></Link></li>)}</ol>
        : <p className="none">Aucune voiture ne correspond. <button type="button" className="go thin" onClick={() => setQ({}, { replace: true })}>Tout afficher</button></p>}
    </div>
  );
}
