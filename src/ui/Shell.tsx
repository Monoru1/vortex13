import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { director } from "@/stage/director";
import { useCalm, useGarage, useSound } from "./hooks";

const LINKS = [["/collections", "Les voitures"], ["/expositions", "Visites"], ["/histoire", "La frise"], ["/moteurs", "Moteurs"], ["/galerie", "Photographies"], ["/comparer", "Comparer"]] as const;
export function Shell() {
  const host = useRef<HTMLDivElement>(null), dlg = useRef<HTMLDialogElement>(null), { pathname, hash } = useLocation(), snd = useSound(), calm = useCalm(), g = useGarage(), first = useRef(true); const [open, setOpen] = useState(false);
  useEffect(() => { if (!host.current!.childElementCount) director.mount(host.current!); }, []);
  useEffect(() => { dlg.current?.close(); setOpen(false); snd.stop(); if (!hash) scrollTo({ top: 0, behavior: "instant" }); if (first.current) { first.current = false; return; } document.getElementById("contenu")?.focus({ preventScroll: true }); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  const [solid, setSolid] = useState(false);
  useEffect(() => { const f = () => setSolid(scrollY > innerHeight * 0.45 && !document.querySelector(".crossing")); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, [pathname]);
  const tools = <><button type="button" className="tool" aria-pressed={snd.on} onClick={() => snd.set(!snd.on)}>{snd.on ? "Couper le son" : "Activer le son"}</button><button type="button" className="tool" aria-pressed={calm} onClick={() => director.setCalm(!calm)}>{calm ? "Animer" : "Figer les mouvements"}</button></>;
  return (
    <>
      <a className="skip" href="#contenu">Aller au contenu</a>
      <div ref={host} className="stage" />
      <header className={solid ? "top solid" : "top"}>
        <Link to="/" className="mark" aria-label="VORTEX, accueil">VORTEX</Link>
        <nav aria-label="Principale" className="wide">{LINKS.map(([to, t]) => <NavLink key={to} to={to}>{t}</NavLink>)}<NavLink to="/garage">Garage{g.list.length ? <b>{g.list.length}</b> : null}</NavLink></nav>
        <button type="button" className="burger" aria-expanded={open} onClick={() => { dlg.current?.showModal(); setOpen(true); }}>Menu</button>
      </header>
      <dialog ref={dlg} className="menu" aria-label="Menu" onClose={() => setOpen(false)}>
        <button type="button" className="shut" onClick={() => dlg.current?.close()}>Fermer</button>
        <nav aria-label="Menu">{[["/", "Entrée"], ...LINKS, ["/garage", `Garage${g.list.length ? ` (${g.list.length})` : ""}`], ["/contact", "Le musée"]].map(([to, t]) => <NavLink key={to} to={to} end={to === "/"}>{t}</NavLink>)}</nav><div className="tools">{tools}</div>
      </dialog>
      <main id="contenu" tabIndex={-1}><Outlet /></main>
      <footer className="end">
        <p><strong>VORTEX est un musée imaginaire.</strong> Aucune adresse, aucun billet, aucun lien avec les constructeurs cités. Les voitures, elles, sont réelles : photographies d'auteurs, sous licence libre.</p>
        <nav aria-label="Pied de page"><Link to="/contact">Le musée</Link><Link to="/credits">Crédits et licences</Link><Link to="/galerie">Photographies</Link></nav><div className="tools">{tools}</div>
      </footer>
    </>
  );
}
