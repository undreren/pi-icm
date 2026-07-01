import path from "node:path";
import { buildFolderStructure } from "../../src/icm/render/structure.js";

describe("folder structure", () => {
  it("lists area children without expanding", () => {
    const fixture = path.resolve("test/fixtures/with-area");
    const tree = buildFolderStructure(fixture, ".");
    expect(tree).toContain("notes/");
    expect(tree).not.toContain("pending");
  });
});
