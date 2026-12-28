import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Seo } from "@/components/seo/Seo";
import heroImage from "@/assets/hero-mercedes-300-sl-gullwing.jpg";
import chapterImage from "@/assets/chapter-mercedes-300-sl-interior.jpg";

export default function Home() {
  const hero = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0,1], ["0%","18%"]);
  const titleY = useTransform(scrollYProgress, [0,1], ["0%","-14%"]);
  const [detail, setDetail] = useState(false);
  return <>
    <Seo title="Rebirth — Le mouvement en héritage" description="VORTEX, une expérience de musée automobile digital." />
    <section ref={hero} className="relative isolate min-h-[100svh] overflow-hidden bg-[#101111] text-[#eeeae2]">
      <motion.div style={{ y: reduce ? 0 : imageY }} className="absolute inset-0">
        <img src={heroImage} alt="Mercedes 300 SL Gullwing, exposée dans une galerie sombre" className="h-full w-full object-cover object-[62%_center]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101111] via-[#101111]/20 to-[#101111]/45"/>
      </motion.div>
      <motion.div style={{ y: reduce ? 0 : titleY }} className="shell relative z-10 flex min-h-[100svh] flex-col justify-end pb-16 pt-28">
        <p className="font-mono text-[11px] uppercase tracking-[.25em] text-[#d9c4a0]">Vortex / Automotive Museum</p>
        <motion.h1 initial={reduce ? false : {opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:.85}} className="mt-4 max-w-5xl text-[clamp(3.2rem,10vw,11rem)] font-black uppercase leading-[.78] tracking-[-.09em]">Le mouvement<br/><span className="font-light italic text-[#d9c4a0]">en héritage.</span></motion.h1>
        <div className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-white/25 pt-6">
          <p className="max-w-md text-sm leading-7 text-white/85">Traversez les époques à travers les formes, les matériaux et les machines qui ont redéfini la route.</p>
          <a href="#archives" className="flex items-center gap-3 border border-white/40 px-5 py-4 font-mono text-xs uppercase tracking-widest hover:bg-white hover:text-black">Entrer au musée <ArrowDownRight size={17}/></a>
        </div>
      </motion.div>
    </section>
    <section id="archives" className="bg-[#eae5da] py-20 text-[#191b19] md:py-32">
      <div className="shell">
        <p className="font-mono text-[10px] uppercase tracking-[.25em]">Archives / Le geste mécanique</p>
        <h2 className="mt-5 max-w-5xl text-[clamp(2.8rem,8vw,8rem)] font-black uppercase leading-[.83] tracking-[-.075em]">Une machine.<br/>Une époque.</h2>
        <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_.6fr] lg:items-end">
          <div className="relative overflow-hidden bg-[#161616]">
            <motion.img src={chapterImage} alt="Détail de l'habitacle de la Mercedes 300 SL" animate={{scale:detail&&!reduce?1.12:1}} transition={{duration:.7}} className="aspect-[6/4] w-full object-cover"/>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest">Mercedes-Benz / 300 SL</p>
            <h3 className="mt-4 text-4xl font-black tracking-[-.06em]">La forme du désir.</h3>
            <p className="mt-5 leading-7">Une architecture de compétition devenue une silhouette reconnaissable. Observez les détails de l'habitacle, puis poursuivez la visite dans les collections.</p>
            <button type="button" aria-pressed={detail} onClick={()=>setDetail(v=>!v)} className="mt-6 border border-black/40 px-5 py-3 text-xs font-bold uppercase tracking-widest">{detail?"Vue générale":"Examiner le détail"}</button>
          </div>
        </div>
      </div>
    </section>
    <section className="bg-[#101111] py-24 text-[#eeeae2]">
      <div className="shell">
        <p className="font-mono text-[10px] uppercase tracking-[.25em] text-[#d9c4a0]">Poursuivre la visite</p>
        <h2 className="mt-4 text-[clamp(3rem,8vw,8rem)] font-black uppercase leading-none tracking-[-.08em]">Quatre horizons.</h2>
        <div className="mt-10 grid gap-0 border-t border-white/25">
          {["Classiques","Supercars","Hypercars","Concept Cars"].map((name,i)=><Link key={name} to="/collections" className="group flex items-center justify-between gap-4 border-b border-white/25 py-6 hover:text-[#d9c4a0]"><span className="font-mono text-xs text-white/50">0{i+1}</span><span className="flex-1 text-[clamp(1.7rem,4vw,4rem)] font-bold tracking-[-.055em]">{name}</span><ArrowUpRight size={24}/></Link>)}
        </div>
        <Link to="/histoire" className="mt-10 inline-flex items-center gap-3 border border-white/30 px-5 py-4 font-mono text-xs uppercase tracking-widest">Lire l'histoire <ArrowUpRight size={16}/></Link>
      </div>
    </section>
  </>;
}
