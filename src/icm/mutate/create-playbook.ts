import { savePlaybook } from "../playbook.js";
import { IcmError } from "../errors.js";
import { normalizeScope } from "../paths.js";
import { renderScopeAndAncestors } from "../render/context.js";
import { scopeHasIcm } from "../root.js";
import type { PlaybookType } from "../types.js";
import { listPlaybookSlugs } from "../playbook.js";

export interface CreatePlaybookParams {
  root: string;
  scope: string;
  slug: string;
  type: PlaybookType;
  description: string;
  samplePrompts: string[];
  body: string;
  title?: string;
}

export function createPlaybook(params: CreatePlaybookParams): string {
  const scope = normalizeScope(params.scope);
  if (!scopeHasIcm(params.root, scope)) {
    throw new IcmError("INVALID_SCOPE", `Scope has no .icm/: ${scope}`);
  }

  const slug = params.slug.replace(/\.md$/, "");
  if (listPlaybookSlugs(params.root, scope).includes(slug)) {
    throw new IcmError("ALREADY_EXISTS", `Playbook already exists: ${slug}`);
  }

  savePlaybook(params.root, scope, slug, {
    type: params.type,
    title: params.title,
    description: params.description,
    samplePrompts: params.samplePrompts,
    body: params.body,
  });

  renderScopeAndAncestors(params.root, scope);
  return slug;
}
