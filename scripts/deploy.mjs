// Builds the site and publishes dist/ to the gh-pages branch of this repo's origin.
// GitHub Pages serves that branch at https://mahabu-subhani.github.io/donorbridge-site/
// Run with: npm run deploy
import { execSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";

const run = (cmd, cwd = ".") => execSync(cmd, { stdio: "inherit", cwd });
const remote = execSync("git remote get-url origin").toString().trim();

run("npm run build");

// GitHub Pages runs Jekyll by default, which drops folders starting with "_" (like _astro/).
writeFileSync("dist/.nojekyll", "");

rmSync("dist/.git", { recursive: true, force: true });
run("git init -q -b gh-pages", "dist");
run("git add -A", "dist");
run(`git commit -q -m "Deploy ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC"`, "dist");
run(`git push -f -q ${remote} gh-pages`, "dist");
rmSync("dist/.git", { recursive: true, force: true });

console.log("\nPushed to gh-pages. The live site updates within a minute or two.");
