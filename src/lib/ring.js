// Ring art shared by the home hero and the "How it works" story.
// ring_vs_swap fixture: Family 1 (B|A), Family 2 (A|B), Family 3 (A|A, antibodies).
// Swap 1 <-> 2; ring 1 -> 2 -> 3 -> 1.

export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const clamp01 = x => Math.max(0, Math.min(1, x));
export const ease = t => 1 - Math.pow(1 - t, 3);

export const FAMS = [[-90, "B", "A", "Family 1"], [30, "A", "B", "Family 2"], [150, "A", "A", "Family 3"]];

export function geo(cx, cy, r) {
  const at = (deg, rr = r) => [cx + rr * Math.cos(deg * Math.PI / 180), cy + rr * Math.sin(deg * Math.PI / 180)];
  const arc = (a0, a1, rr, sweep = 1) => {
    const [x0, y0] = at(a0, rr), [x1, y1] = at(a1, rr);
    return `M${x0.toFixed(1)},${y0.toFixed(1)} A${rr},${rr} 0 0 ${sweep} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  };
  return { at, arc };
}

export function markerDefs(id) {
  return `<defs><marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="var(--coral)"/></marker><marker id="${id}-soft" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="var(--coral-soft)"/></marker></defs>`;
}

export function tagSvg(x, y, donor, patient, name, cls = "") {
  const w = 104, h = 52;
  return `<g class="tagg ${cls}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
    <text y="${-h / 2 - 16}" text-anchor="middle" font-family="var(--f-body)" font-weight="600" font-size="14" fill="var(--paper)">${name}</text>
    <rect x="${-w / 2 - 4}" y="${-h / 2 - 4}" width="${w + 8}" height="${h + 8}" rx="15" fill="var(--paper)"/>
    <rect x="${-w / 2}" y="${-h / 2}" width="${w / 2 - 1}" height="${h}" rx="11" fill="var(--grp-${donor})"/><rect x="1" y="${-h / 2}" width="${w / 2 - 1}" height="${h}" rx="11" fill="var(--grp-${patient})"/>
    <text x="${-w / 4}" y="7" text-anchor="middle" font-family="var(--f-display)" font-weight="700" font-size="21" fill="var(--grp-ink)">${donor}</text>
    <text x="${w / 4}" y="7" text-anchor="middle" font-family="var(--f-display)" font-weight="700" font-size="21" fill="var(--grp-ink)">${patient}</text>
    <text x="${-w / 4}" y="${h / 2 + 22}" text-anchor="middle" font-family="var(--f-mono)" font-size="10.5" fill="var(--mist)">donor</text>
    <text x="${w / 4}" y="${h / 2 + 22}" text-anchor="middle" font-family="var(--f-mono)" font-size="10.5" fill="var(--mist)">patient</text>
  </g>`;
}
