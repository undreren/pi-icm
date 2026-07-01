import fs from "node:fs";
import path from "node:path";
import { createFile } from "../../src/icm/mutate/create-file.js";
import { writeMove } from "../../src/icm/mutate/write-move.js";
import { readContentsYaml } from "../../src/icm/yaml.js";
import { cleanupTempRepo, makeTempRepo } from "../helpers/temp-repo.js";

describe("writeMove", () => {
  let repo: string;

  beforeEach(() => {
    repo = makeTempRepo("minimal");
    createFile({
      root: repo,
      path: "old/name.md",
      body: "content",
      description: "movable",
    });
  });

  afterEach(() => {
    cleanupTempRepo(repo);
  });

  it("moves file and updates contents.yaml", () => {
    writeMove({ root: repo, from: "old/name.md", to: "new/name.md" });
    expect(fs.existsSync(path.join(repo, "new/name.md"))).toBe(true);
    const contents = readContentsYaml(repo, ".");
    expect(contents.some((c) => c.path === "new/name.md")).toBe(true);
    expect(contents.some((c) => c.path === "old/name.md")).toBe(false);
  });
});
