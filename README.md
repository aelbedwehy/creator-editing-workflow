# Creator Editing Workflow

Edit videos for different creators in [HyperFrames](https://hyperframes.heygen.com).
A creator module holds their editing preferences and can have several themes for typography,
captions, layers, pacing and motion.

## Set up from one link

Paste the [setup link](https://raw.githubusercontent.com/aelbedwehy/creator-editing-workflow/main/START.md)
into **Claude Code running on the computer that will edit the videos**. The guide tells the agent
how to download the workflow and run setup. Claude Code may show its normal terminal permission
prompt. A browser chat can read the guide and needs a local agent to install software on your PC.

For recurring use, you can install the Claude Code plugin once:

```text
/plugin install creator-editing-workflow --marketplace aelbedwehy/creator-editing-workflow
```

Then run `/creator-editing-workflow:setup-workflow`. If you already have the workflow folder open
in Claude Code or Codex, say **«ابدأ تحميل الموديولز»**. You can also download the
[workflow ZIP](https://github.com/aelbedwehy/creator-editing-workflow/archive/refs/heads/main.zip).

## Edit and save styles

- **«عدّل الكابشن في الثواني …»** updates the editable HyperFrames project and returns a preview.
- **«صدّر MP4»** requests an export.
- **«ضيف content creator اسمه …»** creates a creator module.
- **«ضيف theme لـ … فيها …»** adds a reusable theme.
- **«احفظ التعليمات دي في module بتاع …»** saves preferences for future edits.

Original footage lives in `~/Downloads/`. Choose a [creator module](modules/README.md), browse
[icons and motion references](references/README.md), or follow the guide to
[add a creator or theme](CONTRIBUTING.md).
