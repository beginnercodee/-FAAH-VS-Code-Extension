import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { execSync } from 'child_process';
import * as os from 'os';

let extensionUri: vscode.Uri;

function getSoundPath(): string {
    const config = vscode.workspace.getConfiguration('faahTerminal');
    const customPath = config.get<string>('soundPath');
    
    if (customPath && customPath.trim() !== '') {
        return customPath;
    }
    
    if (extensionUri) {
        return path.join(extensionUri.fsPath, 'sounds', 'fahhhhh.mp3');
    }
    
    return path.join(__dirname, '..', 'sounds', 'fahhhhh.mp3');
}

function playFAAHSound() {
    try {
        const config = vscode.workspace.getConfiguration('faahTerminal');
        const enabled = config.get<boolean>('enabled');
        
        if (enabled === false) {
            return;
        }
        
        const soundPath = getSoundPath();
        const platform = os.platform();
        
        let command: string;
        
        if (platform === 'win32') {
            const scriptPath = extensionUri 
                ? path.join(extensionUri.fsPath, 'sounds', 'play-sound.ps1')
                : path.join(__dirname, '..', 'sounds', 'play-sound.ps1');
            
            if (fs.existsSync(soundPath)) {
                command = `powershell -ExecutionPolicy Bypass -File "${scriptPath}" -SoundPath "${soundPath}"`;
            } else {
                command = `powershell -ExecutionPolicy Bypass -File "${scriptPath}" -SystemOnly`;
            }
        } else if (platform === 'darwin') {
            command = fs.existsSync(soundPath) ? `afplay "${soundPath}"` : 'afplay /System/Library/Sounds/Basso.aiff';
        } else {
            command = fs.existsSync(soundPath) ? `paplay "${soundPath}"` : 'aplay /usr/share/sounds/alsa/Front_Center.wav';
        }
        
        execSync(command, { encoding: 'utf8', stdio: 'ignore', timeout: 10000 });
        
    } catch (err: any) {
        console.error('FAAH: Sound error:', err.message);
    }
}

function logError(event: string, details: string) {
    let logPath: string;
    if (extensionUri) {
        logPath = path.join(extensionUri.fsPath, 'ERROR_LOGS.md');
    } else {
        logPath = path.join(__dirname, '..', 'ERROR_LOGS.md');
    }
    
    const timestamp = new Date().toISOString();
    const entry = `\n### ${timestamp} - ${event}\n- **Details**: ${details}\n`;
    
    try {
        if (fs.existsSync(logPath)) {
            const content = fs.readFileSync(logPath, 'utf8');
            const insertMarker = '### Known Issues';
            const insertIndex = content.indexOf(insertMarker);
            
            if (insertIndex !== -1) {
                const newContent = content.slice(0, insertIndex) + entry + '\n' + content.slice(insertIndex);
                fs.writeFileSync(logPath, newContent);
            }
        }
    } catch (error) {
        console.error('Failed to log error:', error);
    }
}

export function activate(context: vscode.ExtensionContext) {
    extensionUri = context.extensionUri;
    
    vscode.window.onDidCloseTerminal((terminal) => {
        console.log('FAAH: Terminal closed:', terminal.name, 'exitStatus:', JSON.stringify(terminal.exitStatus));
        if (terminal.exitStatus && terminal.exitStatus.code !== 0) {
            const message = `Terminal exited with code ${terminal.exitStatus.code}`;
            console.log('FAAH: ' + message);
            logError('Terminal Error', message);
            playFAAHSound();
        }
    });
    
    vscode.tasks.onDidEndTaskProcess((event) => {
        console.log('FAAH: Task process ended:', event.execution.task.name, 'exitCode:', event.exitCode);
        if (event.exitCode !== undefined && event.exitCode !== 0) {
            const message = `Task "${event.execution.task.name}" exited with code ${event.exitCode}`;
            console.log('FAAH: ' + message);
            logError('Task Error', message);
            playFAAHSound();
        }
    });
    
    vscode.tasks.onDidEndTask((event) => {
        console.log('FAAH: Task ended:', event.execution.task.name);
    });

    // Listen for code/compiler errors (Diagnostics API)
    vscode.languages.onDidChangeDiagnostics((event) => {
        for (const uri of event.uris) {
            const diagnostics = vscode.languages.getDiagnostics(uri);
            const errors = diagnostics.filter(d => d.severity === vscode.DiagnosticSeverity.Error);
            
            if (errors.length > 0) {
                const message = `Code error detected in ${uri.fsPath}: ${errors.length} error(s)`;
                console.log('FAAH: ' + message);
                logError('Code Error', message);
                playFAAHSound();
            }
        }
    });
    
    console.log('FAAH Terminal extension activated');
}

export function deactivate() {}
