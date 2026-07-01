import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { findIcmRoot } from "./icm/root.js";
import { getBootstrapSummary, getValidationSummary } from "./hooks.js";

export function registerCommands(pi: ExtensionAPI): void {
  pi.registerCommand("icm-root", {
    description: "Show detected ICM root",
    handler: async (_args, ctx) => {
      const info = findIcmRoot(ctx.cwd);
      const msg = info.valid
        ? `ICM root: ${info.root} (v${info.version})`
        : "Not inside a valid ICM project.";
      ctx.ui.notify(msg, info.valid ? "info" : "warning");
    },
  });

  pi.registerCommand("icm-bootstrap", {
    description: "Inject ICM bootstrap summary into chat",
    handler: async (_args, ctx) => {
      ctx.ui.notify(getBootstrapSummary(), "info");
    },
  });

  pi.registerCommand("icm-validate", {
    description: "Run ICM validation",
    handler: async (_args, ctx) => {
      ctx.ui.notify(getValidationSummary(false), "info");
    },
  });

  pi.registerCommand("icm-render-check", {
    description: "Validate CONTEXT.md matches generated output",
    handler: async (_args, ctx) => {
      ctx.ui.notify(getValidationSummary(true), "info");
    },
  });
}
