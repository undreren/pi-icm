import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeCharter } from "../charter.js";
import { IcmError } from "../errors.js";
import { renderAllContexts } from "../render/context.js";

function packageRoot(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, "../../..");
}

function templateDir(): string {
  return path.join(packageRoot(), "templates", "v1");
}

/** Copy template tree into target, skipping paths that already exist. */
function copyRecursiveSkipExisting(src: string, dest: string): void {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyRecursiveSkipExisting(srcPath, destPath);
    } else if (!fs.existsSync(destPath)) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export interface CreateProjectParams {
  /** Defaults to process.cwd() when omitted. */
  targetPath?: string;
  name: string;
  purpose: string;
}

export function createProject(params: CreateProjectParams): string {
  const target = path.resolve(params.targetPath ?? process.cwd());

  const template = templateDir();
  if (!fs.existsSync(template)) {
    throw new IcmError("PATH_NOT_FOUND", `Template not found at ${template}`);
  }

  fs.mkdirSync(target, { recursive: true });
  copyRecursiveSkipExisting(template, target);

  writeCharter(target, ".", { title: params.name, body: params.purpose });
  renderAllContexts(target);

  return target;
}
