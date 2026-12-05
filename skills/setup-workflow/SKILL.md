---
name: setup-workflow
description: Set up Creator Editing Workflow on the current Mac or Windows PC. Use when the user gives its setup link, asks to install the workflow, or says ابدأ تحميل الموديولز.
---

# Set up Creator Editing Workflow

Use the current machine's terminal. If tools are running on a different machine from the one
that will run HyperFrames, report that scope before installing.

1. Find the existing `creator-editing-workflow` workspace. Reuse an existing checkout and its
   local styles. Otherwise, clone `https://github.com/aelbedwehy/creator-editing-workflow.git`
   into the current workspace. If Git is unavailable, download and extract
   `https://github.com/aelbedwehy/creator-editing-workflow/archive/refs/heads/main.zip`.
   Use the extracted folder as the workspace. Keep projects and saved styles in the workspace
   so plugin updates leave them intact.
2. Read `START.md` and `AGENTS.md` from the workspace. Run its platform installer and wait for
   completion. The plugin installation alone does not install HyperFrames or its dependencies.
3. Report the workspace path and confirm setup after successful exit and the final `READY`
   line. If the installer is incomplete, report the failed step. Tool permissions come from
   the current Claude Code session.
