import fs from "node:fs";
import path from "node:path";
import {
  getStringField,
  mergeFrontmatter,
  parseMarkdown,
  renderMarkdown,
} from "../frontmatter.js";
import { IcmError } from "../errors.js";
import { findOwningScope } from "../root.js";
import { resolveRepoPath } from "../paths.js";
import { renderScopeAndAncestors } from "../render/context.js";
import { readContentsYaml, writeContentsYaml } from "../yaml.js";

export interface WriteFileParams {
  root: string;
  path: string;
  body?: string;
  frontmatter?: Record<string, unknown>;
  mode?: "replace" | "append";
  description?: string;
}

export function writeFile(params: WriteFileParams): void {
  const abs = resolveRepoPath(params.root, params.path);
  if (!fs.existsSync(abs)) {
    throw new IcmError("PATH_NOT_FOUND", `File not found: ${params.path}`);
  }

  const raw = fs.readFileSync(abs, "utf8");
  const { frontmatter, body: existingBody } = parseMarkdown(raw);

  let body = existingBody;
  if (params.body !== undefined) {
    body = params.mode === "append" ? existingBody + params.body : params.body;
  }

  const mergedFm = params.frontmatter
    ? mergeFrontmatter(frontmatter, params.frontmatter)
    : frontmatter;

  const content =
    Object.keys(mergedFm).length > 0 ? renderMarkdown(mergedFm, body) : body;

  fs.writeFileSync(abs, content, "utf8");

  if (params.description !== undefined) {
    syncContentDescription(params.root, params.path, params.description);
  } else if (params.frontmatter?.description) {
    const desc = getStringField(mergedFm, "description");
    if (desc) syncContentDescription(params.root, params.path, desc);
  }
}

function syncContentDescription(root: string, relPath: string, description: string): void {
  const scope = findOwningScope(root, relPath);
  const contents = readContentsYaml(root, scope);
  const idx = contents.findIndex((c) => c.path === relPath);
  if (idx === -1) return;
  contents[idx] = { ...contents[idx], description };
  writeContentsYaml(root, scope, contents);
  renderScopeAndAncestors(root, scope);
}
