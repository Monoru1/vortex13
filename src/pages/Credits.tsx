import { useEffect, useRef } from "react";
import { director } from "@/stage/director";
import { CARS, car } from "@/data/cars";
import masters from "@/data/masters.json";
import photos from "@/data/photos.json";
import sons from "@/data/sons.json";
import { useCover, useMeta } from "@/ui/hooks";

interface C { car: string; file: string; author: string; license: string; caption?: string; note?: string }
const url = (f: string) => `https://commons.wikimedia.org/wiki/${encodeURIComponent(f.replace(/ /g, "_")).replace(/%3A/g, ":")}`;
const licenceUrl = (l: string) => { const m = /^CC (BY(?:-SA)?) ([\d.]+)(?: ([a-z]{2}))?$/.exec(l.trim()); return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/${m[3] ? `${m[3]}/` : ""}` : /CC0/.test(l) ? "https://creativecommons.org/publicdomain/zero/1.0/" : null; };
const Row = ({ c }: { c: C }) => { const u = licenceUrl(c.license); return <li><b>{car(c.car)!.full}</b>{c.caption ? `, ${c.caption[0].toLowerCase()}${c.caption.slice(1)}` : ""}<br /><a href={url(c.file)} rel="noreferrer">{c.author}</a>, {u ? <a href={u} rel="noreferrer">{c.license}</a> : c.license}{c.note ? <><br /><i>{c.note}</i></> : null}</li>; };
export default function Credits() {
  useMeta("Crédits et licences", "Photographes, enregistrements, sources et licences du musée VORTEX."); const r = useRef<HTMLElement>(null); useCover(r); useEffect(() => director.show({ slug: "peugeot-onyx", name: "Crédits", night: 1 }, false), []);
  return (
    <article ref={r} className="sheet full credits"><h1>Crédits et licences</h1><p className="lead">Toutes les images et tous les enregistrements viennent de Wikimedia Commons. Merci à celles et ceux qui les ont faits et partagés.</p>
      <h2>Les vingt voitures</h2><p>Modifications : détourage, retouche locale des bords, estimation du relief et nouvel éclairage. Les images dérivées d'une photographie sous licence CC BY-SA sont partagées sous la même licence.</p><ul className="refs">{(masters as C[]).map((c) => <Row key={c.car} c={c} />)}</ul>
      <h2>Les photographies de détail</h2><p>Modifications : redimensionnement, et recadrage pour une image de la McLaren F1.</p><ul className="refs">{(photos as C[]).map((c) => <Row key={c.file} c={c} />)}</ul>
      <h2>Les enregistrements</h2><p>Modifications : extrait, passage en mono, volume égalisé.</p><ul className="refs">{(sons as C[]).map((c) => <Row key={c.car} c={c} />)}</ul>
      <h2>Les données</h2><p>Chiffres et dates relus sur les articles anglais de Wikipédia, complétés par la documentation d'époque. Les valeurs douteuses sont marquées « environ » ou laissées vides.</p><ul className="refs">{CARS.map((c) => <li key={c.slug}><a href={`https://en.wikipedia.org/wiki/${c.wiki}`} rel="noreferrer">{c.full}</a></li>)}</ul>
      <h2>Les outils</h2><p>Titres en Dela Gothic One, texte en Instrument Sans (licence OFL). Détourage avec IS-Net (Apache 2.0), relief avec Metric3D v2 (CC0). Les marques et les noms de modèles appartiennent à leurs propriétaires ; aucun ne parraine ce musée.</p></article>
  );
}
