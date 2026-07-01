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

function copyRecursive(src: string, dest: string): void {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export interface CreateProjectParams {
  targetPath: string;
  name: string;
  purpose: string;
}

export function createProject(params: CreateProjectParams): string {
  const target = path.resolve(params.targetPath);
  if (fs.existsSync(target) && fs.readdirSync(target).length > 0) {
    throw new IcmError("ALREADY_EXISTS", `Target directory is not empty: ${target}`);
  }

  const template = templateDir();
  if (!fs.existsSync(template)) {
    throw new IcmError("PATH_NOT_FOUND", `Template not found at ${template}`);
  }

  fs.mkdirSync(target, { recursive: true });
  copyRecursive(template, target);

  writeCharter(target, ".", { title: params.name, body: params.purpose });
  renderAllContexts(target);

  return target;
}
