const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');

function harness({trusted=true, enabled=true, globalValue, workspaceValue}={}) {
    const listeners = {};
    const calls = [];
    const context = {extensionUri:{fsPath:path.resolve(__dirname,'..')},subscriptions:[]};
    const register = name => callback => {
        listeners[name] = callback;
        return {dispose(){}};
    };
    const vscode = {
        workspace:{
            isTrusted:trusted,
            getConfiguration:()=>({get:()=>enabled,inspect:()=>({globalValue,workspaceValue})})
        },
        window:{onDidCloseTerminal:register('terminal')},
        tasks:{onDidEndTaskProcess:register('task')},
        languages:{
            onDidChangeDiagnostics:register('diagnostics'),
            getDiagnostics: uri => uri.errors
        },
        DiagnosticSeverity:{Error:0}
    };
    const childProcess = {
        execFile:(file,args,options,callback)=>{
            calls.push({file,args,options,callback});
            return {kill(){}};
        }
    };
    const origLoad = Module._load;
    const extensionFile = require.resolve('../out/extension');
    delete require.cache[extensionFile];
    let extension;
    try {
        Module._load = function(request, ...args) {
            if (request === 'vscode') return vscode;
            if (request === 'child_process') return childProcess;
            if (request === 'os') return {platform:()=> 'linux'};
            return origLoad.call(this,request,...args);
        };
        extension = require(extensionFile);
    } finally {Module._load = origLoad;}
    extension.activate(context);
    return {listeners,calls,context,vscode,extension};
}

test('Restricted workspace registers no listeners and starts no processes',()=>{
    const h = harness({trusted:false});
    assert.equal(h.context.subscriptions.length,0);
    assert.equal(h.calls.length,0);
});

test('Trusted host registers disposable listeners and ignores successful/cancelled terminals or tasks',()=>{
    const h = harness();
    assert.equal(h.context.subscriptions.length,3);
    h.listeners.terminal({exitStatus:{code:0}});
    h.listeners.terminal({exitStatus:{}});
    h.listeners.task({exitCode:0});
    h.listeners.task({});
    assert.equal(h.calls.length,0);
});

test('Error uses fixed executable, explicit no-shell option, timeout and ignores workspace-configured sound',()=>{
    const h = harness({workspaceValue:'/tmp/ignored.mp3'});
    const bundled = path.join(h.context.extensionUri.fsPath,'sounds','fahhhhh.mp3');
    h.listeners.terminal({exitStatus:{code:1}});
    assert.equal(h.calls.length,1);
    assert.equal(h.calls[0].file,'/usr/bin/paplay');
    assert.deepEqual(h.calls[0].args,[bundled]);
    assert.equal(h.calls[0].options.shell,false);
    assert.equal(h.calls[0].options.timeout,10000);
});

test('Playback does not overlap; subsequent error after completion is handled',()=>{
    const h = harness();
    h.listeners.task({exitCode:1});
    h.listeners.terminal({exitStatus:{code:1}});
    assert.equal(h.calls.length,1);
    h.calls[0].callback(null);
    h.listeners.task({exitCode:2});
    assert.equal(h.calls.length,2);
});

test('Disabled setting prevents audio',()=>{
    const h = harness({enabled:false});
    h.listeners.task({exitCode:1});
    h.listeners.terminal({exitStatus:{code:1}});
    assert.equal(h.calls.length,0);
});

test('Trust is rechecked before playback',()=>{
    const h = harness();
    h.vscode.workspace.isTrusted = false;
    h.listeners.task({exitCode:1});
    assert.equal(h.calls.length,0);
});

test('Warnings do not trigger playback; error diagnostics do',()=>{
    const h = harness();
    h.listeners.diagnostics({uris:[{errors:[{severity:1}]}]});
    assert.equal(h.calls.length,0);
    h.listeners.diagnostics({uris:[{errors:[{severity:0}]}]});
    assert.equal(h.calls.length,1);
});

test('Global setting accepts an absolute file path and uses fallback if missing',()=>{
    const h = harness({globalValue:'/tmp/nonexistent-test-faah.mp3'});
    h.listeners.task({exitCode:1});
    assert.equal(h.calls[0].file,'/usr/bin/aplay');
});
