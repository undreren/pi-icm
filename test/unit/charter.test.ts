import path from "node:path";
import { parseCharter, readCharter } from "../../src/icm/charter.js";

describe("charter", () => {
  it("parses H1 and body", () => {
    const charter = parseCharter("# Notes\n\nAd-hoc notes.");
    expect(charter.title).toBe("Notes");
    expect(charter.body).toBe("Ad-hoc notes.");
  });

  it("reads charter from fixture", () => {
    const fixture = path.resolve("test/fixtures/with-area");
    const charter = readCharter(fixture, "notes");
    expect(charter.title).toBe("Notes");
  });
});
