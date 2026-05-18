import * as vscode from 'vscode';
import { CallGraphProvider } from './providers/CallGraphProvider';
import { CallGraphTreeDataProvider, CallGraphTreeItem } from './views/CallGraphTreeView';
import { CallGraphWebview } from './views/CallGraphWebview';
import { Config } from './utils/Config';
import { Symbol } from './models/Symbol';

let treeViewProvider: CallGraphTreeDataProvider;
let webview: CallGraphWebview;
let treeView: vscode.TreeView<CallGraphTreeItem>;

export function activate(context: vscode.ExtensionContext): void {
  console.log('Call Graph extension activated');

  // Initialize providers
  treeViewProvider = new CallGraphTreeDataProvider();
  webview = new CallGraphWebview();

  // Register TreeView
  treeView = vscode.window.createTreeView('callgraphTreeView', {
    treeDataProvider: treeViewProvider,
    showCollapseAll: true
  });

  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand('callgraph.showCallGraph', showCallGraph),
    vscode.commands.registerCommand('callgraph.showCallGraphTree', showCallGraphTree),
    vscode.commands.registerCommand('callgraph.refresh', refreshCallGraph),
    vscode.commands.registerCommand('callgraph.goToDefinition', goToDefinition),
    treeView
  );

  // Set context to show view
  vscode.commands.executeCommand('setContext', 'callgraph.active', true);
}

export function deactivate(): void {
  console.log('Call Graph extension deactivated');
}

async function showCallGraph(): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage('No active editor');
    return;
  }

  const selection = editor.selection;
  const position = selection.active;
  const document = editor.document;

  // Try to get symbol at position
  const symbol = await getSymbolAtPosition(document, position);
  if (!symbol) {
    vscode.window.showWarningMessage('No function found at cursor position');
    return;
  }

  try {
    const config = Config.getInstance();
    const provider = CallGraphProvider.getInstance();
    const graph = await provider.getCallGraph(symbol, config.defaultDepth);

    // Show both views
    treeViewProvider.setGraph(graph);
    webview.show(graph);
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to generate call graph: ${error}`);
  }
}

async function showCallGraphTree(): Promise<void> {
  // Same as showCallGraph but only update tree view
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage('No active editor');
    return;
  }

  const selection = editor.selection;
  const position = selection.active;
  const document = editor.document;

  const symbol = await getSymbolAtPosition(document, position);
  if (!symbol) {
    vscode.window.showWarningMessage('No function found at cursor position');
    return;
  }

  try {
    const config = Config.getInstance();
    const provider = CallGraphProvider.getInstance();
    const graph = await provider.getCallGraph(symbol, config.defaultDepth);
    treeViewProvider.setGraph(graph);
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to generate call graph: ${error}`);
  }
}

async function refreshCallGraph(): Promise<void> {
  CallGraphProvider.getInstance().clearCache();
  vscode.window.showInformationMessage('Call graph cache cleared');
}

async function goToDefinition(symbol: Symbol): Promise<void> {
  try {
    const uri = vscode.Uri.file(symbol.uri);
    const document = await vscode.workspace.openTextDocument(uri);
    const position = new vscode.Position(symbol.line - 1, symbol.column);
    
    await vscode.window.showTextDocument(document, {
      selection: new vscode.Range(position, position)
    });
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to open ${symbol.uri}: ${error}`);
  }
}

async function getSymbolAtPosition(
  document: vscode.TextDocument,
  position: vscode.Position
): Promise<Symbol | undefined> {
  // Try to use document symbol provider
  try {
    const symbols = await vscode.commands.executeCommand<vscode.DocumentSymbol[]>(
      'vscode.executeDocumentSymbolProvider',
      document.uri
    );

    if (symbols) {
      const symbol = findSymbolAtPosition(symbols, position);
      if (symbol && (symbol.kind === vscode.SymbolKind.Function || 
                     symbol.kind === vscode.SymbolKind.Method)) {
        return new Symbol(
          symbol.name,
          document.uri.fsPath,
          symbol.range.start.line + 1,
          'function',
          symbol.range.start.character
        );
      }
    }
  } catch (error) {
    console.warn('Document symbol provider failed:', error);
  }

  // Fallback: use word at position
  const wordRange = document.getWordRangeAtPosition(position);
  if (wordRange) {
    const word = document.getText(wordRange);
    return new Symbol(
      word,
      document.uri.fsPath,
      position.line + 1,
      'function',
      position.character
    );
  }

  return undefined;
}

function findSymbolAtPosition(
  symbols: vscode.DocumentSymbol[],
  position: vscode.Position
): vscode.DocumentSymbol | undefined {
  for (const symbol of symbols) {
    if (symbol.range.contains(position)) {
      if (symbol.children.length > 0) {
        const child = findSymbolAtPosition(symbol.children, position);
        if (child) return child;
      }
      return symbol;
    }
  }
  return undefined;
}
