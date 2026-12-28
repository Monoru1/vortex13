import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { director } from "@/stage/director";
import { car, TOURS } from "@/data/cars";
import { useMeta, useWide } from "@/ui/hooks";

export default function Tours() {
  useMeta("Visites", "Quatre visites guidées : le coin de Gandini, au-delà de 380 km/h, l'année 2013, l'histoire des portes."); const wide = useWide(), [n, set] = useState(0);
  useEffect(() => { const s = TOURS[n].stops.at(-1)!.slug; director.show({ slug: s, name: car(s)!.name, wall: false, night: 0.55, ...(wide ? { x: 0.68, y: 0.72, w: 0.56 } : { y: 0.42, w: 0.98 }) }); }, [n, wide]);
  return (
    <div className="tours"><h1>Quatre visites</h1><p className="lead">Chacune tient en quelques minutes et suit une seule idée.</p>
      <ol>{TOURS.map((t, i) => <li key={t.id} className={i === n ? "now" : ""}><Link to={`/expositions/${t.id}`} onMouseEnter={() => set(i)} onFocus={() => set(i)}><span className="big">{t.title}</span><span className="sub">{t.line} {t.stops.length} voitures.</span></Link></li>)}</ol>
    </div>
  );
}
