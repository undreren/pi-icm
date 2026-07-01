import { Type } from "typebox";
import { StringEnum } from "@earendil-works/pi-ai";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { writeCharterScope } from "../icm/mutate/write-charter.js";
import { writePlaybook } from "../icm/mutate/write-playbook.js";
import { writeFile } from "../icm/mutate/write-file.js";
import { writeArea } from "../icm/mutate/write-area.js";
import { writeMove } from "../icm/mutate/write-move.js";
import { registerIcmTool, toolOk } from "./helpers.js";

export function registerWriteTools(pi: ExtensionAPI): void {
  registerIcmTool(pi, {
    name: "icm_write_charter",
    label: "ICM: Write charter",
    description: "Update .icm/charter.md for a scope.",
    parameters: Type.Object({
      scope: Type.Optional(Type.String({ description: "Scope (default: .)" })),
      title: Type.Optional(Type.String({ description: "New H1 title" })),
      body: Type.String({ description: "Charter body (brief purpose)" }),
    }),
    async execute(root, params) {
      writeCharterScope({
        root,
        scope: (params.scope as string | undefined) ?? ".",
        title: params.title as string | undefined,
        body: params.body as string,
      });
      return toolOk("Updated charter.", { scope: (params.scope as string | undefined) ?? "." });
    },
  });

  registerIcmTool(pi, {
    name: "icm_write_playbook",
    label: "ICM: Write playbook",
    description: "Update an existing playbook.",
    parameters: Type.Object({
      scope: Type.Optional(Type.String()),
      slug: Type.String(),
      type: Type.Optional(StringEnum(["simple", "complex"] as const)),
      description: Type.Optional(Type.String()),
      samplePrompts: Type.Optional(Type.Array(Type.String())),
      body: Type.Optional(Type.String()),
      mode: Type.Optional(StringEnum(["replace", "append"] as const)),
      title: Type.Optional(Type.String()),
    }),
    async execute(root, params) {
      writePlaybook({
        root,
        scope: (params.scope as string | undefined) ?? ".",
        slug: params.slug as string,
        type: params.type as "simple" | "complex" | undefined,
        description: params.description as string | undefined,
        samplePrompts: params.samplePrompts as string[] | undefined,
        body: params.body as string | undefined,
        mode: params.mode as "replace" | "append" | undefined,
        title: params.title as string | undefined,
      });
      return toolOk(`Updated playbook: ${params.slug}`, { slug: params.slug });
    },
  });

  registerIcmTool(pi, {
    name: "icm_write_file",
    label: "ICM: Write file",
    description: "Update or append an existing domain file.",
    parameters: Type.Object({
      path: Type.String(),
      body: Type.Optional(Type.String()),
      mode: Type.Optional(StringEnum(["replace", "append"] as const)),
      description: Type.Optional(Type.String({ description: "Update contents.yaml description" })),
    }),
    async execute(root, params) {
      writeFile({
        root,
        path: params.path as string,
        body: params.body as string | undefined,
        mode: params.mode as "replace" | "append" | undefined,
        description: params.description as string | undefined,
      });
      return toolOk(`Updated file: ${params.path}`, { path: params.path });
    },
  });

  registerIcmTool(pi, {
    name: "icm_write_area",
    label: "ICM: Write area",
    description: "Rename or update area metadata in areas.yaml.",
    parameters: Type.Object({
      scope: Type.Optional(Type.String()),
      slug: Type.String(),
      newSlug: Type.Optional(Type.String()),
      title: Type.Optional(Type.String()),
      role: Type.Optional(Type.String()),
    }),
    async execute(root, params) {
      const newScope = writeArea({
        root,
        scope: (params.scope as string | undefined) ?? ".",
        slug: params.slug as string,
        newSlug: params.newSlug as string | undefined,
        title: params.title as string | undefined,
        role: params.role as string | undefined,
      });
      return toolOk(`Updated area: ${newScope}`, { scope: newScope });
    },
  });

  registerIcmTool(pi, {
    name: "icm_write_move",
    label: "ICM: Write move",
    description: "Rename or move a path; fix manifests and regenerate CONTEXT.md.",
    parameters: Type.Object({
      from: Type.String(),
      to: Type.String(),
    }),
    async execute(root, params) {
      writeMove({
        root,
        from: params.from as string,
        to: params.to as string,
      });
      return toolOk(`Moved ${params.from} → ${params.to}`, {
        from: params.from,
        to: params.to,
      });
    },
  });
}
