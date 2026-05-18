import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Tests', () => {
  test('Extension is activated', async () => {
    const ext = vscode.extensions.getExtension('undefined_publisher.vscode-callgraph');
    assert.ok(ext);
    await ext!.activate();
    assert.ok(ext!.isActive);
  });

  test('Commands are registered', async () => {
    const commands = await vscode.commands.getCommands(true);
    assert.ok(commands.includes('callgraph.showCallGraph'));
    assert.ok(commands.includes('callgraph.showCallGraphTree'));
    assert.ok(commands.includes('callgraph.refresh'));
    assert.ok(commands.includes('callgraph.goToDefinition'));
  });
});
