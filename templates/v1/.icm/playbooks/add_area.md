---
type: simple
title: Add area
description: Create a new domain area with .icm/ scaffold and parent registration.
sample_prompts:
  - add a new area for …
  - create area inbox
  - scaffold notes area
---

# Playbook: Add area

1. Gather **slug** (snake_case directory name), **title**, and **role** from the user.
2. Call `icm_create_area` on the appropriate parent scope.
3. Call `icm_read_scope` on the new area to confirm registration.
4. Report the new area path and scope.
