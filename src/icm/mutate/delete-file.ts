import fs from "node:fs";
import { IcmError } from "../errors.js";
import { findOwningScope } from "../root.js";
import { resolveRepoPath } from "../paths.js";
import { renderScopeAndAncestors } from "../render/context.js";
import { readContentsYaml, writeContentsYaml } from "../yaml.js";

export interface DeleteFileParams {
  root: string;
  path: string;
  confirm?: boolean;
}

export function deleteFile(params: DeleteFileParams): void {
  const abs = resolveRepoPath(params.root, params.path);
  if (!fs.existsSync(abs)) {
    throw new IcmError("PATH_NOT_FOUND", `File not found: ${params.path}`);
  }

  const scope = findOwningScope(params.root, params.path);
  const contents = readContentsYaml(params.root, scope);
  const registered = contents.some((c) => c.path === params.path);

  if (registered && !params.confirm) {
    throw new IcmError(
      "CONFIRM_REQUIRED",
      "delete_file requires confirm: true for registered content",
    );
  }

  fs.unlinkSync(abs);

  if (registered) {
    writeContentsYaml(
      params.root,
      scope,
      contents.filter((c) => c.path !== params.path),
    );
    renderScopeAndAncestors(params.root, scope);
  }
}
