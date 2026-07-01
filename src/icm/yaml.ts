import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { z } from "zod";
import { IcmError } from "./errors.js";
import { icmDirForScope } from "./paths.js";
import type { AreaEntry, ContentEntry } from "./types.js";

const areaSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  role: z.string().min(1),
});

const areasFileSchema = z.object({
  areas: z.array(areaSchema).default([]),
});

const contentSchema = z.object({
  path: z.string().min(1),
  description: z.string().min(1),
});

const contentsFileSchema = z.object({
  contents: z.array(contentSchema).default([]),
});

export function readAreasYaml(root: string, scope: string): AreaEntry[] {
  const filePath = path.join(icmDirForScope(root, scope), "areas.yaml");
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = YAML.parse(raw);
  const result = areasFileSchema.safeParse(parsed ?? { areas: [] });
  if (!result.success) {
    throw new IcmError("PARSE_ERROR", `Invalid areas.yaml at scope ${scope}: ${result.error.message}`);
  }
  return result.data.areas;
}

export function writeAreasYaml(root: string, scope: string, areas: AreaEntry[]): void {
  const dir = icmDirForScope(root, scope);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, "areas.yaml");
  fs.writeFileSync(filePath, YAML.stringify({ areas }), "utf8");
}

export function readContentsYaml(root: string, scope: string): ContentEntry[] {
  const filePath = path.join(icmDirForScope(root, scope), "contents.yaml");
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = YAML.parse(raw);
  const result = contentsFileSchema.safeParse(parsed ?? { contents: [] });
  if (!result.success) {
    throw new IcmError("PARSE_ERROR", `Invalid contents.yaml at scope ${scope}: ${result.error.message}`);
  }
  return result.data.contents;
}

export function writeContentsYaml(root: string, scope: string, contents: ContentEntry[]): void {
  const dir = icmDirForScope(root, scope);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, "contents.yaml");
  fs.writeFileSync(filePath, YAML.stringify({ contents }), "utf8");
}
