import { useEffect, useRef } from "react";
import type { EngineId } from "@/data/cars";
import { useCalm, useLatest } from "./hooks";

/** Bank angles from the vertical, firing order, and numbering by bank. */
export interface Arch { name: string; banks: number[]; order: number[]; beat: string; text: string; cars: string }
export const ARCH: Record<EngineId, Arch> = {
  i6: { name: "Six en ligne", banks: [0], order: [1, 5, 3, 6, 2, 4], beat: "une étincelle tous les 120°", text: "Les pistons vont par paires et se compensent. Aucun autre moteur courant n'est aussi naturellement équilibré.", cars: "300 SL, Type E" },
  f6: { name: "Six à plat", banks: [-90, 90], order: [1, 6, 2, 4, 3, 5], beat: "une étincelle tous les 120°", text: "Les cylindres sont couchés, face à face, comme deux boxeurs. Le moteur est plat : on peut le poser très bas.", cars: "911 Carrera RS, 959" },
  v12: { name: "V12", banks: [-30, 30], order: [1, 7, 5, 11, 3, 9, 6, 12, 2, 8, 4, 10], beat: "une étincelle tous les 60°", text: "Deux six-en-ligne sur un même vilebrequin. Les explosions se chevauchent : le son devient presque continu.", cars: "250 GTO, Miura, Countach, F1, LaFerrari" },
  v8x: { name: "V8 à vilebrequin croisé", banks: [-45, 45], order: [1, 3, 7, 2, 6, 5, 4, 8], beat: "une étincelle tous les 90°, mais deux de suite du même côté", text: "Le vilebrequin forme une croix. Chaque banc de cylindres reçoit des explosions irrégulières : c'est le grondement américain.", cars: "GT40" },
  v8p: { name: "V8 à vilebrequin plat", banks: [-45, 45], order: [1, 5, 3, 7, 4, 8, 2, 6], beat: "une étincelle tous les 90°, un côté puis l'autre", text: "Le vilebrequin est plat. Les deux bancs alternent parfaitement : le V8 monte plus haut dans les tours, et il hurle.", cars: "F40, P1, 918, Jesko, Carabo" },
  w16: { name: "W16", banks: [-52, -38, 38, 52], order: [1, 14, 9, 4, 7, 12, 15, 6, 13, 8, 3, 16, 11, 2, 5, 10], beat: "une étincelle tous les 45°", text: "Deux V8 très étroits, réunis par le bas. Seize cylindres tiennent dans la longueur d'un V8 ordinaire.", cars: "Veyron, Chiron" },
  v4: { name: "V4 étroit", banks: [-6.5, 6.5], order: [1, 3, 4, 2], beat: "une étincelle tous les 180°", text: "Treize degrés seulement entre les deux bancs : ils partagent la même culasse. C'est la spécialité de Lancia.", cars: "Stratos Zero" },
  r4: { name: "Rotatif, quatre rotors", banks: [], order: [1, 3, 2, 4], beat: "une étincelle tous les 90° d'arbre", text: "Un triangle tourne dans une chambre en forme de huit. Il n'y a ni piston, ni bielle, ni soupape.", cars: "C111-II" },
};
export function pulses(id: EngineId) { const a = ARCH[id], n = a.order.length * (id === "r4" ? 2 : 1); return Array.from({ length: n }, (_, k) => { const cyl = a.order[k % a.order.length], left = cyl > a.order.length / 2; return { at: k / n, g: id === "v8x" ? (left ? 1 : 0.62) : id === "f6" ? (left ? 1 : 0.8) : 0.92 + 0.08 * Math.sin(cyl * 5) }; }); }

