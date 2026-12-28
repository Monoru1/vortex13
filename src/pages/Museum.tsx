import { useEffect } from "react";
import { Link } from "react-router-dom";
import { director } from "@/stage/director";
import { useMeta, useWide } from "@/ui/hooks";
export default function Museum() {
  useMeta("Le musée", "VORTEX est un musée imaginaire : pas d'adresse, pas de billet, vingt voitures réelles."); const wide = useWide();
  useEffect(() => director.show({ slug: "porsche-959", name: "Le musée", night: 0.35, ...(wide ? { x: 0.7, y: 0.72, w: 0.56 } : { y: 0.42, w: 0.98 }) }), [wide]);
  return (
    <article className="sheet"><h1>Un musée sans adresse</h1>
      <p className="lead">VORTEX n'existe qu'ici. Il n'y a ni bâtiment, ni horaires, ni billetterie. Les voitures sont réelles ; le musée est une invention.</p>
      <h2>Pourquoi un tube de lumière</h2><p>Dans les studios de dessin automobile, on juge une carrosserie en promenant devant elle de longs tubes lumineux. La ligne se déforme dans la tôle et raconte le volume. Tout le musée part de ce geste : le même tube éclaire les voitures, coupe les salles et sert de curseur au temps.</p>
      <h2>Ce que vous voyez vraiment</h2><p>Chaque voiture est une photographie, prise par quelqu'un, dans un vrai lieu. Nous l'avons détourée, puis nous avons estimé son relief pour recalculer un éclairage par-dessus. Ce n'est donc pas un modèle 3D, et l'on ne peut pas en faire le tour. Les reflets sont une interprétation, pas une mesure.</p>
      <h2>Vos données</h2><p>Aucun compte, aucun cookie, aucune mesure d'audience, aucun formulaire. Votre garage et vos réglages de son restent dans votre navigateur. Effacer les données du site les supprime.</p>
      <h2>Écrire à l'auteur</h2><p>VORTEX est conçu par Ryad Saka, qui dirige pour ce projet des agents d'intelligence artificielle. Pour lui écrire, passez par <a href="https://ryadsaka.com" rel="noreferrer">ryadsaka.com</a>.</p>
      <p><Link className="go" to="/credits">Photographes, licences et sources</Link></p></article>
  );
}
