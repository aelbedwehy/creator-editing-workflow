---
name: editing-workflow
description: Edit creator videos in HyperFrames and hand off an editable preview, or add creators, add themes, and save reusable editing instructions under a named creator.
---

# Editing Workflow

Resolve the links below from the checked-in `skills/editing-workflow/SKILL.md`.
Use [START.md](../../START.md) for setup. For actual video work, use the installed HyperFrames
skill and [the preview and media workflow](references/preview-and-media.md). The setup command
with `--paths` reports where the HyperFrames skills were installed.

For «list icons», «list references» or ideas for an edit, use the
[editing library](../../references/README.md). List assets by use and recommend a short set
for the active theme. For an edit, reuse an installed SVG or registry item when it fits.
Keep standalone reference requests scoped to the list or recommendation.

## Choose a creator and theme

1. Use the creator and theme named in this request, then the current project's recorded selection
   in `EDITING.md`. A creator explicitly named for the current edit takes precedence over a prior
   project's selection. If changing creators, resolve the theme within that creator.
2. Read the selected [creator module](../../modules/README.md). Use its declared default theme
   if the user and project leave the theme open. Load only that theme and the assets it references.
3. For an existing edit with no active creator, use the project's current styling. For a new edit
   with no clear creator, identify the creator when their style matters, or use project-specific
   instructions when the request already defines the look. Apply explicit per-edit overrides to
   the current project. Record the resolved creator and theme in its local `EDITING.md`.

## Save reusable instructions

- **Add a creator**: create `modules/<creator-slug>/MODULE.md` from the supplied information.
  Add a theme when the user gives theme instructions. Use the fields in the
  [module guide](../../modules/README.md).
- **Add a theme**: create `modules/<creator-slug>/themes/<theme-slug>.md`. Set it as the default
  when requested, or when it is the creator's first theme. Use the
  [theme template and checks](../../CONTRIBUTING.md).
- **Save instructions**: edit the named creator's `MODULE.md` for creator-wide rules, or the named
  theme file for theme-specific rules. For “save this to their module” with no theme named, use
  `MODULE.md`. Merge into the relevant section, preserve other rules, and report the saved path.
  An ordinary revision is scoped to the current project. A save-only request ends with the module
  update. Apply it to a video too when the user asks for both.
- If the user refers to a creator or theme and the available matches are ambiguous, resolve the
  target before writing. Load the module from disk on later edits so saved changes take effect.
