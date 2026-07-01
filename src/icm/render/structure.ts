import fs from "node:fs";
import path from "node:path";
import { joinScope, ICM_DIR } from "../paths.js";
import { scopeHasIcm } from "../root.js";

export interface StructureEntry {
  name: string;
  isArea: boolean;
}

export function listScopeChildren(root: string, scope: string): StructureEntry[] {
  const scopeDir = joinScope(root, scope);
  if (!fs.existsSync(scopeDir)) {
    return [];
  }

  const entries: StructureEntry[] = [];
  for (const name of fs.readdirSync(scopeDir).sort()) {
    if (name.startsWith(".")) continue;
    const childPath = path.join(scopeDir, name);
    const stat = fs.statSync(childPath);
    if (!stat.isDirectory()) continue;
    const isArea = scopeHasIcm(root, scope === "." ? name : `${scope}/${name}`);
    entries.push({ name, isArea });
  }
  return entries;
}

export function buildFolderStructure(root: string, scope: string): string {
  const scopeLabel = scope === "." ? "." : `${scope}/`;
  const lines: string[] = [scopeLabel];

  const children = listScopeChildren(root, scope);
  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    const isLast = i === children.length - 1;
    const prefix = isLast ? "└── " : "├── ";
    if (child.isArea) {
      lines.push(`${prefix}${child.name}/`);
    } else {
      lines.push(`${prefix}${child.name}/`);
      appendTree(root, scope, child.name, isLast ? "    " : "│   ", lines);
    }
  }

  return lines.join("\n");
}

function appendTree(
  root: string,
  scope: string,
  dirName: string,
  indent: string,
  lines: string[],
): void {
  const childScope = scope === "." ? dirName : `${scope}/${dirName}`;
  const dir = joinScope(root, childScope);
  if (!fs.existsSync(dir)) return;

  const children = fs
    .readdirSync(dir)
    .filter((n) => !n.startsWith(".") && n !== ICM_DIR && n !== "CONTEXT.md")
    .sort();

  for (let i = 0; i < children.length; i++) {
    const name = children[i];
    const full = path.join(dir, name);
    const isLast = i === children.length - 1;
    const prefix = isLast ? "└── " : "├── ";
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      const subScope = `${childScope}/${name}`;
      if (scopeHasIcm(root, subScope)) {
        lines.push(`${indent}${prefix}${name}/`);
      } else {
        lines.push(`${indent}${prefix}${name}/`);
        appendTree(root, childScope, name, indent + (isLast ? "    " : "│   "), lines);
      }
    } else {
      lines.push(`${indent}${prefix}${name}`);
    }
  }
}
