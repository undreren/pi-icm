import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const helpersDir = path.dirname(fileURLToPath(import.meta.url));

export function copyRecursive(src: string, dest: string): void {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function makeTempRepo(fixtureName: string): string {
  const fixturesRoot = path.join(helpersDir, "..", "fixtures", fixtureName);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pi-icm-"));
  copyRecursive(fixturesRoot, tmp);
  return tmp;
}

export function cleanupTempRepo(dir: string): void {
  fs.rmSync(dir, { recursive: true, force: true });
}
