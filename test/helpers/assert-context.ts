import fs from "node:fs";
import path from "node:path";

export function readContextMd(repoRoot: string, scope = "."): string {
  const contextPath =
    scope === "."
      ? path.join(repoRoot, "CONTEXT.md")
      : path.join(repoRoot, scope, "CONTEXT.md");
  return fs.readFileSync(contextPath, "utf8");
}

export function expectContextContains(repoRoot: string, scope: string, text: string): void {
  const content = readContextMd(repoRoot, scope);
  if (!content.includes(text)) {
    throw new Error(`Expected CONTEXT.md at ${scope} to contain: ${text}`);
  }
}
