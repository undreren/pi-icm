import path from "node:path";
import { createPlaybook } from "../../src/icm/mutate/create-playbook.js";
import { deletePlaybook } from "../../src/icm/mutate/delete-playbook.js";
import { loadPlaybook } from "../../src/icm/playbook.js";
import { cleanupTempRepo, makeTempRepo } from "../helpers/temp-repo.js";

describe("playbook lifecycle", () => {
  let repo: string;

  beforeEach(() => {
    repo = makeTempRepo("minimal");
  });

  afterEach(() => {
    cleanupTempRepo(repo);
  });

  it("creates and deletes playbook", () => {
    createPlaybook({
      root: repo,
      scope: ".",
      slug: "test_pb",
      type: "simple",
      description: "For testing",
      samplePrompts: ["run test"],
      body: "# Test\n\nSteps.",
    });
    const pb = loadPlaybook(repo, ".", "test_pb");
    expect(pb.description).toBe("For testing");
    deletePlaybook({ root: repo, scope: ".", slug: "test_pb" });
    expect(() => loadPlaybook(repo, ".", "test_pb")).toThrow();
  });
});
