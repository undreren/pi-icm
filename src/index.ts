import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { registerAllTools } from "./tools/index.js";
import { registerCommands } from "./commands.js";
import { registerHooks } from "./hooks.js";

export default function (pi: ExtensionAPI) {
  registerAllTools(pi);
  registerCommands(pi);
  registerHooks(pi);
}
