import { parseMarkdown, renderMarkdown } from "../../src/icm/frontmatter.js";

describe("frontmatter", () => {
  it("round-trips yaml frontmatter", () => {
    const fm = { type: "simple", description: "test", sample_prompts: ["a", "b"] };
    const body = "# Hello\n\nWorld";
    const rendered = renderMarkdown(fm, body);
    const parsed = parseMarkdown(rendered);
    expect(parsed.frontmatter.type).toBe("simple");
    expect(parsed.body.trim()).toBe("# Hello\n\nWorld");
  });

  it("parses body without frontmatter", () => {
    const parsed = parseMarkdown("plain text");
    expect(parsed.frontmatter).toEqual({});
    expect(parsed.body).toBe("plain text");
  });
});
