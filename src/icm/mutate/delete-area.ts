import fs from "node:fs";
import path from "node:path";
import { IcmError } from "../errors.js";
import { joinScope, normalizeScope } from "../paths.js";
import { renderScopeAndAncestors } from "../render/context.js";
import { scopeHasIcm } from "../root.js";
import { readAreasYaml, writeAreasYaml } from "../yaml.js";

export interface DeleteAreaParams {
  root: string;
  scope: string;
  slug: string;
  confirm: boolean;
}

export function deleteArea(params: DeleteAreaParams): void {
  if (!params.confirm) {
    throw new IcmError("CONFIRM_REQUIRED", "delete_area requires confirm: true");
  }

  const scope = normalizeScope(params.scope);
  if (!scopeHasIcm(params.root, scope)) {
    throw new IcmError("INVALID_SCOPE", `Scope has no .icm/: ${scope}`);
  }

  const areas = readAreasYaml(params.root, scope);
  const idx = areas.findIndex((a) => a.slug === params.slug);
  if (idx === -1) {
    throw new IcmError("PATH_NOT_FOUND", `Area not registered: ${params.slug}`);
  }

  const areaScope = scope === "." ? params.slug : `${scope}/${params.slug}`;
  const areaPath = joinScope(params.root, areaScope);
  if (fs.existsSync(areaPath)) {
    fs.rmSync(areaPath, { recursive: true, force: true });
  }

  areas.splice(idx, 1);
  writeAreasYaml(params.root, scope, areas);
  renderScopeAndAncestors(params.root, scope);
}
