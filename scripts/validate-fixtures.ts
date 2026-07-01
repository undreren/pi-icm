import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateIcmProject } from "../src/icm/validate.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixturesDir = path.join(root, "test", "fixtures");

let failed = false;

for (const name of fs.readdirSync(fixturesDir)) {
  const fixturePath = path.join(fixturesDir, name);
  if (!fs.statSync(fixturePath).isDirectory()) continue;
  const result = validateIcmProject(fixturePath);
  if (!result.ok) {
    console.error(`Fixture ${name} failed validation:`);
    for (const issue of result.issues) {
      console.error(`  [${issue.code}] ${issue.message}${issue.path ? ` (${issue.path})` : ""}`);
    }
    failed = true;
  } else {
    console.log(`Fixture ${name}: OK`);
  }
}

if (failed) process.exit(1);
