import path from "node:path";
import { readAreasYaml, readContentsYaml } from "../../src/icm/yaml.js";

const fixture = path.resolve("test/fixtures/minimal");

describe("yaml manifests", () => {
  it("reads areas.yaml", () => {
    const areas = readAreasYaml(fixture, ".");
    expect(areas).toEqual([]);
  });

  it("reads contents.yaml", () => {
    const contents = readContentsYaml(fixture, ".");
    expect(contents.length).toBeGreaterThan(0);
    expect(contents.some((c) => c.path === "AGENTS.md")).toBe(true);
  });
});
