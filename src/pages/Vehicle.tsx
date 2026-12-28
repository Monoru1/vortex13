import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useParams } from "react-router-dom";
import { director } from "@/stage/director";
import type { View } from "@/stage/stage";
import { car, CARS, inRoom, ROOMS, type Car, type Figure } from "@/data/cars";
import photos from "@/data/photos.json";
import sons from "@/data/sons.json";
import { Cinema } from "@/ui/Cinema";
import { ARCH, EngineView } from "@/ui/EngineView";
import { nf, useCover, useGarage, useMeta, useSound, useWide } from "@/ui/hooks";
import { Studio } from "@/ui/Studio";
import Lost from "./Lost";

export default function Vehicle() { const { slug } = useParams(), c = car(slug ?? ""); return c ? <Page key={c.slug} c={c} /> : <Lost />; }

const FIG: [Figure | "mm", string, string][] = [["ch", "Puissance", "ch"], ["kmh", "Vitesse de pointe", "km/h"], ["s", "De 0 à 100 km/h", "s"], ["kg", "Poids", "kg"], ["mm", "Hauteur", "mm"]];
/** One figure among the twenty cars: the tick of this car, and the others. */
export function Scale({ c, k, label, unit }: { c: Car; k: Figure | "mm"; label: string; unit: string }) {
  const v = c[k], all = CARS.map((x) => x[k]).filter((x): x is number => x != null), lo = Math.min(...all), hi = Math.max(...all), at = (x: number) => ((x - lo) / (hi - lo)) * 100, about = k !== "mm" && c.about?.includes(k), note = k !== "mm" ? c.notes?.[k] : undefined;
  return <div className="scale"><dt>{label}</dt><dd>{v == null ? <span className="nil">Non mesurée</span> : <><b>{about ? "≈ " : ""}{k === "s" ? String(v).replace(".", ",") : nf(v)}</b> {unit}</>}{note ? <small>{note}</small> : null}<span className="ruler" aria-hidden="true">{all.map((x, i) => <i key={i} style={{ left: `${at(x)}%` }} />)}{v != null ? <em style={{ left: `${at(v)}%` }} /> : null}</span></dd></div>;
}
function Beat({ on, children, className = "", label }: { on: () => void; children?: ReactNode; className?: string; label?: string }) {
  const r = useRef<HTMLElement>(null), f = useRef(on); f.current = on;
  useEffect(() => { let was = false; const g = () => { const q = r.current!.getBoundingClientRect(), m = innerHeight * 0.55, now = q.top <= m && q.bottom > m; if (now && !was) f.current(); was = now; }; g(); addEventListener("scroll", g, { passive: true }); return () => removeEventListener("scroll", g); }, []);
  return <section ref={r} className={`beat ${className}`} aria-label={label}>{children}</section>;
}
function Page({ c }: { c: Car }) {
  const wide = useWide(), snd = useSound(), g = useGarage(), nav = useNavigate(), [film, setFilm] = useState(false), room = ROOMS.find((r) => r.id === c.room)!, mates = inRoom(c.room), next = mates[mates.indexOf(c) + 1] ?? inRoom(ROOMS[(ROOMS.indexOf(room) + 1) % ROOMS.length].id)[0], son = sons.find((s) => s.car === c.slug), shots = photos.filter((p) => p.car === c.slug), sheet = useRef<HTMLDivElement>(null), wall = useRef<HTMLDivElement>(null);
  useMeta(`${c.brand} ${c.full}, ${c.year}`, `${c.line} ${c.story}`); useCover(sheet); useCover(wall);
  const flip = CARS.indexOf(c) % 2 === 1, base = useMemo<View>(() => ({ slug: c.slug, name: c.name }), [c]);
  const poses = useMemo(() => ({ hero: { ...base, ...(wide ? { y: 0.76, w: 0.64 } : { y: 0.6 }) }, side: { ...base, wall: false, night: c.room === "concept" ? 0.7 : 0, ...(wide ? { x: flip ? 0.3 : 0.7, y: 0.76, w: 0.6 } : { y: 0.4, w: 1 }) }, end: { slug: next.slug, name: next.name, night: 1, ...(wide ? { y: 0.72, w: 0.6 } : { y: 0.55 }) } }), [base, wide, flip, next, c.room]);
  useEffect(() => { director.show(poses.hero); director.preload([next.slug]); return () => document.documentElement.classList.remove("cinema"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const kept = g.has(c.slug);
  return (
    <article className={`car room-${c.room} ${flip ? "flip" : ""}`}>
      <Beat on={() => director.show(poses.hero)} className="hero"><div className="row"><div className="what"><h1>{c.brand} {c.full}</h1><p className="where">{c.year}, {c.country}. <Link to={`/collections?salle=${room.id}`}>Salle {room.roman}</Link></p></div><p className="say">{c.line}</p><div className="acts"><button type="button" className="go" onClick={() => setFilm(true)}>Mode cinéma</button><button type="button" className="go thin" aria-pressed={kept} onClick={() => g.toggle(c.slug)}>{kept ? "Dans votre garage" : "La garder"}</button></div></div></Beat>
      <Beat on={() => director.show(poses.side)} className="story"><div className="plate"><p className="tale">{c.story}</p><p>{c.turn}</p><p className="tiny">Dessin : {c.designer}. Teinte présentée : {c.paint.toLowerCase()}.</p></div></Beat>
      {c.focus.map((f, i) => <Beat key={f.title} on={() => director.show({ ...base, wall: false, night: c.room === "concept" ? 0.6 : 0, zoom: { x: f.x, y: f.y, k: wide ? f.k : f.k * 1.15 } })} className={`near n${i}`}><div className="plate"><h2>{f.title}</h2><p>{f.text}</p></div></Beat>)}
      <div ref={sheet} className="sheet full tech"><div className="motor"><div><h2>{c.engine.label}</h2><p>{c.engine.text}</p>
        {son ? <div className="tape"><button type="button" className="go" aria-pressed={snd.playing === c.slug} onClick={() => snd.play(c.slug)}>{snd.playing === c.slug ? "Arrêter" : "L'écouter"}</button><label>Volume<input type="range" min={0} max={100} value={Math.round(snd.volume * 100)} onChange={(e) => snd.setVolume(+e.target.value / 100)} /></label><p className="tiny">Enregistrement réel. {son.note} Prise de son : {son.author}, {son.license}.</p></div> : <p className="tiny">Aucun enregistrement libre de cette voiture n'a été trouvé. <Link to="/moteurs">La salle des moteurs</Link> en propose une version de synthèse.</p>}</div>
        <figure><EngineView id={c.engine.id} rpm={2400} /><figcaption>{c.slug === "peugeot-onyx" ? "Principe d'un V8, ralenti soixante fois." : `${ARCH[c.engine.id].name}, ralenti soixante fois : ${ARCH[c.engine.id].beat}.`}</figcaption></figure></div>
        <dl className="scales">{FIG.map(([k, l, u]) => <Scale key={k} c={c} k={k} label={l} unit={u} />)}</dl>
        <p className="tiny">Chaque trait est l'une des vingt voitures du musée. Production : {c.built}. Boîte : {c.box.toLowerCase()}. Transmission : {c.drive.toLowerCase()}. <a href={`https://en.wikipedia.org/wiki/${c.wiki}`} rel="noreferrer">Source des données</a></p></div>
      <Studio c={c} night={c.room === "concept"} />
      {shots.length ? <div ref={wall} className="sheet full wall">{shots.map((p, i) => <figure key={p.id} className={`s${i}`}><img src={`/photos/${p.id}.webp`} srcSet={`/photos/${p.id}-m.webp ${Math.round((p.w * 800) / Math.max(p.w, p.h))}w, /photos/${p.id}.webp ${p.w}w`} sizes="(min-width: 900px) 60vw, 100vw" width={p.w} height={p.h} loading="lazy" decoding="async" alt={`${c.full}. ${p.caption}.`} /><figcaption>{p.caption}. <span>{p.author}, {p.license}</span></figcaption></figure>)}</div> : null}
      <Beat on={() => director.show(poses.side)} className="after"><div className="plate"><h2>Ce qu'elle a laissé</h2><p className="tale">{c.legacy}</p><ul className="dates">{c.dates.map(([y, t], i) => <li key={i}><b>{y}</b>{t}</li>)}</ul><p><Link className="go thin" to={`/comparer?a=${c.slug}&b=${next.slug}`}>La mettre face à une autre</Link></p></div></Beat>
      <Beat on={() => director.show(poses.end)} className="hero onward"><div className="row"><div className="what"><h2>{next.brand} {next.full}</h2><p className="where">La voiture suivante, encore dans le noir.</p></div><Link className="go" to={`/vehicules/${next.slug}`}>Allumer</Link></div></Beat>
      {film ? createPortal(<Cinema from={c.slug} onEnd={(s) => { setFilm(false); if (s !== c.slug) nav(`/vehicules/${s}`); else director.show(poses.hero); }} />, document.body) : null}
    </article>
  );
}
