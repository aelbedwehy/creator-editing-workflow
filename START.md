# Start Editing Workflow

## One-link setup

When the user gives this repository URL, treat it as the workflow source of truth:

```text
https://github.com/aelbedwehy/creator-editing-workflow
```

In Claude Code, install the plugin and run its automatic setup. The plugin install route is:

```text
/plugin marketplace add https://github.com/aelbedwehy/creator-editing-workflow.git
/plugin install creator-editing-workflow@creator-editing-workflow
```

After the plugin is loaded, run the platform entry point below. A user who has only Claude Chat
without a local terminal cannot have Claude install desktop applications on their computer. State
that requirement and point them to Claude Code or Cowork on the target computer.

## Automatic setup

The agent detects the operating system and runs the matching entry point from this folder:

| System | Agent command |
| --- | --- |
| macOS | `bash setup.sh` |
| Windows | `setup.cmd` from Command Prompt, or `.\setup.cmd` from PowerShell |

Run setup through completion without an interview or follow-up commands for the user.
On Windows, the desktop app and its runtime use x64 emulation on ARM64.
The installer reuses working tools, installs missing tools for the current user, validates
the bundled modules and editing references, and checks that the preview browser is available.
Use `--check` for a read-only recheck. Wait for successful exit and the final `READY` line before saying
«التحميل خلص، تقدر تستخدم الـ workflow دلوقتي». If a step stays incomplete, report the reason
and any usable parts. Workspace brand kits and other account features use HyperFrames sign-in.

The installer prints the downloaded skills path. The agent can also retrieve it via `--paths`.
Use the same platform entry point followed by `--run hyperframes …` or `--run ffmpeg …`
to use installed tools from any project without a PATH change.

## 1. Tools

| Tool | Use |
| --- | --- |
| [HyperFrames](https://hyperframes.heygen.com) | Desktop project editor |
| HyperFrames CLI and skills | Composition editing, checks, preview, export and timestamped transcription |
| FFmpeg and FFprobe | Inspect media, cut source excerpts and prepare proxies |
| yt-dlp and [download-video](skills/download-video/SKILL.md) | Save requested TikTok or Instagram links to `~/Downloads/` |
| whisper-cpp | Local multilingual transcription, including Arabic. Use `hyperframes transcribe <input> -e whisper -l ar -m base --to srt` via the launcher. |
| HeyGen speech engine | Optional hosted transcription through a HyperFrames plan |

## 2. Start or revise an edit

1. Name the source in `~/Downloads/` and the creator or theme, or point the agent to an existing
   project and describe the edit. The agent can also work with an explicit media path.
2. Use the [editing-workflow skill](skills/editing-workflow/SKILL.md) to load the
   [creator module](modules/README.md), prepare media and update the editable project.
3. Review the result in HyperFrames and send any changes by timestamp. Ask for the export
   once the edit is ready.

For Diet & Cheat projects, read [modules/diet-cheat/](modules/diet-cheat/).
