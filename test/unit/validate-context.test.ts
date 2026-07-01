import path from "node:path";
import { validateIcmProject } from "../../src/icm/validate.js";
import { renderAllContexts } from "../../src/icm/render/context.js";

describe("validate with context check", () => {
  it("passes after render", () => {
    const fixture = path.resolve("test/fixtures/with-area");
    renderAllContexts(fixture);
    const result = validateIcmProject(fixture, { checkContext: true });
    expect(result.ok).toBe(true);
  });
});
