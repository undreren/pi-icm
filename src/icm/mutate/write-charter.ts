import { readCharter, writeCharter } from "../charter.js";
import { normalizeScope } from "../paths.js";
import { renderScopeAndAncestors } from "../render/context.js";
import { scopeHasIcm } from "../root.js";
import { IcmError } from "../errors.js";

export interface WriteCharterParams {
  root: string;
  scope: string;
  title?: string;
  body: string;
}

export function writeCharterScope(params: WriteCharterParams): void {
  const scope = normalizeScope(params.scope);
  if (!scopeHasIcm(params.root, scope)) {
    throw new IcmError("INVALID_SCOPE", `Scope has no .icm/: ${scope}`);
  }

  const existing = readCharter(params.root, scope);
  writeCharter(params.root, scope, {
    title: params.title ?? existing.title,
    body: params.body,
  });

  renderScopeAndAncestors(params.root, scope);
}
