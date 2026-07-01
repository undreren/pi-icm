import path from "node:path";
import { readBootstrap, readScopeIndex } from "../../src/icm/scope.js";

describe("scope reads", () => {
  const fixture = path.resolve("test/fixtures/with-area");

  it("reads bootstrap", () => {
    const { agentsMd, scope } = readBootstrap(fixture);
    expect(agentsMd).toContain("icm_read_bootstrap");
    expect(scope.playbooks.length).toBeGreaterThan(0);
  });

  it("reads notes scope index", () => {
    const scope = readScopeIndex(fixture, "notes");
    expect(scope.charter.title).toBe("Notes");
    expect(scope.playbooks).toHaveLength(2);
  });
});
