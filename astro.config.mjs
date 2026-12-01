// @ts-check
import { defineConfig } from "astro/config";

// Static site, hosted on GitHub Pages at https://mahabu-subhani.github.io/donorbridge-site/
// Every internal link goes through `href()` in src/lib/paths.js, so it follows `base`.
// To host it somewhere else at the root of a domain, change `site` and remove `base`.
export default defineConfig({
  site: "https://mahabu-subhani.github.io",
  base: "/donorbridge-site",
  output: "static",
  trailingSlash: "ignore",
  devToolbar: { enabled: false },
});
