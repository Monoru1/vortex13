import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { createHash } from "crypto";
import { readdirSync, readFileSync } from "fs";

/** The two Latin fonts are asked for with the page: titles never change shape after the first paint. */
const fonts = (): Plugin => ({
  name: "vortex-fonts",
  transformIndexHtml: { order: "post", handler: (_, { bundle }) => Object.keys(bundle ?? {}).filter((f) => /(dela-gothic-one-latin-400|instrument-sans-latin-wght).*\.woff2$/.test(f)).map((f) => ({ tag: "link", attrs: { rel: "preload", as: "font", type: "font/woff2", href: `/${f}`, crossorigin: "" }, injectTo: "head" as const })) },
});
/** Pictures of the cars keep their names but change with their content: their address carries a fingerprint, so no browser mixes an old relief with a new shader. */
const cars = path.resolve(__dirname, "public/voitures"), print = createHash("sha256"); for (const f of readdirSync(cars).sort()) print.update(f).update(readFileSync(path.join(cars, f)));
export default defineConfig({
  define: { __CARS__: JSON.stringify(print.digest("hex").slice(0, 10)) },
  plugins: [react(), fonts()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  build: { target: "es2022", rollupOptions: { output: { manualChunks: { react: ["react", "react-dom", "react-router-dom"] } } } },
});
