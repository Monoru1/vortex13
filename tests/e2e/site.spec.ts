import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { CARS, ROOMS, TOURS } from "../../src/data/cars";

const problems = (page: Page) => { const l: string[] = []; page.on("pageerror", (e) => l.push(String(e))); page.on("console", (m) => { if (m.type() === "error") l.push(m.text()); }); page.on("response", (r) => { if (r.status() >= 400) l.push(`${r.status()} ${r.url()}`); }); return l; };
const PAGES = ["/", "/collections", "/collections?salle=hypercars", "/vehicules/mercedes-300-sl", "/vehicules/bugatti-veyron", "/vehicules/lancia-stratos-zero", "/expositions", "/expositions/gandini", "/histoire", "/moteurs", "/comparer", "/galerie", "/garage", "/contact", "/credits", "/inconnue"];

test("chaque page s'ouvre sans erreur, avec un seul titre principal et sans débord", async ({ page }) => {
  test.setTimeout(150_000); const bad = problems(page);
  for (const u of PAGES) { await page.goto(u); await expect(page.locator("h1")).toHaveCount(1); await page.waitForTimeout(300); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), u).toBeLessThanOrEqual(1); }
  expect(bad).toEqual([]);
});
test("les vingt fiches portent leur nom, leur source et leurs trois détails", async ({ page }) => {
  test.setTimeout(180_000); const bad = problems(page); expect(CARS).toHaveLength(20);
  for (const c of CARS) { await page.goto(`/vehicules/${c.slug}`); await expect(page.locator("h1")).toHaveText(`${c.brand} ${c.full}`); for (const f of c.focus) await expect(page.getByRole("heading", { name: f.title, exact: true })).toHaveCount(1); await expect(page.getByRole("link", { name: "Source des données" })).toHaveAttribute("href", new RegExp(c.wiki.replace(/[()]/g, "\\$&"))); }
  expect(bad).toEqual([]);
});
test("les salles filtrent, trient et cherchent, et l'adresse s'en souvient", async ({ page }) => {
  for (const r of ROOMS) { await page.goto(`/collections?salle=${r.id}`); await expect(page.locator(".list li")).toHaveCount(CARS.filter((c) => c.room === r.id).length); await expect(page.getByRole("button", { name: r.label })).toHaveAttribute("aria-pressed", "true"); }
  await page.goto("/collections"); await expect(page.locator(".list li")).toHaveCount(20); await page.getByRole("searchbox").fill("gandini"); await expect(page.locator(".list li")).toHaveCount(4); await expect(page).toHaveURL(/recherche=gandini/);
  await page.getByRole("searchbox").fill("zzz"); await expect(page.getByText("Aucune voiture ne correspond")).toBeVisible(); await page.getByRole("button", { name: "Tout afficher" }).click(); await page.getByLabel("Trier par").selectOption("hauteur"); await expect(page.locator(".list .big").first()).toHaveText("Stratos Zero");
});
test("l'entrée mène directement aux voitures, puis à une fiche", async ({ page }) => {
  await page.goto("/"); await expect(page.getByRole("heading", { level: 1 })).toHaveText("La légende en silence."); await page.getByRole("link", { name: "Voir les vingt voitures" }).click(); await expect(page).toHaveURL(/collections/); await page.locator(".list a").first().click(); await expect(page.locator("h1")).toHaveText(/300 SL/); await page.goBack(); await expect(page).toHaveURL(/collections/);
});
test("le garage garde, ordonne, partage et oublie", async ({ page }) => {
  await page.goto("/vehicules/ferrari-f40"); await page.getByRole("button", { name: "La garder" }).click(); await page.goto("/vehicules/porsche-959"); await page.getByRole("button", { name: "La garder" }).click(); await page.goto("/garage"); await expect(page.locator(".garage li")).toHaveCount(2);
  await page.getByRole("button", { name: /Monter 959/ }).click(); await expect(page.locator(".garage .big").first()).toHaveText("959"); await page.reload(); await expect(page.locator(".garage .big").first()).toHaveText("959"); await page.getByRole("button", { name: /Retirer 959/ }).click(); await expect(page.locator(".garage li")).toHaveCount(1);
  await page.goto("/garage?voitures=ford-gt40,inconnu,peugeot-onyx"); await expect(page.locator(".garage li")).toHaveCount(2);
});
test("le mode cinéma se quitte avec Échap et avec le bouton", async ({ page }) => {
  await page.goto("/vehicules/ferrari-f40"); const go = page.getByRole("button", { name: "Mode cinéma" }); await go.click(); await expect(page.getByRole("dialog", { name: "Mode cinéma" })).toBeVisible(); await expect(page.getByRole("button", { name: "Quitter" })).toBeFocused(); await page.keyboard.press("Escape"); await expect(page.getByRole("dialog", { name: "Mode cinéma" })).toHaveCount(0); await go.click(); await page.getByRole("button", { name: "Quitter" }).click(); await expect(go).toBeVisible();
});
test("aucun son sans demande, et le choix est retenu", async ({ page }) => {
  const heard: string[] = []; page.on("request", (r) => { if (r.url().includes("/sons/")) heard.push(r.url()); }); await page.goto("/vehicules/ferrari-f40"); await page.waitForTimeout(600); expect(heard).toEqual([]);
  const b = page.getByRole("button", { name: "L'écouter" }); await b.scrollIntoViewIfNeeded(); await b.click(); await expect.poll(() => heard.length).toBeGreaterThan(0); expect(await page.evaluate(() => localStorage.getItem("vortex-son"))).toBe("1"); await page.locator("footer").getByRole("button", { name: "Couper le son" }).click(); await page.reload(); expect(await page.evaluate(() => localStorage.getItem("vortex-son"))).toBe("0");
});
test("la comparaison suit l'adresse et le clavier", async ({ page }) => {
  await page.goto("/comparer?a=ferrari-f40&b=porsche-959"); await expect(page.locator("thead a").first()).toHaveText("959"); const s = page.getByLabel("Position du tube"); await s.focus(); await page.keyboard.press("ArrowRight"); await expect(s).toHaveValue("51"); await page.getByLabel("Voiture de gauche").selectOption("ford-gt40"); await expect(page).toHaveURL(/b=ford-gt40/);
});
test("le studio éclaire, éteint, lance et enregistre", async ({ page }) => {
  await page.goto("/vehicules/bugatti-veyron"); await page.locator(".desk").scrollIntoViewIfNeeded(); await page.getByRole("button", { name: "Éteindre la salle" }).click(); await expect(page.getByRole("button", { name: "Éteindre la salle" })).toHaveAttribute("aria-pressed", "true"); await page.getByRole("button", { name: /La lancer à 407/ }).click(); await expect(page.getByRole("button", { name: "Freiner" })).toBeVisible();
  if (await page.locator(".stage").getAttribute("data-rendu") === "lumiere") { const d = page.waitForEvent("download"); await page.getByRole("button", { name: "Garder l'affiche" }).click(); expect((await d).suggestedFilename()).toBe("vortex-bugatti-veyron.png"); }
});
test("la frise se parcourt au clavier", async ({ page }) => { await page.goto("/histoire"); const s = page.getByLabel("Remonter le temps"); await s.focus(); await page.keyboard.press("End"); await expect(s).toHaveAttribute("aria-valuetext", /2019/); });
test("sans WebGL, les images prennent le relais", async ({ page }) => { await page.goto("/?rendu=simple"); await expect(page.locator(".stage")).toHaveAttribute("data-rendu", "simple"); await expect(page.locator(".plain img").first()).toHaveJSProperty("complete", true); expect(await page.locator(".plain img").first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(500); });
test("le contexte graphique perdu revient", async ({ page }) => {
  await page.goto("/?mesure=1"); await page.waitForTimeout(1500); test.skip(await page.locator(".stage").getAttribute("data-rendu") !== "lumiere", "pas de WebGL2 ici");
  const n = await page.evaluate(async () => { const w = window as unknown as { vortex: { stage: { frames: number; canvas: HTMLCanvasElement } } }, s = w.vortex.stage, x = s.canvas.getContext("webgl2")!.getExtension("WEBGL_lose_context")!; x.loseContext(); await new Promise((r) => setTimeout(r, 300)); const a = s.frames; x.restoreContext(); await new Promise((r) => setTimeout(r, 2500)); return s.frames - a; }); expect(n).toBeGreaterThan(0);
});
test("les visites se terminent par la suivante", async ({ page }) => { for (const t of TOURS) { await page.goto(`/expositions/${t.id}`); await expect(page.locator("h1")).toHaveText(t.title); await expect(page.locator(".panel")).toHaveCount(t.stops.length + 2); } });
test("accessibilité : aucune violation axe", async ({ page }) => {
  test.setTimeout(150_000); for (const u of PAGES) { await page.goto(u); await page.waitForTimeout(700); const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze(); expect(r.violations.map((v) => `${u} ${v.id} ${v.nodes.slice(0, 3).map((n) => `${n.target} ${n.any[0]?.message ?? ""}`).join(" | ")}`)).toEqual([]); }
});
