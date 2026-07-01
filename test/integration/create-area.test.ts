import { createArea } from "../../src/icm/mutate/create-area.js";
import { readAreasYaml } from "../../src/icm/yaml.js";
import { cleanupTempRepo, makeTempRepo } from "../helpers/temp-repo.js";
import { expectContextContains } from "../helpers/assert-context.js";

describe("createArea", () => {
  let repo: string;

  beforeEach(() => {
    repo = makeTempRepo("minimal");
  });

  afterEach(() => {
    cleanupTempRepo(repo);
  });

  it("creates area and updates parent CONTEXT.md", () => {
    const scope = createArea({
      root: repo,
      scope: ".",
      slug: "inbox",
      title: "Inbox",
      role: "Capture inbox items",
    });
    expect(scope).toBe("inbox");
    const areas = readAreasYaml(repo, ".");
    expect(areas.some((a) => a.slug === "inbox")).toBe(true);
    expectContextContains(repo, ".", "Inbox");
  });
});
