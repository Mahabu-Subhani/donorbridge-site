// Every internal link goes through href(), so the site still works if it is
// hosted under a sub-path (set `base` in astro.config.mjs).
const RAW = import.meta.env.BASE_URL || "/";
const BASE = RAW.endsWith("/") ? RAW : RAW + "/";

export const href = (p = "") => BASE + p.replace(/^\/+/, "");

export const PAGES = [
  { n: "01", slug: "how-it-works/", label: "How it works", title: "How a swap works",
    blurb: "Five steps, from three blocked transplants to a ring that plans for failure." },
  { n: "02", slug: "match-board/", label: "Match board", title: "The match board",
    blurb: "Four solvers, one pool. Watch which swaps they pick, then roll the final tests." },
  { n: "03", slug: "beat-greedy/", label: "Beat greedy", title: "Beat greedy",
    blurb: "A puzzle. Build your own plan and see if it places more patients than the greedy solver." },
  { n: "04", slug: "research/", label: "Research", title: "The third family question",
    blurb: "When is a third family worth the risk? The team's numbers, and the four solvers behind them." },
  { n: "05", slug: "about/", label: "About", title: "Why now, and who built this",
    blurb: "What changed in India in 2025 and 2026, what this project is, and every source." },
];

export const isCurrent = (pathname, slug) => pathname.replace(/\/?$/, "/") === href(slug);
