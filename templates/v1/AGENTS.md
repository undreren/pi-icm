# Agents

How to **traverse** this repository using **pi ICM tools**. Source of truth lives in each scope's **`.icm/`** folder. **`CONTEXT.md`** is generated for humans — **do not read or edit it**.

---

## Session bootstrap

On the first user message in a conversation, before replying:

1. Call **`icm_read_bootstrap`**.
2. Use the returned charter, areas, contents, and playbooks index to orient.

---

## Navigation

- **`icm_read_scope`** — descend into an area; returns charter, areas, contents, playbooks index.
- **`icm_read_playbook`** — open a playbook by scope + name (only after reading that scope's index, or when the user names a path).
- **`icm_read_file`** — read domain files (notes, issues, templates).

Built-in `read` / `write` / `bash` remain available; prefer **`icm_*`** tools so `.icm/` manifests and generated `CONTEXT.md` stay correct.

---

## Playbooks

Playbooks live at **`.icm/playbooks/<name>.md`** with YAML frontmatter:

- **`type`**: `simple` or `complex`
- **`description`**, **`sample_prompts`**: routing metadata

| Type | Behavior |
|------|----------|
| **simple** | Run as-is. Do not chain other playbooks from a simple playbook. |
| **complex** | When a step matches another playbook's use case, call **`icm_read_playbook`** and follow it. |

---

## Structural changes

Use **`icm_create_*`**, **`icm_write_*`**, **`icm_delete_*`** for areas, playbooks, charters, and registered content. Every mutating ICM tool regenerates affected **`CONTEXT.md`** files.

| Ask the user first |
|-------------------|
| Destructive area removal (`icm_delete_area`) |

If in doubt what to do next, notify the user.
