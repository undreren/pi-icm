import { createFile } from "../../src/icm/mutate/create-file.js";
import { readContentsYaml } from "../../src/icm/yaml.js";
import { cleanupTempRepo, makeTempRepo } from "../helpers/temp-repo.js";

describe("file registration", () => {
  let repo: string;

  beforeEach(() => {
    repo = makeTempRepo("minimal");
  });

  afterEach(() => {
    cleanupTempRepo(repo);
  });

  it("registers file in contents.yaml", () => {
    createFile({
      root: repo,
      path: "docs/guide.md",
      body: "# Guide\n",
      description: "Project guide",
    });
    const contents = readContentsYaml(repo, ".");
    expect(contents.some((c) => c.path === "docs/guide.md")).toBe(true);
  });

  it("skips registration when register is false", () => {
    const before = readContentsYaml(repo, ".").length;
    createFile({
      root: repo,
      path: "scratch.txt",
      body: "temp",
      register: false,
    });
    const after = readContentsYaml(repo, ".").length;
    expect(after).toBe(before);
  });
});
