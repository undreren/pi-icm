import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createProject } from "../../src/icm/mutate/create-project.js";
import { validateIcmProject } from "../../src/icm/validate.js";

describe("createProject", () => {
  it("scaffolds a valid ICM repo", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pi-icm-create-"));
    const root = createProject({
      targetPath: tmp,
      name: "Test Project",
      purpose: "A test ICM repository.",
    });
    expect(fs.existsSync(path.join(root, "AGENTS.md"))).toBe(true);
    expect(fs.existsSync(path.join(root, ".icm", "charter.md"))).toBe(true);
    const result = validateIcmProject(root);
    expect(result.ok).toBe(true);
    fs.rmSync(tmp, { recursive: true, force: true });
  });
});
