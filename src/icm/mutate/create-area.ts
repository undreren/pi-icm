import fs from "node:fs";
import path from "node:path";
import { writeCharter } from "../charter.js";
import { IcmError } from "../errors.js";
import { joinScope, normalizeScope } from "../paths.js";
import { renderScopeAndAncestors } from "../render/context.js";
import { scopeHasIcm } from "../root.js";
import { readAreasYaml, writeAreasYaml, writeContentsYaml } from "../yaml.js";

export interface CreateAreaParams {
  root: string;
  scope: string;
  slug: string;
  title: string;
  role: string;
  purpose?: string;
}

export function createArea(params: CreateAreaParams): string {
  const scope = normalizeScope(params.scope);
  if (!scopeHasIcm(params.root, scope)) {
    throw new IcmError("INVALID_SCOPE", `Scope has no .icm/: ${scope}`);
  }

  const slug = params.slug.replace(/\\/g, "/");
  if (slug.includes("/") || slug.startsWith(".")) {
    throw new IcmError("INVALID_INPUT", "Area slug must be a single directory name");
  }

  const areaPath = path.join(joinScope(params.root, scope), slug);
  if (fs.existsSync(areaPath)) {
    throw new IcmError("ALREADY_EXISTS", `Area already exists: ${slug}`);
  }

  const areas = readAreasYaml(params.root, scope);
  if (areas.some((a) => a.slug === slug)) {
    throw new IcmError("ALREADY_EXISTS", `Area already registered: ${slug}`);
  }

  fs.mkdirSync(path.join(areaPath, ".icm", "playbooks"), { recursive: true });
  writeAreasYaml(params.root, `${scope === "." ? slug : `${scope}/${slug}`}`, []);
  writeContentsYamlEmpty(params.root, scope === "." ? slug : `${scope}/${slug}`);

  writeCharter(params.root, scope === "." ? slug : `${scope}/${slug}`, {
    title: params.title,
    body: params.purpose ?? params.role,
  });

  areas.push({ slug, title: params.title, role: params.role });
  writeAreasYaml(params.root, scope, areas);

  const areaScope = scope === "." ? slug : `${scope}/${slug}`;
  renderScopeAndAncestors(params.root, areaScope);

  return areaScope;
}

function writeContentsYamlEmpty(root: string, scope: string): void {
  writeContentsYaml(root, scope, []);
}
