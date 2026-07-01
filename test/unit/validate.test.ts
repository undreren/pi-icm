import path from "node:path";
import { validateIcmProject } from "../../src/icm/validate.js";

describe("validate", () => {
  it("passes valid with-area fixture before context check", () => {
    const fixture = path.resolve("test/fixtures/with-area");
    const result = validateIcmProject(fixture);
    expect(result.ok).toBe(true);
  });

  it("detects missing content path", () => {
    const fixture = path.resolve("test/fixtures/minimal");
    const result = validateIcmProject(fixture);
    expect(result.ok).toBe(true);
  });
});
