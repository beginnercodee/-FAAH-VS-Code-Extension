param([string]$SoundPath, [switch]$SystemOnly)

Add-Type @"
using System;
using System.Runtime.InteropServices;

public class AudioPlayer {
    [DllImport("winmm.dll")]
    public static extern int mciSendString(string lpstrCommand, string lpstrReturnString, int uReturnLength, IntPtr hwndCallback);
    
    public static void Play(string path) {
        string cmd = "open \"" + path + "\" type mpegvideo alias mp3";
        mciSendString(cmd, null, 0, IntPtr.Zero);
        mciSendString("play mp3", null, 0, IntPtr.Zero);
        System.Threading.Thread.Sleep(3000);
        mciSendString("close mp3", null, 0, IntPtr.Zero);
    }
}
"@

try {
    if ($SystemOnly) {
        [System.Media.SystemSounds]::Hand.Play()
    } elseif ($SoundPath -and (Test-Path -LiteralPath $SoundPath -PathType Leaf)) {
        [AudioPlayer]::Play($SoundPath)
    } else {
        [System.Media.SystemSounds]::Hand.Play()
    }
} catch {
    [System.Media.SystemSounds]::Hand.Play()
}
