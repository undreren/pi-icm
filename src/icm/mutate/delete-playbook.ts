import { deletePlaybookFile } from "../playbook.js";
import { IcmError } from "../errors.js";
import { normalizeScope } from "../paths.js";
import { renderScopeAndAncestors } from "../render/context.js";
import { scopeHasIcm } from "../root.js";

export interface DeletePlaybookParams {
  root: string;
  scope: string;
  slug: string;
}

export function deletePlaybook(params: DeletePlaybookParams): void {
  const scope = normalizeScope(params.scope);
  if (!scopeHasIcm(params.root, scope)) {
    throw new IcmError("INVALID_SCOPE", `Scope has no .icm/: ${scope}`);
  }

  const slug = params.slug.replace(/\.md$/, "");
  deletePlaybookFile(params.root, scope, slug);
  renderScopeAndAncestors(params.root, scope);
}
