import { createArea } from "../../src/icm/mutate/create-area.js";
import { createFile, readFile } from "../../src/icm/mutate/create-file.js";
import { deleteFile } from "../../src/icm/mutate/delete-file.js";
import { writeArea } from "../../src/icm/mutate/write-area.js";
import { writeCharterScope } from "../../src/icm/mutate/write-charter.js";
import { writeFile } from "../../src/icm/mutate/write-file.js";
import { writePlaybook } from "../../src/icm/mutate/write-playbook.js";
import { readCharter } from "../../src/icm/charter.js";
import { loadPlaybook } from "../../src/icm/playbook.js";
import { cleanupTempRepo, makeTempRepo } from "../helpers/temp-repo.js";

describe("write mutations", () => {
  let repo: string;

  beforeEach(() => {
    repo = makeTempRepo("minimal");
  });

  afterEach(() => {
    cleanupTempRepo(repo);
  });

  it("writes charter", () => {
    writeCharterScope({ root: repo, scope: ".", body: "Updated purpose." });
    expect(readCharter(repo, ".").body).toBe("Updated purpose.");
  });

  it("writes playbook append mode", () => {
    writePlaybook({
      root: repo,
      scope: ".",
      slug: "add_area",
      body: "\n\nExtra step.",
      mode: "append",
    });
    const pb = loadPlaybook(repo, ".", "add_area");
    expect(pb.body).toContain("Extra step.");
  });

  it("writes and deletes registered file", () => {
    createFile({
      root: repo,
      path: "tmp.md",
      body: "x",
      description: "temp",
    });
    writeFile({ root: repo, path: "tmp.md", body: "y", description: "updated" });
    expect(readFile(repo, "tmp.md").body.trim()).toBe("y");
    deleteFile({ root: repo, path: "tmp.md", confirm: true });
    expect(readFile(repo, "tmp.md").exists).toBe(false);
  });

  it("renames area slug", () => {
    createArea({
      root: repo,
      scope: ".",
      slug: "old",
      title: "Old",
      role: "Old area",
    });
    const scope = writeArea({
      root: repo,
      scope: ".",
      slug: "old",
      newSlug: "new",
      title: "New",
    });
    expect(scope).toBe("new");
  });
});
