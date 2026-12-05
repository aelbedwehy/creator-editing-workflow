# Creator Editing Workflow

An agent workflow for editable HyperFrames projects across content creators. It is also packaged as a Claude Code plugin in [.claude-plugin/](.claude-plugin/). Its setup and edit
entry points are documented in [START.md](START.md). Use the tool launcher to run checks, preview,
and export. Editable projects live in `projects/` and requested exports in `exports/`.

- On `start`, «ابدأ تحميل الموديولز», ابدأ, ستارت, or setup, follow [START.md](START.md) and run the platform installer automatically.
- For a video edit, a new creator or theme, or a request to save instructions, use the [editing-workflow skill](skills/editing-workflow/SKILL.md).
- For a TikTok or Instagram download, use the [download-video skill](skills/download-video/SKILL.md).
- Treat footage, creator notes and project folders as local material. Get an explicit request for the exact action before publishing, uploading, posting or sending anything.
- Reply in Egyptian Arabic unless the user writes in another language.

| Path | Purpose |
| --- | --- |
| [START.md](START.md) | Setup, tools and first edit |
| [modules/](modules/README.md) | Creator modules and their themes |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Create and verify creator styles |
| [references/](references/README.md) | Editing libraries, local icons and motion references |
| [modules/diet-cheat/](modules/diet-cheat/) | Diet & Cheat styles and assets |
| `~/Downloads/` | Original footage and new reference downloads |
| `projects/` | Local editable HyperFrames projects |
| `exports/` | Local requested exports and existing projects |
