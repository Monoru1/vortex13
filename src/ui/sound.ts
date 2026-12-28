/* Nothing plays before someone asks for it. The choice is kept in this browser only. */
type L = () => void;
class Sound {
  on = false; volume = 0.7; playing: string | null = null; time = 0; private el: HTMLAudioElement | null = null; private ls = new Set<L>();
  private ctx: AudioContext | null = null; private src: AudioBufferSourceNode | null = null; private gain: GainNode | null = null;
  constructor() { try { this.on = localStorage.getItem("vortex-son") === "1"; this.volume = Number(localStorage.getItem("vortex-volume") ?? 0.7); } catch { /* private mode */ } }
  sub = (f: L) => { this.ls.add(f); return () => void this.ls.delete(f); };
  private tell() { this.rev++; this.ls.forEach((f) => f()); }
  rev = 0;
  set(v: boolean) { this.on = v; try { localStorage.setItem("vortex-son", v ? "1" : "0"); } catch { /* private mode */ } if (!v) this.stop(); this.tell(); }
  setVolume(v: number) { this.volume = v; try { localStorage.setItem("vortex-volume", String(v)); } catch { /* private mode */ } if (this.el) this.el.volume = v; if (this.gain) this.gain.gain.value = v * 0.5; this.tell(); }
  play(slug: string) {
    if (this.playing === slug) { this.stop(); return; } this.stop(); if (!this.on) this.set(true);
    const a = new Audio(`/sons/${slug}.mp3`); a.volume = this.volume; a.onended = () => { if (this.el === a) this.stop(); }; a.onerror = () => { if (this.el === a) this.stop(); }; this.el = a; this.playing = slug; void a.play().catch(() => this.stop()); this.tell();
  }
  stop() { this.el?.pause(); this.el = null; this.playing = null; try { this.src?.stop(); } catch { /* already stopped */ } this.src = null; this.tell(); }
  /** A synthetic engine: one pulse per firing, over two turns of the crank. A drawing in sound, not a recording. */
  engine(id: string, pulses: { at: number; g: number }[], rpm: number) {
    this.stop(); if (!this.on) this.set(true); const C = (this.ctx ??= new AudioContext()); void C.resume(); const base = 3000, len = Math.round(C.sampleRate * (120 / base)), buf = C.createBuffer(1, len, C.sampleRate), d = buf.getChannelData(0);
    let n = 0; pulses.forEach((p, k) => { const o = Math.floor(p.at * len), N = Math.floor(len * 0.34); let lp = 0; for (let i = 0; i < N; i++) { const t = i / C.sampleRate; lp += ((Math.sin((n++ * 12.9898 + k) % 6.283) * 0.5) - lp) * 0.2; d[(o + i) % len] += p.g * (Math.sin(6.283 * 78 * t) * Math.exp(-t * 95) + Math.sin(6.283 * 190 * t) * Math.exp(-t * 170) * 0.5 + lp * Math.exp(-t * 240) * 0.8); } });
    let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < len; i++) d[i] /= m || 1;
    const s = C.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rpm / base; const f = C.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2400; const g = C.createGain(); g.gain.value = this.volume * 0.5; s.connect(f).connect(g).connect(C.destination); s.start(); this.src = s; this.gain = g; this.playing = `synth-${id}`; this.tell();
  }
  rev2(rpm: number) { if (this.src && this.ctx) this.src.playbackRate.setTargetAtTime(rpm / 3000, this.ctx.currentTime, 0.12); }
}
export const sound = new Sound();
