import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { director } from "@/stage/director";
import { car, CARS, type Car, type Figure } from "@/data/cars";
import { nf, useMeta, useWide } from "@/ui/hooks";

const ROWS: [Figure | "mm" | "year", string, string, -1 | 1][] = [["year", "Année", "", 1], ["ch", "Puissance", "ch", 1], ["kmh", "Vitesse de pointe", "km/h", 1], ["s", "De 0 à 100 km/h", "s", -1], ["kg", "Poids", "kg", -1], ["mm", "Hauteur", "mm", -1]];
export default function Compare() {
  const [q, setQ] = useSearchParams(), a = car(q.get("a") ?? "") ?? car("alfa-romeo-carabo")!, b = car(q.get("b") ?? "") ?? car(a.slug === "lamborghini-countach" ? "alfa-romeo-carabo" : "lamborghini-countach")!, [p, setP] = useState(0.5), wide = useWide(), pad = useRef<HTMLDivElement>(null);
  useMeta(`${a.name} face à ${b.name}`, "Deux voitures séparées par un tube de lumière."); useEffect(() => { director.hold(true); return () => director.hold(false); }, []);
  useEffect(() => { const at = wide ? { y: 0.7, w: 0.62 } : { y: 0.5 }; director.blend({ slug: b.slug, name: b.name, ...at }, { slug: a.slug, name: a.name, ...at }, Math.min(0.985, Math.max(0.015, 1 - p))); }, [a, b, p, wide]);
  const put = (k: "a" | "b", v: string) => { const n = new URLSearchParams({ a: a.slug, b: b.slug }); n.set(k, v); if (n.get("a") === n.get("b")) n.set(k === "a" ? "b" : "a", (k === "a" ? a : b).slug); setQ(n, { replace: true, preventScrollReset: true }); };
  const move = (e: React.PointerEvent) => { if (e.type === "pointerdown") (e.target as Element).setPointerCapture(e.pointerId); if (e.buttons & 1) setP(Math.min(1, Math.max(0, e.clientX / innerWidth))); };
  const pick = (k: "a" | "b", v: Car) => <label className={`side ${k}`}><span className="vh">{k === "a" ? "Voiture de droite" : "Voiture de gauche"}</span><select value={v.slug} onChange={(e) => put(k, e.target.value)}>{CARS.map((c) => <option key={c.slug} value={c.slug}>{c.brand} {c.full}</option>)}</select></label>;
  const val = (c: Car, k: Figure | "mm" | "year") => { const v = c[k]; return v == null ? "non mesuré" : k === "year" ? String(v) : `${k !== "mm" && c.about?.includes(k) ? "≈ " : ""}${k === "s" ? String(v).replace(".", ",") : nf(v)}`; };
  return (
    <div className="versus"><h1 className="vh">Comparer deux voitures</h1>
      <section className="duel" aria-label="Face-à-face"><div ref={pad} className="pad" onPointerDown={move} onPointerMove={move} aria-hidden="true" /><div className="ends">{pick("b", b)}{pick("a", a)}<label className="wipe"><span className="vh">Position du tube</span><input type="range" min={2} max={98} value={Math.round(p * 100)} onChange={(e) => setP(+e.target.value / 100)} /></label></div></section>
      <div className="sheet full facts"><table><caption className="vh">Caractéristiques comparées</caption><thead><tr><th scope="col"><Link to={`/vehicules/${b.slug}`}>{b.name}</Link></th><td /><th scope="col"><Link to={`/vehicules/${a.slug}`}>{a.name}</Link></th></tr></thead><tbody>{ROWS.map(([k, l, u, s]) => { const x = b[k], y = a[k], best = x != null && y != null && x !== y && k !== "year" ? ((x - y) * s > 0 ? 0 : 1) : -1; return <tr key={k}><td className={best === 0 ? "best" : ""}>{val(b, k)}</td><th scope="row">{l}{u ? `, ${u}` : ""}</th><td className={best === 1 ? "best" : ""}>{val(a, k)}</td></tr>; })}<tr><td>{b.engine.label}</td><th scope="row">Moteur</th><td>{a.engine.label}</td></tr><tr><td>{b.built}</td><th scope="row">Production</th><td>{a.built}</td></tr></tbody></table><p className="tiny">La valeur en couleur est la plus haute en puissance et en vitesse, la plus basse pour le reste. Les deux images sont mises à la même largeur, pas à la même échelle.</p></div></div>
  );
}
