// The final presentation as PDF and PNG, from the slide files in docs/Presentation/slides.
//
//   node docs/Presentation/build/export_slides.mjs        (after `npm ci` and `npx playwright install chromium` in frontend/)
//
// Writes docs/Final_Submission/InternSync_Final_Presentation.pdf (one 1920 x 1080 page per slide) and
// docs/Presentation/build/png/<nn>_<id>.png plus notes.json, which make_pptx.py turns into the PowerPoint file.
// The slides are copies of the Claude deck (link in docs/README.md); its own elements are drawn here with plain CSS:
// x-shape arrows with a clip path, x-icon with small inline SVG icons, and /_blob/ pictures from docs/Presentation/images.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DECK = resolve(HERE, "..");
const DOCS = resolve(DECK, "..");
const PNG = join(HERE, "png");
const OUT = join(DOCS, "Final_Submission", "InternSync_Final_Presentation.pdf");
const require = createRequire(resolve(DOCS, "../frontend/package.json"));
const { chromium } = require("@playwright/test");

const deck = JSON.parse(readFileSync(join(DECK, "deck.json"), "utf8"));
const PICTURES = {
  "/_blob/dd3b8352259f532924f8973015f5ea32": "images/similarity_flag.png",
  "/_blob/c5cdab90fbe2d8a74b3d627abe4209aa": "images/certificate_phone.png",
};
const ICONS = {  // 24 x 24 outline icons, drawn in the icon's colour
  Lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  Verified: '<path d="M12 2l2.4 2.1 3.2-.3.9 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.9 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.9-3.1-2.8-1.6 1.2-3-1.2-3 2.8-1.6.9-3.1 3.2.3z"/><path d="M8.5 12.2l2.3 2.3 4.7-4.9"/>',
  Trust: '<path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
};

let slides = deck.order.map((id) => readFileSync(join(DECK, "slides", `${id}.html`), "utf8"));
for (const [blob, file] of Object.entries(PICTURES)) {
  slides = slides.map((s) => s.replaceAll(blob, pathToFileURL(join(DECK, file)).href));
}
const fonts = Object.values(deck.faces).map((f) => `<link rel="stylesheet" href="${f.href}">`).join("\n");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${deck.title}</title>${fonts}
<style>
  @page { size: 1920px 1080px; margin: 0; }
  html, body { margin: 0; padding: 0; }
  section { width: 1920px; height: 1080px; box-sizing: border-box; position: relative; overflow: hidden; break-after: page; }
  section * { margin: 0; box-sizing: border-box; }
  section ul, section ol { padding-inline-start: 1.3em; }
  section li + li { margin-top: 0.35em; }
  section table { border-collapse: collapse; width: 100%; }
  section th, section td { text-align: start; vertical-align: top; padding: 18px 24px; border-bottom: 1px solid #D8DEE8; line-height: 1.35; }
  section th { font-weight: 600; background: #E9EEF6; border-bottom: 2px solid #1F3864; }
  section aside { display: none; }
  x-shape { display: block; flex: none; }
  x-shape[kind="arrow-right"] { clip-path: polygon(0 30%, 62% 30%, 62% 0, 100% 50%, 62% 100%, 62% 70%, 0 70%); }
  x-icon { display: block; flex: none; }
  x-icon svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
</style></head><body>${slides.join("\n")}
<script>
  const ICONS = ${JSON.stringify(ICONS)};
  for (const icon of document.querySelectorAll("x-icon")) {
    icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[icon.getAttribute("name")] || "") + "</svg>";
  }
</script></body></html>`;

rmSync(PNG, { recursive: true, force: true });
mkdirSync(PNG, { recursive: true });
const page_file = join(PNG, "deck.html");  // kept with the pictures, outside git
writeFileSync(page_file, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(pathToFileURL(page_file).href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
const notes = [];
const sections = await page.$$("section");
for (const [i, section] of sections.entries()) {
  const id = deck.order[i];
  await section.screenshot({ path: join(PNG, `${String(i + 1).padStart(2, "0")}_${id}.png`) });
  notes.push({ id, notes: await section.$eval("aside", (a) => a.textContent.trim()).catch(() => "") });
}
writeFileSync(join(PNG, "notes.json"), JSON.stringify(notes, null, 2));
await page.pdf({ path: OUT, width: "1920px", height: "1080px", printBackground: true });
await browser.close();
console.log(`${sections.length} slides -> ${OUT}`);
