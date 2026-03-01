# FAAH Terminal - Error Logs

This file tracks error occurrences, debug information, and known issues with the FAAH Terminal extension.

---

## Version: 1.0.0

### Error Log Entry Template

```
### YYYY-MM-DD - HH:MM:SS - [Event Type]
- **Type**: [Terminal Error / Task Error / Other]
- **Details**: [Description of what happened]
- **Exit Code**: [X if applicable]
- **Resolution**: [How it was fixed, if applicable]
```

---

## Previous Error Logs

*(Error logs will be inserted here when errors occur)*

---

## Known Issues

- None reported yet

---

## Debug Info

### Extension Activation
- Check VS Code Developer Tools (Help > Toggle Developer Tools) for console logs
- Look for "FAAH Terminal Error Sound extension activated"

### Sound Playback Debugging
- Ensure sound file exists at: `{extension_path}/sounds/fahhhhh.mp3`
- Check VS Code console for "Failed to play FAAH sound" errors
- Verify file permissions on the sound file

### Terminal Detection
- Terminal must exit with code !== 0 to trigger
- User-initiated terminal close (X button) does NOT trigger FAAH
- Only integrated terminals are monitored

---

## How to Report Issues

1. Note the date and time of the error
2. Check the console output in Developer Tools
3. Document the command that triggered the error
4. Include the exit code if available
5. Submit an issue on GitHub with the above information

---

## Configuration Check

Run this in VS Code to verify settings:

```javascript
// In Developer Tools Console
vscode.workspace.getConfiguration('faahTerminal').get('enabled')
vscode.workspace.getConfiguration('faahTerminal').get('soundPath')
```

---

*Last Updated: 2026-02-27*
