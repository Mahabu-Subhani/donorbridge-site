// Renders the link preview card, public/og.png (1200 × 630), with the same ring art as the home hero.
// Run with: npm run og
// Needs Chrome or Edge installed (set CHROME=/path/to/browser to pick one). It runs headless
// with a throwaway profile, so your own browser profile is never touched.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

globalThis.matchMedia = () => ({ matches: false }); // ring.js reads it when imported
const { FAMS, geo, markerDefs, tagSvg } = await import("../src/lib/ring.js");

// the ring, drawn exactly as on the home page
const cx = 260, cy = 240, r = 168, g = geo(cx, cy, r);
let ring = markerDefs("hm");
ring += `<g class="glow">${[[-66, 6], [54, 126], [174, 246]].map(([a, b]) => `<path class="arc" d="${g.arc(a, b, r + 8)}" marker-end="url(#hm)"/>`).join("")}</g>`;
FAMS.forEach(([d, don, pat, nm]) => { const [x, y] = g.at(d); ring += tagSvg(x, y, don, pat, nm); });
ring += `<text x="${cx}" y="${cy + 14}" text-anchor="middle" font-family="var(--f-display)" font-weight="600" font-size="84" letter-spacing="-3" fill="var(--paper)">3</text>`;
ring += `<text x="${cx}" y="${cy + 44}" text-anchor="middle" font-family="var(--f-mono)" font-size="12" letter-spacing="1" fill="var(--mist)">TRANSPLANTS, ONE RING</text>`;

const logo = `<svg width="32" height="32" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="var(--coral)" stroke-width="2"/><circle cx="12" cy="3" r="2.6" fill="var(--paper)"/><circle cx="19.8" cy="16.5" r="2.6" fill="var(--paper)"/><circle cx="4.2" cy="16.5" r="2.6" fill="var(--paper)"/></svg>`;

// sizes and gaps follow the site's design system: Heading 1, Heading 5, Title 1, Caption 1; spacing tokens only
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=block">
<style>
  :root { --night: #181818; --line: #313131; --paper: #f5f5f5; --mist: #b4b4b4; --mist-2: #8f8f8f; --coral: #e3634a; --coral-soft: #f37e61;
    --grp-A: #e9c85e; --grp-B: #f2a3c1; --grp-O: #73b1e6; --grp-AB: #cfdada; --grp-ink: #181818;
    --f-display: "Geist", sans-serif; --f-body: "Geist", sans-serif; --f-mono: "Geist Mono", monospace }
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: var(--night); color: var(--paper); -webkit-font-smoothing: antialiased }
  .card { box-sizing: border-box; width: 1200px; height: 630px; padding: 64px 80px; display: grid; grid-template-columns: minmax(0, 1fr) 440px; gap: 48px; align-items: center }
  .copy { height: 100%; display: flex; flex-direction: column; justify-content: space-between }
  .brand { display: flex; align-items: center; gap: 12px; font: 600 24px/32px var(--f-display); letter-spacing: -.015em }
  h1 { margin: 0; font: 600 60px/60px var(--f-display); letter-spacing: -.03em;
    background: linear-gradient(90deg, #ffffff, #9b9b9b); -webkit-background-clip: text; background-clip: text; color: transparent }
  h1 span { display: block }
  .sub { margin: 24px 0 0; max-width: 560px; color: var(--mist); font: 500 20px/28px var(--f-body) }
  .url { color: var(--mist-2); font: 500 14px/20px var(--f-body) }
  .arc { fill: none; stroke: var(--coral); stroke-width: 4; stroke-linecap: round }
  .glow { filter: drop-shadow(0 0 7px rgb(227 99 74 / .55)) drop-shadow(0 0 22px rgb(227 99 74 / .25)) }
  svg.ring { display: block; width: 440px; height: auto }
</style></head><body>
<div class="card">
  <div class="copy">
    <div class="brand">${logo}DonorBridge</div>
    <div>
      <h1><span>More transplants</span><span>from the donors</span><span>you already have</span></h1>
      <p class="sub">Kidney paired exchange, explained. Four matching solvers, running in your browser.</p>
    </div>
    <div class="url">mahabu-subhani.github.io/donorbridge-site</div>
  </div>
  <svg class="ring" viewBox="0 0 520 470">${ring}</svg>
</div>
</body></html>`;

const browser = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find(p => p && existsSync(p));
if (!browser) throw new Error("No Chrome or Edge found. Set CHROME to the browser's path.");

const out = new URL("../public/og.png", import.meta.url);
const dir = mkdtempSync(join(tmpdir(), "donorbridge-og-"));
try {
  const page = join(dir, "card.html");
  writeFileSync(page, html);
  execFileSync(browser, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
    `--user-data-dir=${join(dir, "profile")}`,
    "--force-device-scale-factor=1", "--window-size=1200,630",
    "--virtual-time-budget=8000", // lets the web fonts arrive before the shot
    `--screenshot=${fileURLToPath(out)}`,
    pathToFileURL(page).href,
  ], { stdio: "ignore" });
} finally {
  rmSync(dir, { recursive: true, force: true });
}

const png = readFileSync(out);
console.log(`Wrote public/og.png, ${png.readUInt32BE(16)} × ${png.readUInt32BE(20)}, ${(png.length / 1024).toFixed(0)} KB`);
