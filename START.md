# Start Editing Workflow

## Get the files

When the user gives you the repository URL and asks to set up the workflow, do the following on
their machine:

1. Look in the current workspace for an existing copy of `creator-editing-workflow`. Reuse it if
   it has `AGENTS.md`, `START.md`, and the platform entry point. Preserve local edits and saved styles.
2. If the workflow is missing, clone `https://github.com/aelbedwehy/creator-editing-workflow.git`
   into the current workspace. If Git is unavailable, download the
   [main-branch ZIP](https://github.com/aelbedwehy/creator-editing-workflow/archive/refs/heads/main.zip)
   and extract it with the platform's archive tool. Work inside the resulting folder.
3. Read [AGENTS.md](AGENTS.md) and continue with automatic setup. The files need to be on the
   computer where HyperFrames will run. If you only have a hosted chat or a remote shell on
   another machine, explain where the setup can run and report the current state.

If the folder is already open and the user says **«ابدأ تحميل الموديولز»**, go straight to
automatic setup.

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
