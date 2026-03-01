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
            if (fs.existsSync(soundPath)) {
                const escapedPath = soundPath.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
                command = `powershell -ExecutionPolicy Bypass -Command "$wsh = New-Object -ComObject WScript.Shell; $wsh.Exec('cmd /c \"\"${escapedPath}\"\"')"`;
            } else {
                command = 'powershell -ExecutionPolicy Bypass -Command "[System.Media.SystemSounds]::Hand.Play()"';
            }
        } else if (platform === 'darwin') {
            command = fs.existsSync(soundPath) ? `afplay "${soundPath}"` : 'afplay /System/Library/Sounds/Basso.aiff';
        } else {
            command = fs.existsSync(soundPath) ? `paplay "${soundPath}"` : 'aplay /usr/share/sounds/alsa/Front_Center.wav';
        }
        
        execSync(command, { encoding: 'utf8', stdio: 'ignore' });
        
    } catch (err: any) {
        console.error('FAAH: Sound error:', err.message);
    }
}
