export const ICM_VERSION = "1";

export type PlaybookType = "simple" | "complex";

export interface AreaEntry {
  slug: string;
  title: string;
  role: string;
}

export interface ContentEntry {
  path: string;
  description: string;
}

export interface PlaybookIndexEntry {
  slug: string;
  title: string;
  path: string;
  type: PlaybookType;
  description: string;
  samplePrompts: string[];
}

export interface Charter {
  title: string;
  body: string;
}

export interface ScopeIndex {
  scope: string;
  charter: Charter;
  areas: AreaEntry[];
  contents: ContentEntry[];
  playbooks: PlaybookIndexEntry[];
}

export interface Playbook {
  slug: string;
  scope: string;
  path: string;
  type: PlaybookType;
  title: string;
  description: string;
  samplePrompts: string[];
  body: string;
}

export interface RootInfo {
  root: string;
  valid: boolean;
  version: string;
  cwd: string;
}

export interface ValidationIssue {
  code: string;
  message: string;
  path?: string;
}

export interface ValidationResult {
  ok: boolean;
  issues: ValidationIssue[];
}
