import { Type } from "typebox";
import { StringEnum } from "@earendil-works/pi-ai";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { createProject } from "../icm/mutate/create-project.js";
import { createArea } from "../icm/mutate/create-area.js";
import { createPlaybook } from "../icm/mutate/create-playbook.js";
import { createFile } from "../icm/mutate/create-file.js";
import { registerIcmTool, toolOk } from "./helpers.js";

export function registerCreateTools(pi: ExtensionAPI): void {
  registerIcmTool(pi, {
    name: "icm_create_project",
    label: "ICM: Create project",
    description:
      "Scaffold ICM in the active project folder (or optional path). Merges template files; skips paths that already exist.",
    parameters: Type.Object({
      name: Type.String({ description: "Project name (root charter H1)" }),
      purpose: Type.String({ description: "Brief purpose for root charter" }),
      targetPath: Type.Optional(
        Type.String({
          description: "Directory to initialize (default: pi session cwd)",
        }),
      ),
    }),
    needsRoot: false,
    skipRoot: true,
    async execute(_root, params, ctx) {
      const root = createProject({
        targetPath: (params.targetPath as string | undefined) ?? ctx.cwd,
        name: params.name as string,
        purpose: params.purpose as string,
      });
      return toolOk(`Initialized ICM project at ${root}`, { root });
    },
  });

  registerIcmTool(pi, {
    name: "icm_create_area",
    label: "ICM: Create area",
    description: "Create a domain area with .icm/ scaffold and parent registration.",
    parameters: Type.Object({
      scope: Type.Optional(Type.String({ description: "Parent scope (default: .)" })),
      slug: Type.String({ description: "Area directory name" }),
      title: Type.String({ description: "Area title" }),
      role: Type.String({ description: "Area role description" }),
      purpose: Type.Optional(Type.String({ description: "Charter body override" })),
    }),
    async execute(root, params) {
      const areaScope = createArea({
        root,
        scope: (params.scope as string | undefined) ?? ".",
        slug: params.slug as string,
        title: params.title as string,
        role: params.role as string,
        purpose: params.purpose as string | undefined,
      });
      return toolOk(`Created area: ${areaScope}`, { scope: areaScope });
    },
  });

  registerIcmTool(pi, {
    name: "icm_create_playbook",
    label: "ICM: Create playbook",
    description: "Create a playbook under .icm/playbooks/ and regenerate CONTEXT.md.",
    parameters: Type.Object({
      scope: Type.Optional(Type.String({ description: "Scope (default: .)" })),
      slug: Type.String({ description: "Playbook filename without .md" }),
      type: StringEnum(["simple", "complex"] as const),
      description: Type.String({ description: "When to use this playbook" }),
      samplePrompts: Type.Array(Type.String(), {
        description: "Example user prompts (max 4)",
      }),
      body: Type.String({ description: "Playbook markdown body" }),
      title: Type.Optional(Type.String({ description: "Display title" })),
    }),
    async execute(root, params) {
      const slug = createPlaybook({
        root,
        scope: (params.scope as string | undefined) ?? ".",
        slug: params.slug as string,
        type: params.type as "simple" | "complex",
        description: params.description as string,
        samplePrompts: params.samplePrompts as string[],
        body: params.body as string,
        title: params.title as string | undefined,
      });
      return toolOk(`Created playbook: ${slug}`, { slug });
    },
  });

  registerIcmTool(pi, {
    name: "icm_create_file",
    label: "ICM: Create file",
    description: "Create a domain file and optionally register in contents.yaml.",
    parameters: Type.Object({
      path: Type.String({ description: "File path relative to root" }),
      body: Type.String({ description: "File content" }),
      description: Type.Optional(Type.String({ description: "Contents table description" })),
      register: Type.Optional(
        Type.Boolean({ description: "Register in contents.yaml (default: true)" }),
      ),
    }),
    async execute(root, params) {
      const path = createFile({
        root,
        path: params.path as string,
        body: params.body as string,
        description: params.description as string | undefined,
        register: params.register as boolean | undefined,
      });
      return toolOk(`Created file: ${path}`, { path });
    },
  });
}