/** The real kinematics of each layout (crank, rod, piston; rotor and eccentric shaft), slowed down sixty times. */
export function EngineView({ id, rpm = 3000, color, hot = "#ff7a2a" }: { id: EngineId; rpm?: number; color?: string; hot?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), speed = useLatest(rpm), calm = useCalm();
  useEffect(() => {
    const c = ref.current!, x = c.getContext("2d")!, A = ARCH[id]; let raf = 0, last = 0, th = 0.6, seen = false, W = 0, H = 0; const n = A.order.length;
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); draw(); };
    const heat = (cyl: number) => { const cyc = ((th / (Math.PI * (id === "r4" ? 2 : 4))) % 1) * n, k = A.order.indexOf(cyl); return Math.max(0, 1 - (((cyc - k) % n) + n) % n / (n * 0.22)); };
    const draw = () => {
      x.clearRect(0, 0, W, H); const ink = color ?? getComputedStyle(c).color; x.strokeStyle = x.fillStyle = ink; x.lineJoin = x.lineCap = "round"; const S = Math.min(W * 0.62, H * 0.72), lw = Math.max(1.5, S / 150);
      if (id === "r4") { // the housing is the true epitrochoid of a 3:2 rotary engine
        const R = Math.min(W / 4.9, H / 2.7), e = R / 7; for (let i = 0; i < 4; i++) { const cx = W * (0.125 + 0.25 * i), cy = H * 0.5, a = th + [0, Math.PI, Math.PI / 2, Math.PI * 1.5][i], h = heat(i + 1); x.lineWidth = lw * 1.4; x.beginPath(); for (let t = 0; t <= 6.2832; t += 0.05) x.lineTo(cx + e * Math.cos(3 * t) + R * Math.cos(t), cy + e * Math.sin(3 * t) + R * Math.sin(t)); x.closePath(); x.stroke();
          const ox = cx + e * Math.cos(a), oy = cy + e * Math.sin(a), r = a / 3; x.beginPath(); for (let k = 0; k < 3; k++) { const p = r + (k * 2 * Math.PI) / 3, q = p + Math.PI / 3, z = r + ((k + 1) * 2 * Math.PI) / 3; if (!k) x.moveTo(ox + R * Math.cos(p), oy + R * Math.sin(p)); x.quadraticCurveTo(ox + R * 0.72 * Math.cos(q), oy + R * 0.72 * Math.sin(q), ox + R * Math.cos(z), oy + R * Math.sin(z)); } x.closePath(); x.globalAlpha = 0.18; x.fill(); if (h > 0) { x.globalAlpha = h; x.fillStyle = hot; x.fill(); x.fillStyle = ink; } x.globalAlpha = 1; x.stroke(); x.beginPath(); x.arc(ox, oy, R * 0.34, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy, R * 0.12, 0, 7); x.fill(); } return; }
      const flat = id === "f6", inl = id === "i6", bore = S * (id === "w16" ? 0.105 : flat ? 0.17 : 0.155), r = S * 0.09, l = S * (flat ? 0.28 : 0.31), cx = W * (W > H * 1.5 ? 0.34 : 0.5), cy = flat ? H * 0.4 : H * 0.64 - (W > H * 1.5 ? 0 : H * 0.1), per = n / A.banks.length;
      A.banks.forEach((deg, b) => { const t = (deg * Math.PI) / 180, ph = flat && b ? Math.PI : id === "w16" ? (b % 2 ? 0.12 : 0) : 0, pa = th + ph, px = r * Math.sin(pa), py = -r * Math.cos(pa), rel = pa - t, s = r * Math.cos(rel) + Math.sqrt(l * l - (r * Math.sin(rel)) ** 2), h = heat(b * per + 1), hw = bore / 2, top = r + l + hw * 1.15;
        x.save(); x.translate(cx, cy); x.lineWidth = lw * 1.6; x.beginPath(); x.moveTo(px, py); x.lineTo(s * Math.sin(t), -s * Math.cos(t)); x.stroke(); x.rotate(t); x.lineWidth = lw; x.beginPath(); x.moveTo(-hw, -(l - r) * 0.86); x.lineTo(-hw, -top); x.lineTo(hw, -top); x.lineTo(hw, -(l - r) * 0.86); x.stroke();
        if (h > 0) { x.fillStyle = hot; x.globalAlpha = h; x.fillRect(-hw + lw, -top + lw, bore - 2 * lw, top - s - hw * 0.7 - lw); x.globalAlpha = 1; x.fillStyle = ink; } x.fillRect(-hw + lw * 1.4, -s - hw * 0.7, bore - lw * 2.8, hw * 1.25); x.restore(); });
      x.lineWidth = lw; x.beginPath(); x.arc(cx, cy, r * 1.75, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy, r * 0.42, 0, 7); x.fill(); x.beginPath(); x.arc(cx + r * Math.sin(th), cy - r * Math.cos(th), r * 0.34, 0, 7); x.fill(); void inl;
      // seen from above: every cylinder lights up in the firing order
      const side = W > H * 1.5, cell = side ? Math.min((W * 0.4) / per, (H * 0.6) / A.banks.length) : Math.min((W * 0.86) / per, (H * 0.24) / A.banks.length), gx = side ? W * 0.6 : (W - cell * per) / 2, gy = side ? (H - cell * A.banks.length) / 2 : H * 0.98 - cell * A.banks.length; x.font = `600 ${Math.max(9, cell * 0.26)}px "Instrument Sans Variable", sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
      for (let i = 0; i < n; i++) { const b = Math.floor(i / per), q = gx + ((i % per) + 0.5) * cell, z = gy + (b + 0.5) * cell, h = heat(i + 1); x.beginPath(); x.arc(q, z, cell * 0.37, 0, 7); if (h > 0) { x.fillStyle = hot; x.globalAlpha = h; x.fill(); x.globalAlpha = 1; x.fillStyle = ink; } x.stroke(); x.fillText(String(i + 1), q, z); }
    };
    const tick = (now: number) => { raf = 0; if (!seen || document.hidden) { last = 0; return; } const dt = last ? Math.min(60, now - last) / 1000 : 0; last = now; th += (speed.current / 60 / 60) * 2 * Math.PI * dt; draw(); raf = requestAnimationFrame(tick); };
    const wake = () => { if (!raf && seen && !calm) raf = requestAnimationFrame(tick); };
    const ro = new ResizeObserver(fit), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }); ro.observe(c); io.observe(c); document.addEventListener("visibilitychange", wake); void document.fonts.ready.then(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", wake); };
  }, [id, color, hot, calm, speed]);
  return <canvas ref={ref} className="engine" role="img" aria-label={`Schéma animé : ${ARCH[id].name}. Ordre d'allumage ${ARCH[id].order.join(", ")}.`} />;
}
