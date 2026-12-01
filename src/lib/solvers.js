/* DonorBridge solvers, ported from donorbridge/solvers/*.py (first-come, greedy, local search, B&B v3). */
(function (root) {
  "use strict";
  function cmpArr(a, b) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
    return a.length - b.length;
  }
  function canon(seq) {
    let k = 0;
    for (let i = 1; i < seq.length; i++) if (seq[i] < seq[k]) k = i;
    return seq.slice(k).concat(seq.slice(0, k));
  }
  function key(r) { return r.join(","); }
  function ringEdges(r) { return r.map((f, i) => [f, r[(i + 1) % r.length]]); }

  function findRings(pool, maxLen) {
    const ids = pool.families.map(f => f.id).sort((a, b) => a - b);
    const succ = new Map(ids.map(i => [i, []]));
    pool.edges.slice().sort(cmpArr).forEach(([i, j]) => succ.get(i).push(j));
    const found = [];
    function extend(start, path) {
      for (const nxt of succ.get(path[path.length - 1])) {
        if (nxt === start && path.length >= 2) found.push(canon(path));
        else if (nxt > start && !path.includes(nxt) && path.length < maxLen) extend(start, path.concat([nxt]));
      }
    }
    ids.forEach(s => extend(s, [s]));
    return found.sort((a, b) => a.length - b.length || cmpArr(a, b));
  }

  function weightOf(ring, p, planForFailures) {
    return planForFailures ? ring.length * Math.pow(p, ring.length) : ring.length;
  }
  function weights(rings, p, plan) { const w = new Map(); rings.forEach(r => w.set(key(r), weightOf(r, p, plan))); return w; }
  function disjoint(set, r) { return r.every(f => !set.has(f)); }

  function takeInOrder(order, w, stopAtNegative) {
    const chosen = [], covered = new Set();
    for (const r of order) {
      if (stopAtNegative && w.get(key(r)) < 0) break;
      if (disjoint(covered, r)) { chosen.push(r); r.forEach(f => covered.add(f)); }
    }
    return chosen;
  }

  function firstCome(rings) {
    const order = rings.slice().sort((a, b) => Math.max(...a) - Math.max(...b) || a.length - b.length || cmpArr(a, b));
    return takeInOrder(order, null, false);
  }

  function conflictCounts(rings) {
    const n = new Map();
    const subsets = r => {
      const fams = r.slice().sort((a, b) => a - b), out = [];
      for (let m = 1; m < 1 << fams.length; m++) {
        const s = fams.filter((_, i) => m & (1 << i));
        out.push(s);
      }
      return out;
    };
    rings.forEach(r => subsets(r).forEach(s => n.set(key(s), (n.get(key(s)) || 0) + 1)));
    const counts = new Map();
    rings.forEach(r => {
      let t = 0;
      subsets(r).forEach(s => { t += (s.length % 2 ? 1 : -1) * n.get(key(s)); });
      counts.set(key(r), t - 1);
    });
    return counts;
  }

  function greedy(rings, w) {
    const c = conflictCounts(rings);
    const order = rings.slice().sort((a, b) => w.get(key(b)) - w.get(key(a)) || c.get(key(a)) - c.get(key(b)) || cmpArr(a, b));
    return takeInOrder(order, w, true);
  }

  function bestOneOrTwo(cands, w) {
    let bestV = 0, bestS = [];
    for (let i = 0; i < cands.length; i++) {
      const a = cands[i], wa = w.get(key(a));
      if (wa > bestV) { bestV = wa; bestS = [a]; }
      if (2 * wa <= bestV) break;
      for (let j = i + 1; j < cands.length; j++) {
        const b = cands[j], v = wa + w.get(key(b));
        if (v <= bestV) break;
        if (a.every(f => !b.includes(f))) { bestV = v; bestS = [a, b]; }
      }
    }
    return [bestV, bestS];
  }

  function localSearch(rings, w) {
    const heavy = rings.slice().sort((a, b) => w.get(key(b)) - w.get(key(a)) || cmpArr(a, b));
    const tol = 1e-9 * Math.max(0, ...rings.map(r => w.get(key(r))));
    let chosen = greedy(rings, w), moves = 0;
    for (;;) {
      const owner = new Map();
      chosen.forEach(r => r.forEach(f => owner.set(f, r)));
      const free = [], only = new Map(chosen.map(r => [key(r), []]));
      for (const r of heavy) {
        const bl = new Set(r.filter(f => owner.has(f)).map(f => owner.get(f)));
        if (bl.size === 0) free.push(r);
        else if (bl.size === 1) { const b = [...bl][0]; if (key(b) !== key(r)) only.get(key(b)).push(r); }
      }
      let gain = 0, out = null, ins = [];
      if (free.length && w.get(key(free[0])) > 0) { gain = w.get(key(free[0])); ins = [free[0]]; }
      for (const r of chosen.slice().sort(cmpArr)) {
        const cands = only.get(key(r)).concat(free).sort((a, b) => w.get(key(b)) - w.get(key(a)) || cmpArr(a, b));
        const [v, rep] = bestOneOrTwo(cands, w);
        const g = v - w.get(key(r));
        if (g > tol && g > gain) { gain = g; out = r; ins = rep; }
      }
      if (!ins.length) break;
      if (out) chosen = chosen.filter(r => r !== out);
      chosen = chosen.concat(ins); moves++;
    }
    return { chosen, moves };
  }

  /* Branch and bound v3: branch on the most constrained family; bound = min(best share, toll bound). */
  function branchAndBound(ringsIn, w, timeLimitMs) {
    const t0 = performance.now(), deadline = t0 + (timeLimitMs || 3000);
    const rings = ringsIn.filter(r => w.get(key(r)) >= 0);
    const W = rings.map(r => w.get(key(r))), M = rings;
    const tol = 1e-9 * Math.max(0, ...W);
    const whole = W.every(x => Number.isInteger(x));
    let best = localSearch(rings, w).chosen.slice();
    let bestV = best.reduce((s, r) => s + w.get(key(r)), 0);
    const ringsOf = new Map();
    M.forEach((fams, r) => fams.forEach(f => { if (!ringsOf.has(f)) ringsOf.set(f, []); ringsOf.get(f).push(r); }));
    const fams = [...ringsOf.keys()].sort((a, b) => a - b);
    fams.forEach(f => ringsOf.get(f).sort((a, b) => W[b] - W[a] || cmpArr(M[a], M[b])));
    const byShare = new Map(fams.map(f => [f, ringsOf.get(f).slice().sort((a, b) => W[b] / M[b].length - W[a] / M[a].length)]));
    const blocks = new Array(M.length).fill(0), avail = new Map(fams.map(f => [f, ringsOf.get(f).length]));
    const toll = new Map(fams.map(f => { const r = byShare.get(f)[0]; return [f, W[r] / M[r].length]; }));
    const chosen = [];
    let nodes = 0, pruned = 0, timedOut = false;
    const OUT = {};
    const decide = f => ringsOf.get(f).forEach(r => { if (++blocks[r] === 1) M[r].forEach(m => avail.set(m, avail.get(m) - 1)); });
    const undo = f => ringsOf.get(f).forEach(r => { if (--blocks[r] === 0) M[r].forEach(m => avail.set(m, avail.get(m) + 1)); });
    function shareBound(value) {
      let b = value, br = null, few = Infinity;
      for (const f of fams) {
        const a = avail.get(f); if (!a) continue;
        const r = byShare.get(f).find(x => !blocks[x]);
        b += W[r] / M[r].length;
        if (a < few) { few = a; br = f; }
      }
      return [b, br];
    }
    function tollBound(value, steps) {
      const act = fams.filter(f => avail.get(f) > 0), open = [];
      for (let r = 0; r < M.length; r++) if (!blocks[r]) open.push(r);
      const target = bestV + tol - value; let bst = Infinity;
      for (let s = 0; s < steps; s++) {
        if (performance.now() > deadline) throw OUT;
        let total = 0; const used = new Map(act.map(f => [f, 0]));
        act.forEach(f => { total += toll.get(f); });
        for (const r of open) {
          let pr = W[r]; M[r].forEach(m => { pr -= toll.get(m); });
          if (pr > 0) { total += pr; M[r].forEach(m => used.set(m, used.get(m) + 1)); }
        }
        bst = Math.min(bst, total);
        if (bst <= target) break;
        let norm = 0; act.forEach(f => { const g = 1 - used.get(f); norm += g * g; });
        if (!norm) break;
        const step = (total - target) / norm;
        act.forEach(f => toll.set(f, Math.max(0, toll.get(f) - step * (1 - used.get(f)))));
      }
      return value + bst;
    }
    function explore(value) {
      if (++nodes % 64 === 0 && performance.now() > deadline) throw OUT;
      let [bound, f] = shareBound(value);
      if (f === null) return;
      if (bound > bestV + tol) bound = Math.min(bound, tollBound(value, 10));
      if (whole) bound = Math.floor(bound + tol);
      if (bound <= bestV + tol) { pruned++; return; }
      for (const r of ringsOf.get(f).slice()) {
        if (blocks[r]) continue;
        chosen.push(r); M[r].forEach(decide);
        const v = value + W[r];
        if (v > bestV + tol) { bestV = v; best = chosen.map(x => M[x]); }
        explore(v);
        M[r].forEach(undo); chosen.pop();
      }
      decide(f); explore(value); undo(f);
    }
    try { if (fams.length) tollBound(0, 100); explore(0); } catch (e) { if (e === OUT) timedOut = true; else throw e; }
    return { chosen: best, optimal: !timedOut, nodes, pruned };
  }

  function solve(name, rings, w) {
    const t = performance.now();
    let res;
    if (name === "first-come") res = { chosen: firstCome(rings), optimal: false };
    else if (name === "greedy") res = { chosen: greedy(rings, w), optimal: false };
    else if (name === "local-search") { const r = localSearch(rings, w); res = { chosen: r.chosen, optimal: false, moves: r.moves }; }
    else res = branchAndBound(rings, w, 3000);
    res.ms = performance.now() - t;
    res.chosen = res.chosen.slice().sort((a, b) => a.length - b.length || cmpArr(a, b));
    res.value = res.chosen.reduce((s, r) => s + w.get(key(r)), 0);
    res.transplants = res.chosen.reduce((s, r) => s + r.length, 0);
    return res;
  }

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const CAN_GIVE = { O: ["O", "A", "B", "AB"], A: ["A", "AB"], B: ["B", "AB"], AB: ["AB"] };
  function pick(r, items, shares) { let x = r(), s = 0; for (let i = 0; i < items.length; i++) { s += shares[i]; if (x < s) return items[i]; } return items[items.length - 1]; }
  function simulatedPool(n, seed) {
    const r = rng(seed), G = ["O", "A", "B", "AB"], S = [0.37, 0.22, 0.33, 0.08];
    const fams = [];
    while (fams.length < n) {
      const patient = pick(r, G, S), donor = pick(r, G, S), pra = pick(r, [0.05, 0.45, 0.9], [0.7, 0.2, 0.1]);
      if (!CAN_GIVE[donor].includes(patient) || r() < pra) fams.push({ id: fams.length + 1, donor, patient, pra });
    }
    const edges = [];
    fams.forEach(a => fams.forEach(b => { if (a !== b && CAN_GIVE[a.donor].includes(b.patient) && r() >= b.pra) edges.push([a.id, b.id]); }));
    return { name: `Simulated pool · ${n} families · seed ${seed}`, families: fams, edges };
  }

  root.DB = { findRings, weights, weightOf, solve, rng, simulatedPool, key, ringEdges, conflictCounts, cmpArr };
})(typeof window !== "undefined" ? window : globalThis);
