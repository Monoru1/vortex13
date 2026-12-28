import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

/** The two Latin fonts are asked for with the page: titles never change shape after the first paint. */
const fonts = (): Plugin => ({
  name: "vortex-fonts",
  transformIndexHtml: { order: "post", handler: (_, { bundle }) => Object.keys(bundle ?? {}).filter((f) => /(dela-gothic-one-latin-400|instrument-sans-latin-wght).*\.woff2$/.test(f)).map((f) => ({ tag: "link", attrs: { rel: "preload", as: "font", type: "font/woff2", href: `/${f}`, crossorigin: "" }, injectTo: "head" as const })) },
});
export default defineConfig({
  plugins: [react(), fonts()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  build: { target: "es2022", rollupOptions: { output: { manualChunks: { react: ["react", "react-dom", "react-router-dom"] } } } },
});
