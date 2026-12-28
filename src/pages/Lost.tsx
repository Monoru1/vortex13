import { useEffect } from "react";
import { Link } from "react-router-dom";
import { director } from "@/stage/director";
import { useMeta } from "@/ui/hooks";
export default function Lost() {
  useMeta("Salle fermée", "Cette page n'existe pas."); useEffect(() => director.show({ slug: "lancia-stratos-zero", name: "404", night: 0.6, y: innerWidth < 900 ? 0.55 : 0.72 }), []);
  return <section className="panel on alone"><div className="row"><div className="what"><h1>Cette salle n'existe pas.</h1></div><p className="say">Ou alors elle est encore plus basse que la Stratos Zero, et vous êtes passé au-dessus.</p><Link className="go" to="/collections">Revenir aux voitures</Link></div></section>;
}
