# FAAH Terminal Error Sound

<p align="center">
  <img src="https://img.shields.io/badge/version-1.2.0-blue" alt="Version">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-green" alt="Platform">
  <img src="https://img.shields.io/badge/license-MIT-yellow" alt="License">
</p>

Automatically plays the legendary **"FAAH"** sound when your terminal throws an error. Because every failed build should come with the emotional damage it truly deserves.

## Features

- 🔊 **Terminal Error Detection**: Detects terminal exits with non-zero exit code
- 📋 **Task Failure Detection**: Monitors build/run task failures
- 🐛 **Code Error Detection**: Plays sound on compiler/linter errors (red squiggles)
- 🎵 **Custom Sounds**: Use your own sound file (MP3/WAV)
- 🌍 **Cross-Platform**: Works on Windows, macOS, and Linux
- ⚙️ **Easy Configuration**: Enable/disable with settings

## Installation

### From VS Code Marketplace

1. Open VS Code
2. Press `Ctrl+P` (Windows/Linux) or `Cmd+P` (macOS)
3. Type: `ext install jamal.faah-terminal`
4. Click **Install**

### From VSIX (Development)

1. Go to Extensions panel (`Ctrl+Shift+X`)
2. Click `...` in the top right
5. Select "Install from VSIX"
6. Choose the `.vsix` file

## Usage

The extension automatically activates when VS Code starts. No configuration required!

### Triggering the Sound

The FAAH sound plays when:

1. **Terminal exits with error** - Any integrated terminal that closes with a non-zero exit code
2. **Task fails** - Build/run tasks that complete with a non-zero exit code
3. **Code errors detected** - Compiler errors, linter errors, syntax errors (red squiggles in editor)

### Examples

```bash
# These will trigger FAAH:
npm run build     # Failed build
npm test         # Failed tests
exit 1           # Any command with error exit
```

## Configuration

Go to **File > Preferences > Settings** (or `Ctrl+,` / `Cmd+,`) and search for "FAAH Terminal":

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `faahTerminal.enabled` | boolean | `true` | Enable or disable the FAAH sound |
| `faahTerminal.soundPath` | string | (bundled) | Path to custom sound file (MP3/WAV) |

### Custom Sound Example

```json
{
  "faahTerminal.soundPath": "C:\\Users\\You\\Sounds\\my-sound.mp3"
}
```

## Requirements

- VS Code 1.70.0 or later
- No additional dependencies required (sound file is bundled)

## Platform Support

| Platform | Status | Audio Backend |
|----------|--------|---------------|
| Windows | ✅ Supported | Windows Media Player |
| macOS | ✅ Supported | afplay |
| Linux | ✅ Supported | aplay / mplayer |

## Extension Settings

This extension contributes the following settings:

- `faahTerminal.enabled` - Enable/disable the extension
- `faahTerminal.soundPath` - Custom sound file path

## Keyboard Shortcuts

No keyboard shortcuts required - the extension runs automatically!

## Troubleshooting

### Sound not playing?

1. Check if `faahTerminal.enabled` is set to `true`
2. Verify the sound file exists at the configured path
3. Check the Output panel for debug information

### Want to use a different sound?

1. Go to Settings
2. Find `faahTerminal.soundPath`
3. Enter the path to your custom MP3 or WAV file

## Changelog

### 1.2.0

- Added debug logging for troubleshooting
- Improved task failure detection

### 1.1.1

- Updated README with full feature list

### 1.1.0

- Added code error detection (compiler/linter errors)
- Added custom icon
- Improved error detection reliability

### 1.0.0

- Initial release
- Terminal error detection
- Task failure detection
- Cross-platform support
- Configurable sound file

## License

MIT License - See [LICENSE](LICENSE) for details.

## Author

Created by Jamal

---

<p align="center">
  Made with frustration and failed builds 💔
</p>
