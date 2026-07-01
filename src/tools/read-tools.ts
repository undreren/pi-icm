import { Type } from "typebox";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { findIcmRoot } from "../icm/root.js";
import { readBootstrap, readScopeIndex } from "../icm/scope.js";
import { readFile } from "../icm/mutate/create-file.js";
import { loadPlaybook, loadPlaybookByPath } from "../icm/playbook.js";
import { validateIcmProject } from "../icm/validate.js";
import { registerIcmTool, toolOk } from "./helpers.js";

export function registerReadTools(pi: ExtensionAPI): void {
  registerIcmTool(pi, {
    name: "icm_read_root",
    label: "ICM: Read root",
    description: "Resolve ICM repository root and validity from cwd or optional path.",
    promptSnippet: "Detect ICM project root and convention version",
    parameters: Type.Object({
      path: Type.Optional(Type.String({ description: "Start path (default: cwd)" })),
    }),
    needsRoot: false,
    async execute(_root, params) {
      const info = findIcmRoot(params.path as string | undefined);
      return toolOk(
        info.valid ? `ICM root: ${info.root}` : "Not inside a valid ICM project",
        info,
      );
    },
  });

  registerIcmTool(pi, {
    name: "icm_read_bootstrap",
    label: "ICM: Read bootstrap",
    description: "Load AGENTS.md and root scope index for session bootstrap.",
    promptSnippet: "Bootstrap ICM session with agents rules and root scope index",
    promptGuidelines: [
      "Use icm_read_bootstrap on the first repo task in a session.",
    ],
    parameters: Type.Object({}),
    async execute(root) {
      const { agentsMd, scope } = readBootstrap(root);
      return toolOk("Loaded ICM bootstrap (AGENTS.md + root scope index).", {
        agentsMd,
        charter: scope.charter,
        areas: scope.areas,
        contents: scope.contents,
        playbooks: scope.playbooks,
      });
    },
  });

  registerIcmTool(pi, {
    name: "icm_read_scope",
    label: "ICM: Read scope",
    description: "Read parsed .icm/ index for a scope (charter, areas, contents, playbooks).",
    promptSnippet: "Read ICM scope index at a path",
    parameters: Type.Object({
      scope: Type.Optional(
        Type.String({ description: "Scope path relative to root (default: .)" }),
      ),
    }),
    async execute(root, params) {
      const scope = (params.scope as string | undefined) ?? ".";
      const index = readScopeIndex(root, scope);
      return toolOk(`Scope: ${index.scope}`, index);
    },
  });

  registerIcmTool(pi, {
    name: "icm_read_file",
    label: "ICM: Read file",
    description: "Read a file under the ICM root with parsed YAML frontmatter.",
    promptSnippet: "Read a domain file with frontmatter parsing",
    promptGuidelines: ["Prefer icm_read_file over raw read in ICM repositories."],
    parameters: Type.Object({
      path: Type.String({ description: "File path relative to ICM root" }),
    }),
    async execute(root, params) {
      const result = readFile(root, params.path as string);
      return toolOk(
        result.exists ? `Read ${result.path}` : `File not found: ${result.path}`,
        result,
      );
    },
  });

  registerIcmTool(pi, {
    name: "icm_read_playbook",
    label: "ICM: Read playbook",
    description: "Load a playbook from .icm/playbooks/ by scope+name or explicit path.",
    promptSnippet: "Open an ICM playbook procedure",
    parameters: Type.Object({
      scope: Type.Optional(Type.String({ description: "Scope containing the playbook" })),
      name: Type.Optional(Type.String({ description: "Playbook slug (without .md)" })),
      path: Type.Optional(Type.String({ description: "Explicit playbook path relative to root" })),
    }),
    async execute(root, params) {
      const pb =
        params.path !== undefined
          ? loadPlaybookByPath(root, params.path as string)
          : loadPlaybook(root, (params.scope as string) ?? ".", params.name as string);
      return toolOk(`Playbook: ${pb.title} (${pb.type})`, pb);
    },
  });

  registerIcmTool(pi, {
    name: "icm_read_validate",
    label: "ICM: Validate",
    description: "Lint .icm/ consistency; optionally check CONTEXT.md matches generated output.",
    parameters: Type.Object({
      checkContext: Type.Optional(
        Type.Boolean({ description: "Diff committed CONTEXT.md vs generated" }),
      ),
    }),
    async execute(root, params) {
      const result = validateIcmProject(root, {
        checkContext: params.checkContext === true,
      });
      const text = result.ok
        ? "ICM validation passed."
        : `ICM validation failed (${result.issues.length} issues).`;
      return toolOk(text, result);
    },
  });
}
