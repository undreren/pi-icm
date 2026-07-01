import fs from "node:fs";
import path from "node:path";
import { createArea } from "../../src/icm/mutate/create-area.js";
import { deleteArea } from "../../src/icm/mutate/delete-area.js";
import { readAreasYaml } from "../../src/icm/yaml.js";
import { cleanupTempRepo, makeTempRepo } from "../helpers/temp-repo.js";

describe("deleteArea", () => {
  let repo: string;

  beforeEach(() => {
    repo = makeTempRepo("minimal");
    createArea({
      root: repo,
      scope: ".",
      slug: "temp",
      title: "Temp",
      role: "Temporary",
    });
  });

  afterEach(() => {
    cleanupTempRepo(repo);
  });

  it("removes area with confirm", () => {
    deleteArea({ root: repo, scope: ".", slug: "temp", confirm: true });
    expect(fs.existsSync(path.join(repo, "temp"))).toBe(false);
    expect(readAreasYaml(repo, ".").some((a) => a.slug === "temp")).toBe(false);
  });

  it("requires confirm", () => {
    expect(() =>
      deleteArea({ root: repo, scope: ".", slug: "temp", confirm: false }),
    ).toThrow();
  });
});
