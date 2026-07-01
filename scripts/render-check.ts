import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderAllContexts } from "../src/icm/render/context.js";
import { validateIcmProject } from "../src/icm/validate.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixturesDir = path.join(root, "test", "fixtures");

let failed = false;

for (const name of fs.readdirSync(fixturesDir)) {
  const fixturePath = path.join(fixturesDir, name);
  if (!fs.statSync(fixturePath).isDirectory()) continue;

  renderAllContexts(fixturePath);
  const result = validateIcmProject(fixturePath, { checkContext: true });
  if (!result.ok) {
    console.error(`Render check failed for ${name}:`);
    for (const issue of result.issues) {
      console.error(`  [${issue.code}] ${issue.message}${issue.path ? ` (${issue.path})` : ""}`);
    }
    failed = true;
  } else {
    console.log(`Render check ${name}: OK`);
  }
}

if (failed) process.exit(1);
