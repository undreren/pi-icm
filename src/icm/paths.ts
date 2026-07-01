import path from "node:path";
import { IcmError } from "./errors.js";

export const ICM_DIR = ".icm";
export const CONTEXT_FILE = "CONTEXT.md";
export const AGENTS_FILE = "AGENTS.md";

export function normalizeScope(scope: string): string {
  const s = scope.replace(/\\/g, "/").trim();
  if (s === "" || s === ".") return ".";
  return s.replace(/\/$/, "");
}

export function joinScope(root: string, scope: string): string {
  const norm = normalizeScope(scope);
  if (norm === ".") return root;
  return path.join(root, norm);
}

export function scopeRelativePath(root: string, absolutePath: string): string {
  const rel = path.relative(root, absolutePath);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new IcmError("PATH_OUTSIDE_ROOT", `Path is outside ICM root: ${absolutePath}`);
  }
  return rel.split(path.sep).join("/");
}

export function resolveRepoPath(root: string, relPath: string): string {
  const normalized = relPath.replace(/\\/g, "/");
  const abs = path.resolve(root, normalized);
  const rel = path.relative(root, abs);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new IcmError("PATH_OUTSIDE_ROOT", `Path escapes ICM root: ${relPath}`);
  }
  return abs;
}

export function icmDirForScope(root: string, scope: string): string {
  return path.join(joinScope(root, scope), ICM_DIR);
}

export function contextPathForScope(root: string, scope: string): string {
  return path.join(joinScope(root, scope), CONTEXT_FILE);
}

export function playbookRelPath(slug: string): string {
  return `${ICM_DIR}/playbooks/${slug}.md`;
}

export function slugFromFilename(filename: string): string {
  return filename.replace(/\.md$/i, "");
}

export function titleFromSlug(slug: string): string {
  return slug
    .split(/[_-]/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
