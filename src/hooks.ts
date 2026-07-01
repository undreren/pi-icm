import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { findIcmRoot } from "./icm/root.js";
import { readBootstrap } from "./icm/scope.js";
import { validateFromCwd } from "./icm/validate.js";
import { ICM_SYSTEM_APPENDIX } from "./guidelines.js";

export function registerHooks(pi: ExtensionAPI): void {
  pi.on("session_start", async (_event, ctx) => {
    const info = findIcmRoot(ctx.cwd);
    if (info.valid && ctx.hasUI) {
      ctx.ui.notify(`ICM project: ${info.root}`, "info");
    }
  });

  pi.on("before_agent_start", async (event) => {
    const info = findIcmRoot();
    if (!info.valid) return;
    return {
      systemPrompt: `${event.systemPrompt ?? ""}\n\n${ICM_SYSTEM_APPENDIX}`,
    };
  });
}

export function getBootstrapSummary(): string {
  const info = findIcmRoot();
  if (!info.valid) return "Not inside a valid ICM project.";
  const { agentsMd, scope } = readBootstrap(info.root);
  return [
    `ICM root: ${info.root}`,
    "",
    "## AGENTS.md",
    agentsMd,
    "",
    `## Root charter: ${scope.charter.title}`,
    scope.charter.body,
    "",
    `Areas: ${scope.areas.map((a) => a.slug).join(", ") || "(none)"}`,
    `Playbooks: ${scope.playbooks.map((p) => p.slug).join(", ") || "(none)"}`,
  ].join("\n");
}

export function getValidationSummary(checkContext = false): string {
  const result = validateFromCwd({ checkContext });
  if (result.ok) return "ICM validation passed.";
  return [
    `ICM validation failed (${result.issues.length} issues):`,
    ...result.issues.map((i) => `- [${i.code}] ${i.message}${i.path ? ` (${i.path})` : ""}`),
  ].join("\n");
}
