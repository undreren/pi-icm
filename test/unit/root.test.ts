import path from "node:path";
import { findIcmRoot } from "../../src/icm/root.js";

describe("findIcmRoot", () => {
  it("finds root from fixture subdirectory", () => {
    const fixture = path.resolve("test/fixtures/minimal");
    const info = findIcmRoot(path.join(fixture, ".icm"));
    expect(info.valid).toBe(true);
    expect(info.root).toBe(fixture);
  });
});
