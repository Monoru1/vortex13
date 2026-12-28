import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { director } from "@/stage/director";
import { car, CARS } from "@/data/cars";
import { nf, useGarage, useMeta, useWide } from "@/ui/hooks";
export default function Garage() {
  useMeta("Votre garage", "Les voitures que vous garderiez, enregistrées dans ce navigateur."); const g = useGarage(), [q] = useSearchParams(), wide = useWide(), [n, setN] = useState(0), [msg, setMsg] = useState("");
  const shared = (q.get("voitures") ?? "").split(",").filter((s) => car(s)), list = shared.length ? shared : g.list.filter((s) => car(s)), cur = list[Math.min(n, list.length - 1)];
  useEffect(() => { const s = cur ?? "lamborghini-miura-sv"; director.show({ slug: s, name: cur ? car(s)!.name : "Vide", night: cur ? 0 : 1, wall: !cur, ...(wide ? { x: cur ? 0.68 : 0.5, y: 0.72, w: cur ? 0.56 : 0.6 } : { y: 0.42, w: 0.98 }) }); }, [cur, wide]);
  const move = (i: number, d: number) => { const l = [...g.list], j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; g.set(l); setN(j); };
  const share = async () => { const u = `${location.origin}/garage?voitures=${g.list.join(",")}`; try { await navigator.clipboard.writeText(u); setMsg("Lien copié."); } catch { setMsg(u); } };
  if (!list.length) return <section className="panel on alone"><div className="row"><div className="what"><h1>Votre garage est vide.</h1></div><p className="say">Sur chaque voiture, « La garder » la range ici. Rien ne quitte votre navigateur.</p><Link className="go" to="/collections">Choisir une première voiture</Link></div></section>;
  return (
    <div className="garage"><h1>{shared.length ? "Un garage partagé" : "Votre garage"}</h1><p className="lead">{list.length} voiture{list.length > 1 ? "s" : ""}, {nf(list.reduce((t, s) => t + car(s)!.ch, 0))} chevaux.</p>
      <ol>{list.map((s, i) => { const c = car(s)!; return <li key={s} className={i === n ? "now" : ""} onMouseEnter={() => setN(i)} onFocus={() => setN(i)}><Link to={`/vehicules/${s}`}><span className="big">{c.name}</span><span className="sub">{c.brand}, {c.year}</span></Link>{shared.length ? null : <span className="moves"><button type="button" onClick={() => move(i, -1)} disabled={!i}>Monter<span className="vh"> {c.name}</span></button><button type="button" onClick={() => move(i, 1)} disabled={i === list.length - 1}>Descendre<span className="vh"> {c.name}</span></button><button type="button" onClick={() => g.toggle(s)}>Retirer<span className="vh"> {c.name}</span></button></span>}</li>; })}</ol>
      {shared.length ? <button type="button" className="go" onClick={() => { g.set([...new Set([...g.list, ...shared])]); setMsg("Ajoutées à votre garage."); }}>Tout ajouter au mien</button> : <div className="acts"><button type="button" className="go" onClick={() => void share()}>Copier un lien vers ce garage</button>{list.length < CARS.length ? <Link className="go thin" to="/collections">En ajouter</Link> : null}</div>}<p role="status" className="tiny">{msg}</p></div>
  );
}
