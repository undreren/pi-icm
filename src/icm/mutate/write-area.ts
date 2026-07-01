import fs from "node:fs";
import path from "node:path";
import { IcmError } from "../errors.js";
import { joinScope, normalizeScope } from "../paths.js";
import { renderAllContexts } from "../render/context.js";
import { scopeHasIcm } from "../root.js";
import { readAreasYaml, writeAreasYaml } from "../yaml.js";

export interface WriteAreaParams {
  root: string;
  scope: string;
  slug: string;
  newSlug?: string;
  title?: string;
  role?: string;
}

export function writeArea(params: WriteAreaParams): string {
  const scope = normalizeScope(params.scope);
  if (!scopeHasIcm(params.root, scope)) {
    throw new IcmError("INVALID_SCOPE", `Scope has no .icm/: ${scope}`);
  }

  const areas = readAreasYaml(params.root, scope);
  const idx = areas.findIndex((a) => a.slug === params.slug);
  if (idx === -1) {
    throw new IcmError("PATH_NOT_FOUND", `Area not registered: ${params.slug}`);
  }

  const oldScope = scope === "." ? params.slug : `${scope}/${params.slug}`;
  let newSlug = params.newSlug ?? params.slug;
  let newScope = scope === "." ? newSlug : `${scope}/${newSlug}`;

  if (params.newSlug && params.newSlug !== params.slug) {
    const oldPath = joinScope(params.root, oldScope);
    const newPath = joinScope(params.root, newScope);
    if (fs.existsSync(newPath)) {
      throw new IcmError("ALREADY_EXISTS", `Target area path exists: ${newSlug}`);
    }
    fs.renameSync(oldPath, newPath);
    updatePathsInRepo(params.root, oldScope, newScope);
  }

  areas[idx] = {
    slug: newSlug,
    title: params.title ?? areas[idx].title,
    role: params.role ?? areas[idx].role,
  };
  writeAreasYaml(params.root, scope, areas);

  renderAllContexts(params.root);
  return newScope;
}

function updatePathsInRepo(root: string, oldPrefix: string, newPrefix: string): void {
  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "node_modules" || entry.name === ".git") continue;
        walk(full);
      } else if (entry.name.endsWith(".yaml") || entry.name.endsWith(".md")) {
        let content = fs.readFileSync(full, "utf8");
        const updated = content
          .split(oldPrefix)
          .join(newPrefix);
        if (updated !== content) {
          fs.writeFileSync(full, updated, "utf8");
        }
      }
    }
  };
  walk(root);
}
