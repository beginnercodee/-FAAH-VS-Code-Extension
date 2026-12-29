import * as path from 'path';

interface PlaybackCommand {
    file: string;
    args: string[];
}

/** Keep audio paths separate from executable names and command syntax. */
export function playbackCommand(
    platform: string,
    soundPath: string,
    soundExists: boolean,
    extensionPath: string,
    windowsRoot: string
): PlaybackCommand | undefined {
    if (platform === 'win32') {
        const file = path.win32.join(windowsRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
        const script = path.win32.join(extensionPath, 'sounds', 'play-sound.ps1');
        const args = ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', script];
        return { file, args: soundExists ? [...args, '-SoundPath', soundPath] : [...args, '-SystemOnly'] };
    }
    if (platform === 'darwin') {
        return { file: '/usr/bin/afplay', args: [soundExists ? soundPath : '/System/Library/Sounds/Basso.aiff'] };
    }
    if (platform === 'linux') {
        return soundExists
            ? { file: '/usr/bin/paplay', args: [soundPath] }
            : { file: '/usr/bin/aplay', args: ['/usr/share/sounds/alsa/Front_Center.wav'] };
    }
    return undefined;
}
