Add-Type -AssemblyName System.Windows.Forms

$soundPath = $args[0]

if ($soundPath -and (Test-Path $soundPath)) {
    $extension = [System.IO.Path]::GetExtension($soundPath).ToLower()
    
    if ($extension -eq '.wav') {
        $sound = New-Object System.Media.SoundPlayer $soundPath
        $sound.PlaySync()
        $sound.Dispose()
    } else {
        $player = New-Object System.Media.SoundPlayer
        $player.SoundLocation = $soundPath
        $player.Play()
        Start-Sleep -Seconds 3
    }
} else {
    [System.Media.SystemSounds]::Hand.Play()
}
