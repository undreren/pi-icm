import fs from "node:fs";
import path from "node:path";
import { readCharter } from "./charter.js";
import { AGENTS_FILE } from "./paths.js";
import { loadPlaybookIndexes } from "./playbook.js";
import { normalizeScope } from "./paths.js";
import type { ScopeIndex } from "./types.js";
import { readAreasYaml, readContentsYaml } from "./yaml.js";

export function readScopeIndex(root: string, scope: string): ScopeIndex {
  const norm = normalizeScope(scope);
  const charter = readCharter(root, norm);
  const areas = readAreasYaml(root, norm);
  const contents = readContentsYaml(root, norm);
  const playbooks = loadPlaybookIndexes(root, norm);

  return {
    scope: norm,
    charter,
    areas,
    contents,
    playbooks,
  };
}

export function readBootstrap(root: string): {
  agentsMd: string;
  scope: ScopeIndex;
} {
  const agentsPath = path.join(root, AGENTS_FILE);
  const agentsMd = fs.readFileSync(agentsPath, "utf8");
  const scope = readScopeIndex(root, ".");
  return { agentsMd, scope };
}
