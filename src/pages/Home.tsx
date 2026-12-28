import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Crossing, type Act } from "@/ui/Crossing";
import { car, inRoom, ROOMS } from "@/data/cars";
import { useMeta, useWide } from "@/ui/hooks";
import type { View } from "@/stage/stage";

export default function Home() {
  useMeta("VORTEX", "Vingt voitures de légende, quatre salles, une seule lumière. Un musée imaginaire où un tube lumineux révèle les carrosseries."); const wide = useWide(), [over, setOver] = useState<View | null>(null);
  const acts = useMemo<Act[]>(() => {
    const at = wide ? { y: 0.72, w: 0.6 } : { y: 0.55 };
    const rooms = ROOMS.map((r): Act => { const lead = car(r.lead)!; return { id: r.id, label: `Salle ${r.roman}, ${r.label}`, view: { slug: lead.slug, name: lead.name, ...at }, panel: (
      <div className="row"><div className="what"><h2>{r.title}</h2><p className="where">Salle {r.roman} : {r.label.toLowerCase()}, {r.period}</p></div><p className="say">{r.text}</p>
        <ul className="names" onMouseLeave={() => setOver(null)}>{inRoom(r.id).map((c) => <li key={c.slug}><Link to={`/vehicules/${c.slug}`} onMouseEnter={() => setOver({ slug: c.slug, name: c.name, ...at })} onFocus={() => setOver({ slug: c.slug, name: c.name, ...at })} onBlur={() => setOver(null)}>{c.name}</Link></li>)}</ul>
        <Link className="go" to={`/collections?salle=${r.id}`}>Entrer dans la salle {r.roman}</Link></div>) }; });
    return [
      { id: "entree", label: "Entrée", view: { slug: "mercedes-300-sl", name: "VORTEX", night: 1, ...at }, panel: (
        <div className="row open"><div className="what"><h1>La légende en silence.</h1></div><p className="say">Vingt voitures, quatre salles, une seule lumière. Elle est à vous : déplacez-la.</p><div className="acts"><Link className="go" to="/collections">Voir les vingt voitures</Link><Link className="go thin" to="/expositions">Suivre une visite</Link></div></div>) },
      ...rooms,
      { id: "suite", label: "La suite", view: { slug: "peugeot-onyx", name: "La suite", night: 0.8, ...at }, panel: (
        <div className="row"><div className="what"><h2>Quatre façons de continuer</h2></div><ul className="ways"><li><Link to="/histoire">La frise</Link><span>1954 à 2019, une voiture après l'autre</span></li><li><Link to="/moteurs">Les moteurs</Link><span>Huit architectures, que l'on fait tourner</span></li><li><Link to="/comparer">Le face-à-face</Link><span>Deux voitures, le tube entre elles</span></li><li><Link to="/garage">Votre garage</Link><span>Celles que vous garderiez</span></li></ul></div>) },
    ];
  }, [wide]);
  return <Crossing acts={acts} override={over} className="home" />;
}
