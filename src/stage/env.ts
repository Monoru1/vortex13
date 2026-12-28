/** Room colours of each car: wall top, wall at the horizon, floor, ink of the name — then brightness of the room and gloss of the floor. */
export interface Env { wall: string; horizon: string; floor: string; ink: string; text: string; bright: number; gloss: number }
const e = (wall: string, horizon: string, floor: string, ink: string, text: string, bright: number, gloss: number): Env => ({ wall, horizon, floor, ink, text, bright, gloss });
export const ENV: Record<string, Env> = {
  // I — tanned hides, varnish, pit-lane paint
  "mercedes-300-sl": e("#b8420f", "#e2701c", "#a83a0c", "#ffd9a6", "#fff3e2", 0.42, 0.3),
  "jaguar-e-type": e("#0e3b2e", "#1c5f49", "#0c3327", "#d8c79a", "#f6efd9", 0.4, 0.3),
  "ferrari-250-gto": e("#e2b667", "#f0cf8c", "#d3a24f", "#8f1512", "#2b0d08", 0.8, 0.22),
  "ford-gt40": e("#d5501a", "#ee7a2e", "#bb4011", "#12233b", "#fff4e6", 0.55, 0.3),
  "porsche-911-carrera-rs": e("#3a1420", "#6a2434", "#2d0f19", "#f2c21a", "#fdeee0", 0.42, 0.34),
  // II — bedroom posters, one ink at a time
  "lamborghini-miura-sv": e("#0b4a4f", "#14767a", "#093c41", "#e9c65a", "#f3f0dc", 0.42, 0.34),
  "lamborghini-countach": e("#c4143a", "#ea2f50", "#a80f30", "#ffe21f", "#fff6df", 0.6, 0.3),
  "porsche-959": e("#1738b4", "#2f5ae6", "#122c93", "#f3f1ea", "#f5f6ff", 0.5, 0.32),
  "ferrari-f40": e("#8d0a0d", "#c4151a", "#70070a", "#ff5a45", "#ffe9e1", 0.45, 0.4),
  "mclaren-f1": e("#e85a0c", "#ff8a2b", "#cf4b06", "#2a1206", "#241006", 0.62, 0.26),
  // III — the wind tunnel: pale walls, a car, nothing else
  "bugatti-veyron": e("#c3d3e0", "#eaf1f5", "#d2dee6", "#1557c2", "#0c1a2c", 0.92, 0.24),
  "ferrari-laferrari": e("#e6d9cd", "#faf4ec", "#ded0c2", "#c01713", "#2b0c08", 0.86, 0.26),
  "mclaren-p1": e("#c6d44a", "#e6f07c", "#b5c338", "#121a4a", "#11153a", 0.84, 0.24),
  "porsche-918-spyder": e("#a9bdb0", "#d5e2d8", "#9cb1a4", "#20382c", "#13251c", 0.86, 0.26),
  "koenigsegg-jesko": e("#d5dade", "#f4f6f6", "#cbd1d5", "#d01238", "#23070f", 0.92, 0.26),
  "bugatti-chiron-ss-300": e("#f0a184", "#fbcdb6", "#e08e70", "#1c1210", "#241210", 0.9, 0.26),
  // IV — the laboratory at night
  "alfa-romeo-carabo": e("#1c0f45", "#3b2183", "#150b36", "#ff7a1a", "#efe9ff", 0.46, 0.44),
  "lancia-stratos-zero": e("#062a3a", "#0d5168", "#04202d", "#ff8a4a", "#e2f4f8", 0.42, 0.46),
  "mercedes-c111": e("#0c2b1d", "#1b5a3a", "#082116", "#f4a71c", "#e9f6e6", 0.42, 0.44),
  "peugeot-onyx": e("#111318", "#2a2e38", "#0b0d11", "#d98a5f", "#f5e6dc", 0.4, 0.5),
};
/** Accent readable on a dark room: cars painted on dark names borrow the colour of their wall. */
export const accent = (slug: string, night?: number) => { const E = ENV[slug]; return night && parseInt(E.ink.slice(3, 5), 16) < 0x58 && parseInt(E.ink.slice(1, 3), 16) < 0x90 ? E.horizon : E.ink; };
