# FAAH Terminal Error Sound

A lightweight VS Code extension that turns terminal failures, failed tasks and editor diagnostics into an audible cue. Built in TypeScript using the VS Code Extension API.

**Source version:** 1.2.0 · **Extension ID:** `jamal.faah-terminal` · **License:** [MIT](LICENSE)

> Development status: this repository contains the extension source. A current Visual Studio Marketplace listing has not been independently verified. The source includes automated regression tests; desktop audio playback still needs platform testing before a new release.

## What it does

- Plays the bundled sound when a VS Code integrated terminal closes with a non-zero exit code.
- Detects VS Code task process failures.
- Responds to error-level diagnostics reported by language services, compilers or linters.
- Allows custom local audio files and an on/off setting.
- Uses the operating system's audio utilities rather than a runtime npm audio dependency.

The extension activates on startup. It does not monitor arbitrary external terminals or every individual shell command while an integrated terminal remains open. Diagnostics are evaluated when VS Code reports a diagnostics change; an existing error can therefore trigger again after a later change. Overlapping playback is suppressed while an audio process is active.

## Getting started with development

The manifest targets VS Code 1.70 or newer. Use a supported Node.js LTS release and npm for development.

```bash
git clone https://github.com/beginnercodee/-FAAH-VS-Code-Extension.git
cd ./-FAAH-VS-Code-Extension
npm ci
npm test
```

Open the project in VS Code and run the extension in a separate Extension Development Host. Build the project first and use the **Run Extension** launch configuration (or select it with F5).

`npm test` compiles the extension and runs its Node.js regression tests for event handling, workspace trust and playback argument construction. These tests mock the VS Code host and audio processes; they do not establish audio playback compatibility.

## Configuration

Open the editor settings (Ctrl+, on Windows/Linux or Cmd+, on macOS) and search for **FAAH Terminal**. Choose the User settings tab rather than Workspace for a custom sound.

| Setting | Default | Purpose |
| --- | --- | --- |
| `faahTerminal.enabled` | `true` | Enable or disable sound playback |
| `faahTerminal.soundPath` | Empty string | Use an absolute local audio file from user settings instead of the bundled sound |

For example, the following user `settings.json` values enable notifications and use the default sound:

```json
{
  "faahTerminal.enabled": true,
  "faahTerminal.soundPath": ""
}
```

An empty sound path selects the bundled MP3. Custom audio format support depends on the operating system's playback utility.

The extension is disabled in Restricted Mode. Custom sound paths are machine-scoped and read from user settings, not workspace settings. Playback uses an executable and separate argument array without a command shell.

## Platform audio backends

| Platform | Implementation |
| --- | --- |
| Windows | PowerShell helper using Windows MCI (winmm.dll), with a system sound fallback |
| macOS | `afplay`, with a built-in system sound fallback if the file is missing |
| Linux | `paplay`, with an `aplay` fallback if the file is missing |

These are implemented code paths, not a verified cross-platform compatibility matrix. Linux playback requires the relevant audio utilities, a running audio session, and the fallback sound file if used. This extension targets desktop VS Code; browser-based VS Code and remote audio routing have not been validated.

## Project structure

```text
src/extension.ts         Extension lifecycle, event handlers and sound playback
src/playback.ts          Platform-specific playback argument construction
sounds/play-sound.ps1    Windows playback helper
sounds/fahhhhh.mp3       Bundled sound
package.json            Extension manifest, settings and scripts
tsconfig.json           TypeScript compiler configuration
.vscode/launch.json      Development Host launch configuration
tests/                  Regression tests
ERROR_LOGS.md           Historical troubleshooting notes
LICENSE                 MIT license
```

## Verification checklist

Test in a separate trusted Extension Development Host:

- Close an integrated terminal using `exit 1`, then repeat with `exit 0`.
- Run a VS Code task that returns an error, then a successful task.
- Introduce and resolve an editor error in a small test file.
- Disable `faahTerminal.enabled` and verify sound playback stops.
- Check each operating system's audio backend and fallback behavior.

If playback fails, inspect the Extension Host logs, confirm the configured settings and check the operating system's audio setup. Linux currently expects the audio utilities under /usr/bin. Avoid sharing personal filesystem paths or sensitive logs in public issues.

## Version history

- **1.2.0 source:** debug logging, task failure detection improvements, trusted-workspace enforcement, safer playback arguments, and mocked regression tests. This is the repository version, not confirmation of a published Marketplace release.
- **1.1.1:** README update.
- **1.1.0:** editor diagnostic detection and extension icon.
- **1.0.0:** initial terminal and task failure sound notifications.

## Author and support

Created by [Jamal Nadeem](https://github.com/beginnercodee). Explore other projects on [jamalnadeem.com](https://jamalnadeem.com/).

[Report an issue](https://github.com/beginnercodee/-FAAH-VS-Code-Extension/issues) · [MIT License](LICENSE)
