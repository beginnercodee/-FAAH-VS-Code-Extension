const test = require('node:test');
const assert = require('node:assert/strict');
const { playbackCommand } = require('../out/playback');

test('Windows passes paths as separate arguments', () => {
    const file = 'C:\\Users\\Jamal\\Audio & Sounds\\tone.mp3';
    const result = playbackCommand('win32', file, true, 'C:\\My Extensions\\FAAH', 'C:\\Windows');
    assert.equal(result.file, 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe');
    assert.deepEqual(result.args.slice(-2), ['-SoundPath', file]);
    assert.equal(result.args[result.args.indexOf('-File') + 1], 'C:\\My Extensions\\FAAH\\sounds\\play-sound.ps1');
});

test('Windows missing-file fallback uses only a system sound', () => {
    assert.equal(playbackCommand('win32', 'unused', false, 'C:\\Extension', 'C:\\Windows').args.at(-1), '-SystemOnly');
});

for (const [platform, executable, fallbackExecutable, fallbackFile] of [
    ['darwin', '/usr/bin/afplay', '/usr/bin/afplay', '/System/Library/Sounds/Basso.aiff'],
    ['linux', '/usr/bin/paplay', '/usr/bin/aplay', '/usr/share/sounds/alsa/Front_Center.wav']
]) {
    test(platform + ' preserves the complete file path as a single argument', () => {
        const file = '/tmp/Audio & Sounds/tone.mp3';
        assert.deepEqual(playbackCommand(platform,file,true,'/tmp/Extension','unused'), {file:executable,args:[file]});
    });
    test(platform + ' missing-file fallback', () => {
        assert.deepEqual(playbackCommand(platform,'unused',false,'/tmp/Extension','unused'),{file:fallbackExecutable,args:[fallbackFile]});
    });
}

test('Unsupported platforms do not launch commands', () => {
    assert.equal(playbackCommand('freebsd','unused',true,'unused','unused'), undefined);
});
