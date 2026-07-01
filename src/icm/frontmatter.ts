import YAML from "yaml";

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

export interface ParsedMarkdown {
  frontmatter: Record<string, unknown>;
  body: string;
}

export function parseMarkdown(content: string): ParsedMarkdown {
  const match = content.match(FRONTMATTER_RE);
  if (!match) {
    return { frontmatter: {}, body: content };
  }
  const parsed = YAML.parse(match[1]);
  return {
    frontmatter: typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : {},
    body: match[2],
  };
}

export function renderMarkdown(frontmatter: Record<string, unknown>, body: string): string {
  const keys = Object.keys(frontmatter);
  if (keys.length === 0) {
    return body.startsWith("\n") ? body : body ? `${body}` : "";
  }
  const yaml = YAML.stringify(frontmatter).trimEnd();
  const bodyText = body.startsWith("\n") ? body : body ? `\n${body}` : "\n";
  return `---\n${yaml}\n---${bodyText}`;
}

export function mergeFrontmatter(
  existing: Record<string, unknown>,
  patch: Record<string, unknown>,
): Record<string, unknown> {
  return { ...existing, ...patch };
}

export function getStringField(fm: Record<string, unknown>, key: string): string | undefined {
  const v = fm[key];
  return typeof v === "string" ? v : undefined;
}

export function getStringArrayField(fm: Record<string, unknown>, key: string): string[] {
  const v = fm[key];
  if (!Array.isArray(v)) return [];
  return v.filter((item): item is string => typeof item === "string");
}
