# Creator modules

- [Starter](starter/MODULE.md) includes a clean editorial theme.
- [Diet & Cheat](diet-cheat/MODULE.md) includes a signature theme and reusable caption CSS.

Use stable lowercase, hyphenated slugs. The directory layout keeps creator-wide rules above
the individual themes and their approved assets.

```text
modules/<creator-slug>/
  MODULE.md
  themes/<theme-slug>.md
  assets/
```

[Add a creator or theme](../CONTRIBUTING.md) for the authoring and review steps. Save reusable
modules in this repo. Review style files and assets before publishing them on the public upstream.

In a local HyperFrames project, record the selected slugs in `EDITING.md`:

```markdown
Creator: starter
Theme: clean-editorial
```
