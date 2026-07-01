import fs from "node:fs";
import path from "node:path";
import { IcmError } from "../errors.js";
import { resolveRepoPath, scopeRelativePath } from "../paths.js";
import { renderAllContexts } from "../render/context.js";
import { findOwningScope } from "../root.js";
import { readAreasYaml, readContentsYaml, writeAreasYaml, writeContentsYaml } from "../yaml.js";

export interface WriteMoveParams {
  root: string;
  from: string;
  to: string;
}

export function writeMove(params: WriteMoveParams): void {
  const fromAbs = resolveRepoPath(params.root, params.from);
  const toAbs = resolveRepoPath(params.root, params.to);

  if (!fs.existsSync(fromAbs)) {
    throw new IcmError("PATH_NOT_FOUND", `Source not found: ${params.from}`);
  }
  if (fs.existsSync(toAbs)) {
    throw new IcmError("ALREADY_EXISTS", `Target already exists: ${params.to}`);
  }

  fs.mkdirSync(path.dirname(toAbs), { recursive: true });
  fs.renameSync(fromAbs, toAbs);

  const fromRel = scopeRelativePath(params.root, fromAbs);
  const toRel = scopeRelativePath(params.root, toAbs);

  updateContentsPaths(params.root, fromRel, toRel);
  updateAreasPaths(params.root, fromRel, toRel);

  renderAllContexts(params.root);
}

function updateContentsPaths(root: string, from: string, to: string): void {
  const scopes = collectAllScopes(root, ".");
  for (const scope of scopes) {
    const contents = readContentsYaml(root, scope);
    let changed = false;
    const updated = contents.map((c) => {
      if (c.path === from) {
        changed = true;
        return { ...c, path: to };
      }
      if (c.path.startsWith(from + "/")) {
        changed = true;
        return { ...c, path: to + c.path.slice(from.length) };
      }
      return c;
    });
    if (changed) writeContentsYaml(root, scope, updated);
  }
}

function updateAreasPaths(root: string, from: string, to: string): void {
  const scopes = collectAllScopes(root, ".");
  for (const scope of scopes) {
    const areas = readAreasYaml(root, scope);
    let changed = false;
    const updated = areas.map((a) => {
      const areaPath = scope === "." ? a.slug : `${scope}/${a.slug}`;
      if (areaPath === from || areaPath.startsWith(from + "/")) {
        changed = true;
        const newPath = to + areaPath.slice(from.length);
        const newSlug = newPath.split("/").pop()!;
        return { ...a, slug: newSlug };
      }
      return a;
    });
    if (changed) writeAreasYaml(root, scope, updated);
  }
}

function collectAllScopes(root: string, scope: string): string[] {
  const result = [scope];
  for (const area of readAreasYaml(root, scope)) {
    const child = scope === "." ? area.slug : `${scope}/${area.slug}`;
    result.push(...collectAllScopes(root, child));
  }
  return result;
}
