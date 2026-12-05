# Creator Editing Workflow

Edit videos for different creators in [HyperFrames](https://hyperframes.heygen.com).
A creator module holds their editing preferences and can have several themes for typography,
captions, layers, pacing and motion.

## Start with one link

Send this repository link to Claude Code:

```text
https://github.com/aelbedwehy/creator-editing-workflow
```

Then say:

> Install and use the `creator-editing-workflow` plugin from this repository. Read its `START.md`,
> run the automatic setup for this computer, load all creator modules and editing references, and
> continue until the final `READY — Editing Workflow is ready to use.` line. Do not ask me to
> install tools or choose setup options. If this is Claude Chat without a local terminal, tell me
> that Claude Code or Cowork on this computer is required and give me the exact next action.

Claude Code can install the plugin with the repository marketplace. If the folder is already open,
the same prompt starts setup directly. The plugin reads [AGENTS.md](AGENTS.md) and [START.md](START.md).
The [workflow ZIP](https://github.com/aelbedwehy/creator-editing-workflow/archive/refs/heads/main.zip)
is available when a local copy is needed.

## Edit and save styles

- **«عدّل الكابشن في الثواني …»** updates the editable HyperFrames project and returns a preview.
- **«صدّر MP4»** requests an export.
- **«ضيف content creator اسمه …»** creates a creator module.
- **«ضيف theme لـ … فيها …»** adds a reusable theme.
- **«احفظ التعليمات دي في module بتاع …»** saves preferences for future edits.

Original footage lives in `~/Downloads/`. Choose a [creator module](modules/README.md), browse
[icons and motion references](references/README.md), or follow the guide to
[add a creator or theme](CONTRIBUTING.md).
