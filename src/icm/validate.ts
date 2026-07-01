import fs from "node:fs";
import path from "node:path";
import { listPlaybookSlugs, loadPlaybook } from "./playbook.js";
import { joinScope, ICM_DIR } from "./paths.js";
import { findIcmRoot, scopeHasIcm } from "./root.js";
import { renderContextMarkdown } from "./render/context.js";
import type { ValidationIssue, ValidationResult } from "./types.js";
import { readAreasYaml, readContentsYaml } from "./yaml.js";

function issue(code: string, message: string, issuePath?: string): ValidationIssue {
  return { code, message, path: issuePath };
}

export function validateIcmProject(
  root: string,
  options?: { checkContext?: boolean },
): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!scopeHasIcm(root, ".")) {
    issues.push(issue("NOT_ICM_ROOT", "Root missing .icm/charter.md"));
    return { ok: false, issues };
  }

  validateScope(root, ".", issues);

  if (options?.checkContext) {
    checkContextFiles(root, ".", issues);
  }

  return { ok: issues.length === 0, issues };
}

function validateScope(root: string, scope: string, issues: ValidationIssue[]): void {
  const scopeDir = joinScope(root, scope);
  const scopeLabel = scope === "." ? "root" : scope;

  for (const slug of listPlaybookSlugs(root, scope)) {
    try {
      const pb = loadPlaybook(root, scope, slug);
      if (pb.samplePrompts.length > 4) {
        issues.push(
          issue(
            "TOO_MANY_PROMPTS",
            `Playbook ${slug} has more than 4 sample_prompts`,
            pb.path,
          ),
        );
      }
    } catch (e) {
      issues.push(
        issue(
          "PLAYBOOK_PARSE",
          e instanceof Error ? e.message : String(e),
          `${scopeLabel}/.icm/playbooks/${slug}.md`,
        ),
      );
    }
  }

  const areas = readAreasYaml(root, scope);
  for (const area of areas) {
    const areaScope = scope === "." ? area.slug : `${scope}/${area.slug}`;
    const charterPath = path.join(joinScope(root, areaScope), ICM_DIR, "charter.md");
    if (!fs.existsSync(charterPath)) {
      issues.push(
        issue(
          "MISSING_AREA_CHARTER",
          `Area ${area.slug} listed in areas.yaml but missing .icm/charter.md`,
          areaScope,
        ),
      );
    } else {
      validateScope(root, areaScope, issues);
    }
  }

  const contents = readContentsYaml(root, scope);
  for (const entry of contents) {
    const abs = path.resolve(root, entry.path);
    if (!fs.existsSync(abs)) {
      issues.push(
        issue("MISSING_CONTENT", `contents.yaml references missing path`, entry.path),
      );
    }
  }

  if (scope === ".") {
    discoverUnregisteredAreas(root, scopeDir, "", areas, issues);
  } else {
    const parentAreas = readAreasYaml(root, path.dirname(scope) === "." ? "." : scope.split("/").slice(0, -1).join("/") || ".");
    void parentAreas;
  }

  for (const entry of fs.readdirSync(scopeDir)) {
    if (entry.startsWith(".")) continue;
    const childPath = path.join(scopeDir, entry);
    if (!fs.statSync(childPath).isDirectory()) continue;
    const childScope = scope === "." ? entry : `${scope}/${entry}`;
    if (scopeHasIcm(root, childScope)) {
      const registered = areas.some((a) => a.slug === entry);
      if (!registered) {
        issues.push(
          issue(
            "UNREGISTERED_AREA",
            `Directory ${childScope} has .icm/ but is not in areas.yaml`,
            childScope,
          ),
        );
      }
    }
  }
}

function discoverUnregisteredAreas(
  root: string,
  dir: string,
  prefix: string,
  areas: { slug: string }[],
  issues: ValidationIssue[],
): void {
  void root;
  void dir;
  void prefix;
  void areas;
  void issues;
}

function checkContextFiles(root: string, scope: string, issues: ValidationIssue[]): void {
  const contextPath = path.join(joinScope(root, scope), "CONTEXT.md");
  if (!fs.existsSync(contextPath)) {
    issues.push(issue("STALE_CONTEXT", "Missing CONTEXT.md", scope));
    return;
  }
  const expected = renderContextMarkdown(root, scope);
  const actual = fs.readFileSync(contextPath, "utf8");
  if (actual !== expected) {
    issues.push(issue("STALE_CONTEXT", "CONTEXT.md does not match generated output", scope));
  }

  const areas = readAreasYaml(root, scope);
  for (const area of areas) {
    const childScope = scope === "." ? area.slug : `${scope}/${area.slug}`;
    checkContextFiles(root, childScope, issues);
  }
}

export function validateFromCwd(options?: { checkContext?: boolean }): ValidationResult {
  const info = findIcmRoot();
  if (!info.valid) {
    return {
      ok: false,
      issues: [issue("NOT_ICM_ROOT", "Not inside a valid ICM project")],
    };
  }
  return validateIcmProject(info.root, options);
}
