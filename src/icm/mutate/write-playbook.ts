import { loadPlaybook, savePlaybook } from "../playbook.js";
import { IcmError } from "../errors.js";
import { normalizeScope } from "../paths.js";
import { renderScopeAndAncestors } from "../render/context.js";
import { scopeHasIcm } from "../root.js";
import type { PlaybookType } from "../types.js";

export interface WritePlaybookParams {
  root: string;
  scope: string;
  slug: string;
  type?: PlaybookType;
  description?: string;
  samplePrompts?: string[];
  body?: string;
  mode?: "replace" | "append";
  title?: string;
}

export function writePlaybook(params: WritePlaybookParams): void {
  const scope = normalizeScope(params.scope);
  if (!scopeHasIcm(params.root, scope)) {
    throw new IcmError("INVALID_SCOPE", `Scope has no .icm/: ${scope}`);
  }

  const slug = params.slug.replace(/\.md$/, "");
  const existing = loadPlaybook(params.root, scope, slug);

  let body = existing.body;
  if (params.body !== undefined) {
    body = params.mode === "append" ? existing.body + params.body : params.body;
  }

  savePlaybook(params.root, scope, slug, {
    type: params.type ?? existing.type,
    title: params.title ?? existing.title,
    description: params.description ?? existing.description,
    samplePrompts: params.samplePrompts ?? existing.samplePrompts,
    body,
  });

  renderScopeAndAncestors(params.root, scope);
}
