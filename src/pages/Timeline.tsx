import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Crossing, type Act } from "@/ui/Crossing";
import { CARS } from "@/data/cars";
import { useMeta, useWide } from "@/ui/hooks";

const ORDER = [...CARS].sort((a, b) => a.year - b.year || CARS.indexOf(a) - CARS.indexOf(b)), A = 1954, Z = 2019;
export default function Timeline() {
  useMeta("La frise", "De 1954 à 2019, soixante-cinq ans d'automobile en vingt voitures et une seule ligne."); const wide = useWide(), [n, setN] = useState(0);
  const acts = useMemo<Act[]>(() => ORDER.map((c, i) => ({ id: c.slug, label: `${c.year}, ${c.full}`, view: { slug: c.slug, name: String(c.year), ...(wide ? { y: 0.72, w: 0.6 } : { y: 0.55 }) }, panel: <div className="row"><div className="what">{i ? <h2>{c.full}</h2> : <><h1 className="vh">La frise, 1954 à 2019</h1><h2>{c.full}</h2></>}<p className="where">{c.brand}, {c.country}</p></div><p className="say">{c.line}</p><Link className="go" to={`/vehicules/${c.slug}`}>L'approcher</Link></div> })), [wide]);
  const on = useCallback((i: number) => setN(i), []);
  const go = (i: number) => { const el = document.querySelector<HTMLElement>(".crossing")!; scrollTo({ top: el.offsetTop + i * innerHeight * 0.9 + 1, behavior: "instant" }); };
  return <><Crossing acts={acts} step={0.9} onact={on} className="time" /><div className="axis"><input type="range" min={0} max={ORDER.length - 1} step={1} value={n} onChange={(e) => go(+e.target.value)} aria-label="Remonter le temps" aria-valuetext={`${ORDER[n].year}, ${ORDER[n].full}`} /><div className="years" aria-hidden="true">{ORDER.map((c, i) => <i key={c.slug} className={i === n ? "now" : ""} style={{ left: `${((c.year - A) / (Z - A)) * 100}%` }} />)}<span hidden={n < 2}>{A}</span><b style={{ left: `${((ORDER[n].year - A) / (Z - A)) * 100}%` }}>{ORDER[n].year}</b><span hidden={n > ORDER.length - 4}>{Z}</span></div></div></>;
}
