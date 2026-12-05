# Creator Editing Workflow

Edit videos for different creators in [HyperFrames](https://hyperframes.heygen.com).
A creator module holds their editing preferences and can have several themes for typography,
captions, layers, pacing and motion.

## Start with Claude Code or Codex

Paste this into an agent that has terminal access on your Mac or Windows PC:

> نزّل الريبو https://github.com/aelbedwehy/creator-editing-workflow على جهازي.
> اقرأ START.md ونفّذ خطوة «ابدأ تحميل الموديولز» تلقائيًا لحد ما الإعداد يرجع READY.

Already have the folder? Say **«ابدأ تحميل الموديولز»**. You can also download the
[workflow ZIP](https://github.com/aelbedwehy/creator-editing-workflow/archive/refs/heads/main.zip)
and extract it. See [START.md](START.md) for what the agent installs and verifies.

## Edit and save styles

- **«عدّل الكابشن في الثواني …»** updates the editable HyperFrames project and returns a preview.
- **«صدّر MP4»** requests an export.
- **«ضيف content creator اسمه …»** creates a creator module.
- **«ضيف theme لـ … فيها …»** adds a reusable theme.
- **«احفظ التعليمات دي في module بتاع …»** saves preferences for future edits.

Original footage lives in `~/Downloads/`. Choose a [creator module](modules/README.md), browse
[icons and motion references](references/README.md), or follow the guide to
[add a creator or theme](CONTRIBUTING.md).
