// FridayFind hand-in program (Node 22, standard library only). The site is the
// plain static files in this directory's app/ folder: index.html, its stylesheets
// and its own JavaScript modules, with the deals held in app/deals.js. Nothing the
// site runs, styles or shows is fetched from the network; each deal links out to
// its store. This program hands the site in: it copies app/ and screenshots/ from
// beside this file into /output (or MAKEFUN_OUTPUT_DIR outside the grader) and
// writes /output/dossier.json with the vendored make.fun library, which is the
// summary the judge reads. Leave vendor/makefun-frontend.ts untouched: the scorer
// rebuilds the dossier with its own copy and requires the two to match byte for
// byte. Run it with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Pre-flight check, before anything is copied: refuse to hand in a broken
// entry instead of producing a half-built /output. The scorer would reject a
// missing app/ or screenshots/ (or a screenshot over the 256 KiB cap) anyway,
// so fail here with a message that names the problem.
const MAX_SCREENSHOT_BYTES = 262144;
const appDir = join(here, "app");
const shotsDir = join(here, "screenshots");
if (!existsSync(appDir) || !statSync(appDir).isDirectory()) {
  throw new Error(`FridayFind hand-in refused: app/ is missing beside main.ts (${appDir})`);
}
if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) {
  throw new Error(`FridayFind hand-in refused: screenshots/ is missing beside main.ts (${shotsDir})`);
}
const shots = readdirSync(shotsDir).filter((f) => statSync(join(shotsDir, f)).isFile());
if (shots.length === 0) {
  throw new Error(`FridayFind hand-in refused: screenshots/ is empty — at least one screenshot is required`);
}
for (const shot of shots) {
  const size = statSync(join(shotsDir, shot)).size;
  if (size > MAX_SCREENSHOT_BYTES) {
    throw new Error(
      `FridayFind hand-in refused: screenshot ${shot} is ${size} bytes, over the 256 KiB (${MAX_SCREENSHOT_BYTES} byte) cap — re-export it smaller`,
    );
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's caps, as the kit's starter states them: the dossier text is capped,
// and the build refuses an entry the scorer would refuse (more than 4 screenshots
// or one over 256 KiB; more than 993 files and directories in app/ or 16 MiB of
// app files, counted beside /output's own 1,000-entry cap).
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
