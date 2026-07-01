import fs from "node:fs";
import path from "node:path";
import { IcmError } from "../errors.js";
import {
  getStringField,
  parseMarkdown,
  renderMarkdown,
} from "../frontmatter.js";
import { resolveRepoPath } from "../paths.js";
import { renderScopeAndAncestors } from "../render/context.js";
import { findOwningScope } from "../root.js";
import { readContentsYaml, writeContentsYaml } from "../yaml.js";

export interface CreateFileParams {
  root: string;
  path: string;
  body: string;
  frontmatter?: Record<string, unknown>;
  description?: string;
  register?: boolean;
}

export function createFile(params: CreateFileParams): string {
  const abs = resolveRepoPath(params.root, params.path);
  if (fs.existsSync(abs)) {
    throw new IcmError("ALREADY_EXISTS", `File already exists: ${params.path}`);
  }

  fs.mkdirSync(path.dirname(abs), { recursive: true });

  const fm = params.frontmatter ?? {};
  const content =
    Object.keys(fm).length > 0
      ? renderMarkdown(fm, params.body)
      : params.body;

  fs.writeFileSync(abs, content, "utf8");

  if (params.register !== false) {
    registerContent(params.root, params.path, params.description, fm);
  }

  return params.path;
}

function registerContent(
  root: string,
  relPath: string,
  description: string | undefined,
  fm: Record<string, unknown>,
): void {
  const scope = findOwningScope(root, relPath);
  const contents = readContentsYaml(root, scope);
  if (contents.some((c) => c.path === relPath)) {
    return;
  }

  const desc =
    description ??
    getStringField(fm, "description") ??
    `File at ${relPath}`;

  contents.push({ path: relPath, description: desc });
  writeContentsYaml(root, scope, contents);
  renderScopeAndAncestors(root, scope);
}

export function readFile(root: string, relPath: string): {
  path: string;
  body: string;
  frontmatter: Record<string, unknown>;
  exists: boolean;
} {
  const abs = resolveRepoPath(root, relPath);
  if (!fs.existsSync(abs)) {
    return { path: relPath, body: "", frontmatter: {}, exists: false };
  }
  const raw = fs.readFileSync(abs, "utf8");
  const { frontmatter, body } = parseMarkdown(raw);
  return { path: relPath, body, frontmatter, exists: true };
}
