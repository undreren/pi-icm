# pi-icm

ICM navigation and maintenance tools for the [pi](https://pi.dev) coding agent.

Source of truth lives in each scope's **`.icm/`** folder. **`CONTEXT.md`** is generated for humans — agents navigate via **`icm_*`** tools.

## Install

```bash
pi install git:https://github.com/undreren/pi-icm
```

Local development:

```bash
pi -e /path/to/pi-icm
```

## Architecture

| Layer | Role |
|-------|------|
| `.icm/charter.md` | Scope title + purpose |
| `.icm/areas.yaml` | Child area registry |
| `.icm/contents.yaml` | Registered non-area files |
| `.icm/playbooks/*.md` | Procedures with frontmatter metadata |
| `CONTEXT.md` | **Generated** human view (do not read in agent workflows) |
| `AGENTS.md` | Traversal law (loaded via `icm_read_bootstrap`) |

Every mutating `icm_*` tool regenerates affected `CONTEXT.md` files automatically.

## Tools (18)

### Read

| Tool | Purpose |
|------|---------|
| `icm_read_root` | Resolve ICM root and validity |
| `icm_read_bootstrap` | `AGENTS.md` + root scope index |
| `icm_read_scope` | Scope charter, areas, contents, playbooks index |
| `icm_read_file` | Read file with YAML frontmatter parsing |
| `icm_read_playbook` | Load playbook body + metadata |
| `icm_read_validate` | Lint `.icm/` consistency; optional `CONTEXT.md` diff |

### Create

| Tool | Purpose |
|------|---------|
| `icm_create_project` | Scaffold from `templates/v1/` |
| `icm_create_area` | New area + `.icm/` scaffold |
| `icm_create_playbook` | New `.icm/playbooks/<slug>.md` |
| `icm_create_file` | Create domain file; register in `contents.yaml` |

### Write

| Tool | Purpose |
|------|---------|
| `icm_write_charter` | Update `.icm/charter.md` |
| `icm_write_playbook` | Update existing playbook |
| `icm_write_file` | Update/append domain file |
| `icm_write_area` | Rename or update area metadata |
| `icm_write_move` | Move path; fix manifests |

### Delete

| Tool | Purpose |
|------|---------|
| `icm_delete_area` | Remove area (`confirm: true`) |
| `icm_delete_playbook` | Remove playbook |
| `icm_delete_file` | Remove file; `confirm` if registered |

Built-in pi tools (`read`, `write`, `bash`, …) stay enabled. Guidelines prefer `icm_*` for ICM-shaped work.

## Slash commands

| Command | Action |
|---------|--------|
| `/icm-root` | Show detected root |
| `/icm-bootstrap` | Print bootstrap summary |
| `/icm-validate` | Run validation |
| `/icm-render-check` | Verify `CONTEXT.md` matches generated output |

## New project

Ask pi (with this extension loaded):

> Create a new ICM project here named "My Bot" for tracking home-lab notes.

The agent should call `icm_create_project` (defaults to the active pi session folder).

## Development

```bash
npm ci
npm run typecheck
npm test
npm run validate:fixtures
npm run render:check
```

### Maintainer agent

This repo includes [`.pi/settings.json`](.pi/settings.json) configured for `gemma4:26b-mlx` via ollama:

```bash
cd pi-icm/.pi && pi
```

## License

MIT
