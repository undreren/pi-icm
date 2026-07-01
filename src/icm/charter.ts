import fs from "node:fs";
import path from "node:path";
import { IcmError } from "./errors.js";
import { icmDirForScope } from "./paths.js";
import type { Charter } from "./types.js";

export function parseCharter(content: string): Charter {
  const lines = content.split("\n");
  const titleLineIdx = lines.findIndex((l) => l.startsWith("# "));
  if (titleLineIdx === -1) {
    throw new IcmError("PARSE_ERROR", "charter.md must start with an H1 (# Title)");
  }
  const title = lines[titleLineIdx].slice(2).trim();
  const body = lines
    .slice(titleLineIdx + 1)
    .join("\n")
    .trim();
  return { title, body };
}

export function renderCharter(charter: Charter): string {
  const body = charter.body.trim();
  if (body) {
    return `# ${charter.title}\n\n${body}\n`;
  }
  return `# ${charter.title}\n`;
}

export function readCharter(root: string, scope: string): Charter {
  const filePath = path.join(icmDirForScope(root, scope), "charter.md");
  if (!fs.existsSync(filePath)) {
    throw new IcmError("PATH_NOT_FOUND", `Missing charter at scope ${scope}`);
  }
  return parseCharter(fs.readFileSync(filePath, "utf8"));
}

export function writeCharter(root: string, scope: string, charter: Charter): void {
  const dir = icmDirForScope(root, scope);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "charter.md"), renderCharter(charter), "utf8");
}
