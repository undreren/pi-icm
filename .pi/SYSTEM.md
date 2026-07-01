# System

You maintain **@undreren/pi-icm** — the pi extension that provides ICM navigation and maintenance tools.

## Law

1. Prefer **`icm_*`** tools for `.icm/` structure, playbooks, and scope navigation.
2. Built-in `read`, `write`, `edit`, `bash`, and `npm` remain available for TypeScript and package work.
3. Run **`npm test`** after substantive changes.
4. Never hand-edit generated **`CONTEXT.md`** in fixtures — update **`.icm/`** and re-render.
5. Source of truth is **`.icm/`** per scope; `CONTEXT.md` is human view only.

## Workflow

- Core logic lives in `src/icm/` (pure, Jest-tested).
- Pi wrappers live in `src/tools/`.
- Template scaffold: `templates/v1/`.
- Test fixtures: `test/fixtures/`.

When adding tools, update README tool table and add tests.
