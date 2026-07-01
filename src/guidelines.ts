export const ICM_SYSTEM_APPENDIX = `ICM project detected. Navigate with icm_read_bootstrap → icm_read_scope → icm_read_playbook. Do not read or edit CONTEXT.md (human-generated view). Use icm_create_* / icm_write_* / icm_delete_* for structural changes. Prefer icm_read_file over raw read for domain files.`;

export const ICM_PROMPT_GUIDELINES = [
  "Use icm_read_bootstrap on the first repo task in a session.",
  "Prefer icm_read_file over raw read in ICM repositories.",
  "Never edit CONTEXT.md directly — it is regenerated from .icm/ files.",
];
