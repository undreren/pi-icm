import fs from "node:fs";
import path from "node:path";
import { AGENTS_FILE, ICM_DIR, joinScope } from "./paths.js";
import { ICM_VERSION, type RootInfo } from "./types.js";

function hasIcmCharter(dir: string): boolean {
  return fs.existsSync(path.join(dir, ICM_DIR, "charter.md"));
}

function isValidIcmRoot(dir: string): boolean {
  return fs.existsSync(path.join(dir, AGENTS_FILE)) && hasIcmCharter(dir);
}

export function findIcmRoot(startPath?: string): RootInfo {
  const cwd = process.cwd();
  let current = path.resolve(startPath ?? cwd);

  while (true) {
    if (isValidIcmRoot(current)) {
      return { root: current, valid: true, version: ICM_VERSION, cwd };
    }
    const parent = path.dirname(current);
    if (parent === current) {
      return { root: cwd, valid: false, version: ICM_VERSION, cwd };
    }
    current = parent;
  }
}

export function requireIcmRoot(startPath?: string): string {
  const info = findIcmRoot(startPath);
  if (!info.valid) {
    throw new Error("Not inside a valid ICM project (need AGENTS.md and .icm/charter.md)");
  }
  return info.root;
}

export function scopeHasIcm(root: string, scope: string): boolean {
  return fs.existsSync(path.join(joinScope(root, scope), ICM_DIR, "charter.md"));
}

export function findOwningScope(root: string, fileRelPath: string): string {
  const parts = fileRelPath.replace(/\\/g, "/").split("/");
  if (parts.length > 1) {
    parts.pop();
  } else {
    return ".";
  }

  while (parts.length >= 0) {
    const scope = parts.length === 0 ? "." : parts.join("/");
    if (scopeHasIcm(root, scope)) {
      return scope;
    }
    parts.pop();
  }

  return ".";
}

export function listAncestorScopes(root: string, scope: string): string[] {
  const scopes: string[] = [];
  let current = scope === "." ? "" : scope;
  while (true) {
    scopes.push(current === "" ? "." : current);
    if (current === "" || current === ".") break;
    const idx = current.lastIndexOf("/");
    current = idx === -1 ? "" : current.slice(0, idx);
  }
  return scopes;
}
