import { useEffect, useRef, useState } from "react";
import { director } from "@/stage/director";
import { ARCH, EngineView, pulses } from "@/ui/EngineView";
import { CARS, car, type EngineId } from "@/data/cars";
import sons from "@/data/sons.json";
import { nf, useCover, useMeta, useSound } from "@/ui/hooks";

const IDS = Object.keys(ARCH) as EngineId[], RED: Record<EngineId, number> = { i6: 6000, f6: 7300, v12: 9000, v8x: 6200, v8p: 8500, w16: 6700, v4: 6600, r4: 7000 };
export default function Engines() {
  useMeta("Moteurs", "Huit architectures de moteur en mouvement, leur ordre d'allumage et leur rythme."); const box = useRef<HTMLDivElement>(null), snd = useSound(), [id, setId] = useState<EngineId>("v12"), [rpm, setRpm] = useState(3000), A = ARCH[id], n = A.order.length * (id === "r4" ? 2 : 1), live = snd.playing === `synth-${id}`, own = CARS.find((c) => c.engine.id === id)!; useCover(box);
  useEffect(() => { director.show({ slug: own.slug, name: "Moteurs", night: 1 }, false); }, [own]);
  useEffect(() => () => snd.stop(), [snd]);
  const pick = (k: EngineId) => { snd.stop(); setId(k); setRpm(Math.min(rpm, RED[k])); };
  return (
    <div ref={box} className="sheet full engines"><h1>La salle des moteurs</h1><p className="lead">Huit façons de ranger des explosions. Choisissez-en une, puis faites monter le régime.</p>
      <div className="picks" role="group" aria-label="Architecture">{IDS.map((k) => <button type="button" key={k} aria-pressed={k === id} onClick={() => pick(k)}>{ARCH[k].name}</button>)}</div>
      <div className="bench"><EngineView id={id} rpm={rpm} />
        <div className="dash"><p className="tacho"><b>{nf(rpm)}</b> tours par minute</p><label>Régime<input type="range" min={800} max={RED[id]} step={100} value={rpm} onChange={(e) => { setRpm(+e.target.value); snd.rev2(+e.target.value); }} /></label><p>Soit <b>{nf(Math.round((rpm / 120) * n))}</b> explosions par seconde, {A.beat}.</p><button type="button" className="go" aria-pressed={live} onClick={() => (live ? snd.stop() : snd.engine(id, pulses(id), rpm))}>{live ? "Couper" : "Entendre le rythme"}</button><p className="tiny">Son de synthèse : il respecte l'ordre et la cadence des explosions, pas le timbre du vrai moteur. L'image est ralentie soixante fois.</p></div></div>
      <div className="about"><p className="tale">{A.text}</p><p>Dans le musée : {A.cars}. Ordre d'allumage : {A.order.join(" ")}.</p></div>
      <h2>Les vrais</h2><p>Des enregistrements faits au bord d'une piste ou devant un garage. Une seule voiture à la fois.</p>
      <ul className="tapes">{sons.map((s) => <li key={s.car}><button type="button" aria-pressed={snd.playing === s.car} onClick={() => snd.play(s.car)}><span className="big">{car(s.car)!.name}</span><span className="sub">{snd.playing === s.car ? "En lecture, toucher pour arrêter" : s.note}</span></button></li>)}</ul>
      <label className="vol">Volume<input type="range" min={0} max={100} value={Math.round(snd.volume * 100)} onChange={(e) => snd.setVolume(+e.target.value / 100)} /></label></div>
  );
}
