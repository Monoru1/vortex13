import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { Crossing, type Act } from "@/ui/Crossing";
import { car, TOURS } from "@/data/cars";
import { useMeta, useWide } from "@/ui/hooks";
import Lost from "./Lost";

export default function Tour() { const { id } = useParams(), t = TOURS.find((x) => x.id === id); return t ? <Walk key={t.id} t={t} /> : <Lost />; }
function Walk({ t }: { t: (typeof TOURS)[number] }) {
  useMeta(t.title, `${t.line} ${t.text}`); const wide = useWide(), next = TOURS[(TOURS.indexOf(t) + 1) % TOURS.length];
  const acts = useMemo<Act[]>(() => {
    const at = wide ? { y: 0.72, w: 0.6 } : { y: 0.55 }, f = t.stops[0], l = t.stops.at(-1)!;
    return [
      { id: "depart", label: "Départ", view: { slug: f.slug, name: car(f.slug)!.name, night: 1, wall: false, ...at }, panel: <div className="row open"><div className="what"><h1>{t.title}</h1></div><p className="say">{t.text}</p></div> },
      ...t.stops.map((s, i): Act => { const c = car(s.slug)!; return { id: s.slug, label: c.full, view: { slug: s.slug, name: s.wall ?? c.name, speed: s.speed, ...at }, panel: <div className="row"><div className="what"><h2>{c.full}</h2><p className="where">{c.brand}, {c.year}. Étape {i + 1} sur {t.stops.length}</p></div><p className="say">{s.text}</p><Link className="go" to={`/vehicules/${c.slug}`}>Voir la {c.name} de près</Link></div> }; }),
      { id: "fin", label: "Fin de la visite", view: { slug: l.slug, name: "Fin", night: 1, ...at }, panel: <div className="row"><div className="what"><h2>La visite s'arrête ici</h2></div><div className="acts"><Link className="go" to={`/expositions/${next.id}`}>Visite suivante : {next.title}</Link><Link className="go thin" to="/collections">Continuer seul</Link></div></div> },
    ];
  }, [t, wide, next]);
  return <Crossing acts={acts} />;
}
