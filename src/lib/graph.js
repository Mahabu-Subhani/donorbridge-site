// Pool fixtures and the pool graph, shared by the match board and the puzzle.
// solvers.js is the verified port of the team's Python solvers; it sets window.DB.
import "./solvers.js";

export const DB = window.DB;

export const FIXTURES = {
  trap: { name: "Greedy trap · 4 families", families: [[0, "B", "A", .5], [1, "A", "B", .1], [2, "O", "A", .9], [3, "A", "B", .6]], edges: [[0, 1], [0, 3], [1, 2], [2, 0], [2, 1], [3, 0]] },
  rvs: { name: "Ring vs swap · 3 families", families: [[0, "B", "A", .1], [1, "A", "B", .2], [2, "A", "A", .85]], edges: [[0, 1], [1, 0], [1, 2], [2, 0]] },
  pool8: {
    name: "Week-1 pool · 8 families", families: [[1, "A", "O", .92], [3, "B", "A", .15], [5, "O", "B", .6], [7, "A", "A", .7], [9, "B", "A", .05], [12, "A", "B", .25], [14, "A", "B", .4], [21, "B", "A", .8]],
    edges: [[1, 3], [3, 12], [5, 1], [5, 7], [5, 14], [7, 3], [7, 21], [9, 5], [9, 14], [12, 3], [12, 7], [14, 9], [21, 5]]
  }
};

export const asPool = f => ({ name: f.name, families: f.families.map(([id, donor, patient, pra]) => ({ id, donor, patient, pra })), edges: f.edges });
export const fmt = (x, d = 2) => x.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });
export const ringText = r => r.map(f => "#" + f).join(" → ") + " → #" + r[0];

function layout(pool, seed) {
  const n = pool.families.length, R = DB.rng(seed), pos = new Map();
  pool.families.forEach((f, i) => { const a = 2 * Math.PI * i / n; pos.set(f.id, { x: Math.cos(a) * .8 + (R() - .5) * .05, y: Math.sin(a) * .8 + (R() - .5) * .05 }); });
  const ids = pool.families.map(f => f.id), k = 1.6 / Math.sqrt(Math.max(n, 2));
  for (let it = 0; it < 320; it++) {
    const t = .08 * (1 - it / 320) + .004, d = new Map(ids.map(i => [i, { x: 0, y: 0 }]));
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      const A = pos.get(ids[a]), B = pos.get(ids[b]); let dx = A.x - B.x, dy = A.y - B.y; const dist = Math.hypot(dx, dy) || 1e-3;
      const f = k * k / dist; dx /= dist; dy /= dist;
      d.get(ids[a]).x += dx * f; d.get(ids[a]).y += dy * f; d.get(ids[b]).x -= dx * f; d.get(ids[b]).y -= dy * f;
    }
    pool.edges.forEach(([i, j]) => {
      const A = pos.get(i), B = pos.get(j); let dx = A.x - B.x, dy = A.y - B.y; const dist = Math.hypot(dx, dy) || 1e-3;
      const f = dist * dist / k * .5; dx /= dist; dy /= dist;
      d.get(i).x -= dx * f; d.get(i).y -= dy * f; d.get(j).x += dx * f; d.get(j).y += dy * f;
    });
    ids.forEach(i => {
      const P = pos.get(i), D = d.get(i), m = Math.hypot(D.x, D.y) || 1;
      P.x += D.x / m * Math.min(m, t) - P.x * .01; P.y += D.y / m * Math.min(m, t) - P.y * .01;
    });
  }
  const xs = ids.map(i => pos.get(i).x), ys = ids.map(i => pos.get(i).y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const W = 640, H = 420, pad = 52;
  let sx = (W - 2 * pad) / ((maxX - minX) || 1), sy = (H - 2 * pad) / ((maxY - minY) || 1);
  sx = Math.min(sx, 2 * sy); sy = Math.min(sy, 2 * sx);
  ids.forEach(i => { const P = pos.get(i); P.x = pad + (P.x - minX) * sx + ((W - 2 * pad) - (maxX - minX) * sx) / 2; P.y = pad + (P.y - minY) * sy + ((H - 2 * pad) - (maxY - minY) * sy) / 2; });
  return pos;
}

const layoutCache = new Map();

