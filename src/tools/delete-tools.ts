import { Type } from "typebox";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { deleteArea } from "../icm/mutate/delete-area.js";
import { deletePlaybook } from "../icm/mutate/delete-playbook.js";
import { deleteFile } from "../icm/mutate/delete-file.js";
import { registerIcmTool, toolOk } from "./helpers.js";

export function registerDeleteTools(pi: ExtensionAPI): void {
  registerIcmTool(pi, {
    name: "icm_delete_area",
    label: "ICM: Delete area",
    description: "Remove an area tree and unregister from parent areas.yaml.",
    parameters: Type.Object({
      scope: Type.Optional(Type.String()),
      slug: Type.String(),
      confirm: Type.Boolean({ description: "Must be true" }),
    }),
    async execute(root, params) {
      deleteArea({
        root,
        scope: (params.scope as string | undefined) ?? ".",
        slug: params.slug as string,
        confirm: params.confirm === true,
      });
      return toolOk(`Deleted area: ${params.slug}`, { slug: params.slug });
    },
  });

  registerIcmTool(pi, {
    name: "icm_delete_playbook",
    label: "ICM: Delete playbook",
    description: "Remove a playbook from .icm/playbooks/.",
    parameters: Type.Object({
      scope: Type.Optional(Type.String()),
      slug: Type.String(),
    }),
    async execute(root, params) {
      deletePlaybook({
        root,
        scope: (params.scope as string | undefined) ?? ".",
        slug: params.slug as string,
      });
      return toolOk(`Deleted playbook: ${params.slug}`, { slug: params.slug });
    },
  });

  registerIcmTool(pi, {
    name: "icm_delete_file",
    label: "ICM: Delete file",
    description: "Remove a domain file; confirm required if registered in contents.yaml.",
    parameters: Type.Object({
      path: Type.String(),
      confirm: Type.Optional(Type.Boolean()),
    }),
    async execute(root, params) {
      deleteFile({
        root,
        path: params.path as string,
        confirm: params.confirm === true,
      });
      return toolOk(`Deleted file: ${params.path}`, { path: params.path });
    },
  });
}
