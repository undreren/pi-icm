import type {
  AgentToolResult,
  ExtensionAPI,
  ExtensionContext,
} from "@earendil-works/pi-coding-agent";
import { defineTool } from "@earendil-works/pi-coding-agent";
import type { TSchema } from "typebox";
import { findIcmRoot, requireIcmRoot } from "../icm/root.js";
import { IcmError } from "../icm/errors.js";

export function toolError(err: unknown): AgentToolResult<Record<string, unknown>> {
  const message = err instanceof Error ? err.message : String(err);
  const code = err instanceof IcmError ? err.code : "ERROR";
  return {
    content: [{ type: "text", text: `Error: ${message}` }],
    details: { ok: false, error: message, code },
  };
}

export function toolOk(
  text: string,
  details?: unknown,
): AgentToolResult<Record<string, unknown>> {
  return {
    content: [{ type: "text", text }],
    details: { ok: true, ...(details as Record<string, unknown>) },
  };
}

export interface ToolDef<T extends TSchema> {
  name: string;
  label: string;
  description: string;
  promptSnippet?: string;
  promptGuidelines?: string[];
  parameters: T;
  execute: (
    root: string,
    params: Record<string, unknown>,
    ctx: ExtensionContext,
  ) => Promise<AgentToolResult<Record<string, unknown>>>;
  needsRoot?: boolean;
  skipRoot?: boolean;
}

export function registerIcmTool<T extends TSchema>(
  pi: ExtensionAPI,
  def: ToolDef<T>,
): void {
  pi.registerTool(
    defineTool({
      name: def.name,
      label: def.label,
      description: def.description,
      promptSnippet: def.promptSnippet,
      promptGuidelines: def.promptGuidelines,
      parameters: def.parameters,
      async execute(_id, params, _signal, _onUpdate, ctx) {
        try {
          if (def.skipRoot) {
            return await def.execute("", params as Record<string, unknown>, ctx);
          }
          const root =
            def.needsRoot === false
              ? findIcmRoot(params.path as string | undefined).root
              : requireIcmRoot(params.path as string | undefined);
          return await def.execute(root, params as Record<string, unknown>, ctx);
        } catch (err) {
          return toolError(err);
        }
      },
    }),
  );
}
