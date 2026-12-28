import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { director } from "@/stage/director";
import { sound } from "./sound";

const SITE = "VORTEX";
export function useMeta(title: string, description: string) {
  useEffect(() => { document.title = title === SITE ? "VORTEX — la légende en silence" : `${title} — ${SITE}`; document.querySelector('meta[name="description"]')?.setAttribute("content", description); document.querySelector('link[rel="canonical"]')?.setAttribute("href", location.origin + location.pathname); document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title); }, [title, description]);
}
export const useSound = () => { useSyncExternalStore(sound.sub, () => sound.rev, () => 0); return sound; };
export const useCalm = () => useSyncExternalStore((f) => director.on(f), () => director.calm, () => false);

/** Private collection: kept in this browser, nowhere else. */
const KEY = "vortex-garage", ls = new Set<() => void>(); let cache: string[] | null = null;
const read = () => { if (cache) return cache; try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]"); cache = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []; } catch { cache = []; } return cache; };
export function useGarage() {
  const list = useSyncExternalStore((f) => { ls.add(f); return () => void ls.delete(f); }, read, () => []);
  const set = useCallback((v: string[]) => { cache = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode */ } ls.forEach((f) => f()); }, []);
  return { list, set, has: (s: string) => list.includes(s), toggle: (s: string) => set(list.includes(s) ? list.filter((x) => x !== s) : [...list, s]) };
}
/** Puts the stage to sleep while an opaque block fills the screen. */
export function useCover(ref: RefObject<HTMLElement | null>) {
  useEffect(() => { const el = ref.current; if (!el) return; const f = () => { const r = el.getBoundingClientRect(); director.cover(el, r.top <= 0 && r.bottom >= innerHeight); }; addEventListener("scroll", f, { passive: true }); f(); return () => { removeEventListener("scroll", f); director.cover(el, false); }; }, [ref]);
}
export function useWide() { const [w, s] = useState(() => matchMedia("(min-width: 900px)").matches); useEffect(() => { const m = matchMedia("(min-width: 900px)"), f = () => s(m.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []); return w; }
export function useLatest<T>(v: T) { const r = useRef(v); useEffect(() => { r.current = v; }); return r; }
export const nf = (v: number) => v.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, "\u00a0");
