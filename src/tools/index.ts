import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { registerReadTools } from "./read-tools.js";
import { registerCreateTools } from "./create-tools.js";
import { registerWriteTools } from "./write-tools.js";
import { registerDeleteTools } from "./delete-tools.js";

export function registerAllTools(pi: ExtensionAPI): void {
  registerReadTools(pi);
  registerCreateTools(pi);
  registerWriteTools(pi);
  registerDeleteTools(pi);
}
