import fs from "node:fs";
import path from "node:path";
import { IcmError } from "./errors.js";
import {
  getStringArrayField,
  getStringField,
  parseMarkdown,
  renderMarkdown,
} from "./frontmatter.js";
import {
  icmDirForScope,
  playbookRelPath,
  scopeRelativePath,
  slugFromFilename,
  titleFromSlug,
} from "./paths.js";
import type { Playbook, PlaybookIndexEntry, PlaybookType } from "./types.js";

function playbooksDir(root: string, scope: string): string {
  return path.join(icmDirForScope(root, scope), "playbooks");
}

export function listPlaybookSlugs(root: string, scope: string): string[] {
  const dir = playbooksDir(root, scope);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map(slugFromFilename)
    .sort();
}

export function loadPlaybookIndex(root: string, scope: string, slug: string): PlaybookIndexEntry {
  const pb = loadPlaybook(root, scope, slug);
  return {
    slug: pb.slug,
    title: pb.title,
    path: scope === "." ? playbookRelPath(slug) : `${scope}/${playbookRelPath(slug)}`,
    type: pb.type,
    description: pb.description,
    samplePrompts: pb.samplePrompts,
  };
}

export function loadPlaybook(root: string, scope: string, slug: string): Playbook {
  const filePath = path.join(playbooksDir(root, scope), `${slug}.md`);
  if (!fs.existsSync(filePath)) {
    throw new IcmError("PATH_NOT_FOUND", `Playbook not found: ${slug} in scope ${scope}`);
  }
  const { frontmatter, body } = parseMarkdown(fs.readFileSync(filePath, "utf8"));
  const type = getStringField(frontmatter, "type");
  if (type !== "simple" && type !== "complex") {
    throw new IcmError("PARSE_ERROR", `Playbook ${slug} missing valid type frontmatter`);
  }
  const description = getStringField(frontmatter, "description");
  if (!description) {
    throw new IcmError("PARSE_ERROR", `Playbook ${slug} missing description frontmatter`);
  }
  const title = getStringField(frontmatter, "title") ?? titleFromSlug(slug);
  const samplePrompts = getStringArrayField(frontmatter, "sample_prompts").slice(0, 4);
  const relPath = scopeRelativePath(root, filePath);

  return {
    slug,
    scope,
    path: relPath,
    type: type as PlaybookType,
    title,
    description,
    samplePrompts,
    body,
  };
}

export function loadPlaybookByPath(root: string, relPath: string): Playbook {
  const abs = path.resolve(root, relPath);
  const slug = slugFromFilename(path.basename(abs));
  const scopePath = path.dirname(path.dirname(path.dirname(path.relative(root, abs))));
  const scope =
    scopePath === "" || scopePath === "."
      ? "."
      : scopePath.split(path.sep).join("/");
  return loadPlaybook(root, scope, slug);
}

export function savePlaybook(
  root: string,
  scope: string,
  slug: string,
  data: {
    type: PlaybookType;
    title?: string;
    description: string;
    samplePrompts: string[];
    body: string;
  },
): void {
  const dir = playbooksDir(root, scope);
  fs.mkdirSync(dir, { recursive: true });
  const frontmatter: Record<string, unknown> = {
    type: data.type,
    description: data.description,
    sample_prompts: data.samplePrompts.slice(0, 4),
  };
  if (data.title) {
    frontmatter.title = data.title;
  }
  const content = renderMarkdown(frontmatter, data.body);
  fs.writeFileSync(path.join(dir, `${slug}.md`), content, "utf8");
}

export function deletePlaybookFile(root: string, scope: string, slug: string): void {
  const filePath = path.join(playbooksDir(root, scope), `${slug}.md`);
  if (!fs.existsSync(filePath)) {
    throw new IcmError("PATH_NOT_FOUND", `Playbook not found: ${slug}`);
  }
  fs.unlinkSync(filePath);
}

export function loadPlaybookIndexes(root: string, scope: string): PlaybookIndexEntry[] {
  return listPlaybookSlugs(root, scope).map((slug) => {
    try {
      return loadPlaybookIndex(root, scope, slug);
    } catch {
      const rel = playbookRelPath(slug);
      return {
        slug,
        title: titleFromSlug(slug),
        path: scope === "." ? rel : `${scope}/${rel}`,
        type: "simple" as PlaybookType,
        description: "(parse error)",
        samplePrompts: [],
      };
    }
  });
}