export function drawGraph(svg, pool, opts) {
  if (!layoutCache.has(pool.name)) layoutCache.set(pool.name, layout(pool, 11));
  const pos = layoutCache.get(pool.name), chosen = new Set(), inRing = new Set();
  (opts.rings || []).forEach(r => { DB.ringEdges(r).forEach(e => chosen.add(e.join(">"))); r.forEach(f => inRing.add(f)); });
  const failed = new Set((opts.failed || []).map(e => e.join(">"))), has = new Set(pool.edges.map(e => e.join(">")));
  const n = pool.families.length, tw = n > 28 ? 34 : 46, th = n > 28 ? 20 : 26, fs = n > 28 ? 11 : 13.5;
  const markers = { edge: "var(--mist-2)", ring: "var(--coral)", fail: "var(--coral-soft)" };
  let s = `<defs>${Object.entries(markers).map(([k, c]) => `<marker id="m-${svg.id}-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="${k === "edge" ? 4.5 : 6}" markerHeight="${k === "edge" ? 4.5 : 6}" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="${c}"/></marker>`).join("")}</defs>`;
  const strongEdge = e => chosen.has(e.join(">")) || failed.has(e.join(">")) ? 1 : 0;
  const order = pool.edges.slice().sort((a, b) => strongEdge(a) - strongEdge(b));
  for (const [i, j] of order) {
    const A = pos.get(i), B = pos.get(j), key = `${i}>${j}`, mutual = has.has(`${j}>${i}`);
    const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const off = mutual ? 14 : 0, mx = (A.x + B.x) / 2 - uy * off, my = (A.y + B.y) / 2 + ux * off;
    const shrink = (tw / 2 + 7) / L, sx = A.x + dx * shrink * .9, sy = A.y + dy * shrink * .9, ex = B.x - dx * shrink, ey = B.y - dy * shrink;
    const kind = failed.has(key) ? "fail" : chosen.has(key) ? "ring" : "edge", strong = kind !== "edge";
    const dim = opts.dimOthers && !strong ? .4 : 1;
    s += `<path d="M${sx.toFixed(1)},${sy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}" fill="none" stroke="${markers[kind]}" stroke-opacity="${strong ? 1 : .45}" stroke-width="${strong ? 3 : 1.2}" ${kind === "fail" ? 'stroke-dasharray="5 5"' : ""} opacity="${dim}" marker-end="url(#m-${svg.id}-${kind})"/>`;
    if (kind === "fail") s += `<g transform="translate(${mx.toFixed(1)},${my.toFixed(1)})"><circle r="9" fill="var(--night)" stroke="var(--coral-soft)" stroke-width="1.5"/><path d="M-3.5,-3.5L3.5,3.5M3.5,-3.5L-3.5,3.5" stroke="var(--coral-soft)" stroke-width="2" stroke-linecap="round"/></g>`;
  }
  for (const f of pool.families) {
    const P = pos.get(f.id), x = P.x - tw / 2, y = P.y - th / 2, on = inRing.has(f.id);
    s += `<g><rect x="${(x - 3).toFixed(1)}" y="${(y - 3).toFixed(1)}" width="${tw + 6}" height="${th + 6}" rx="9" fill="var(--paper)" stroke="${on ? "var(--coral)" : "var(--paper)"}" stroke-width="${on ? 3 : 1}"/>
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${tw / 2 - .5}" height="${th}" rx="6" fill="var(--grp-${f.donor})"/><rect x="${(x + tw / 2 + .5).toFixed(1)}" y="${y.toFixed(1)}" width="${tw / 2 - .5}" height="${th}" rx="6" fill="var(--grp-${f.patient})"/>
      <text x="${(x + tw / 4).toFixed(1)}" y="${(y + th / 2 + 4.6).toFixed(1)}" text-anchor="middle" font-family="var(--f-display)" font-weight="700" font-size="${fs}" fill="var(--grp-ink)">${f.donor}</text>
      <text x="${(x + 3 * tw / 4).toFixed(1)}" y="${(y + th / 2 + 4.6).toFixed(1)}" text-anchor="middle" font-family="var(--f-display)" font-weight="700" font-size="${fs}" fill="var(--grp-ink)">${f.patient}</text>
      <text x="${P.x.toFixed(1)}" y="${(y - 9).toFixed(1)}" text-anchor="middle" font-family="var(--f-mono)" font-size="10.5" fill="var(--mist)">#${f.id}</text></g>`;
  }
  svg.setAttribute("viewBox", "0 0 640 420");
  svg.innerHTML = s;
}
