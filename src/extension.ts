import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { execFile, ChildProcess } from 'child_process';
import * as os from 'os';
import { playbackCommand } from './playback';

let extensionPath = '';
let activePlayback: ChildProcess | undefined;

function resolveSoundPath(): string {
    const setting = vscode.workspace.getConfiguration('faahTerminal').inspect<string>('soundPath');
    const customPath = setting?.globalValue;
    // This machine-scoped setting deliberately ignores workspace values.
    return typeof customPath === 'string' && path.isAbsolute(customPath)
        ? customPath
        : path.join(extensionPath, 'sounds', 'fahhhhh.mp3');
}

function isRegularFile(filePath: string): boolean {
    try {
        return fs.statSync(filePath).isFile();
    } catch {
        return false;
    }
}

function playFAAHSound() {
    if (!vscode.workspace.isTrusted || activePlayback ||
        vscode.workspace.getConfiguration('faahTerminal').get<boolean>('enabled') === false) {
        return;
    }

    const soundPath = resolveSoundPath();
    const command = playbackCommand(
        os.platform(), soundPath, isRegularFile(soundPath), extensionPath,
        process.env.SystemRoot || process.env.WINDIR || 'C:\\Windows'
    );
    if (!command) {
        return;
    }

    try {
        activePlayback = execFile(command.file, command.args, {
            shell: false,
            windowsHide: true,
            timeout: 10000
        }, (error) => {
            activePlayback = undefined;
            if (error) {
                console.error('FAAH: Sound playback failed.');
            }
        });
    } catch {
        activePlayback = undefined;
        console.error('FAAH: Unable to start sound playback.');
    }
}

export function activate(context: vscode.ExtensionContext) {
    if (!vscode.workspace.isTrusted) {
        return;
    }

    extensionPath = context.extensionUri.fsPath;
    context.subscriptions.push(
        vscode.window.onDidCloseTerminal((terminal) => {
            const exitCode = terminal.exitStatus?.code;
            if (typeof exitCode === 'number' && exitCode !== 0) {
                console.log('FAAH: Terminal exited with an error.');
                playFAAHSound();
            }
        }),
        vscode.tasks.onDidEndTaskProcess((event) => {
            if (typeof event.exitCode === 'number' && event.exitCode !== 0) {
                console.log('FAAH: Task exited with an error.');
                playFAAHSound();
            }
        }),
        vscode.languages.onDidChangeDiagnostics((event) => {
            if (event.uris.some((uri) => vscode.languages.getDiagnostics(uri)
                .some(diagnostic => diagnostic.severity === vscode.DiagnosticSeverity.Error))) {
                console.log('FAAH: Editor error detected.');
                playFAAHSound();
            }
        })
    );
    console.log('FAAH Terminal extension activated');
}

export function deactivate() {
    activePlayback?.kill();
    activePlayback = undefined;
}
