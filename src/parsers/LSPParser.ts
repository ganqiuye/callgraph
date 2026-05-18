import * as vscode from 'vscode';
import { AbstractParser } from './BaseParser';
import { Symbol } from '../models/Symbol';
import { Config } from '../utils/Config';

export class LSPParser extends AbstractParser {
  readonly name = 'lsp';
  
  get isAvailable(): boolean {
    // Check if C/C++ language server is active
    const cppExt = vscode.extensions.getExtension('ms-vscode.cpptools');
    const clangdExt = vscode.extensions.getExtension('llvm-vs-code-extensions.vscode-clangd');
    return !!(cppExt?.isActive || clangdExt?.isActive);
  }

  async getCallees(symbol: Symbol): Promise<Symbol[]> {
    if (!this.isAvailable) {
      return [];
    }

    const config = Config.getInstance();
    const timeout = config.lspTimeout;

    try {
      const document = await vscode.workspace.openTextDocument(vscode.Uri.file(symbol.uri));
      const position = new vscode.Position(symbol.line - 1, symbol.column);
      
      // Use call hierarchy provider
      const items = await Promise.race([
        vscode.commands.executeCommand<vscode.CallHierarchyItem[]>(
          'vscode.provideOutgoingCalls',
          document.uri,
          position
        ),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('LSP timeout')), timeout)
        )
      ]);

      if (!items || !Array.isArray(items)) {
        return [];
      }

      return items.map(item => new Symbol(
        item.name,
        item.uri.fsPath,
        item.range.start.line + 1,
        item.kind === vscode.SymbolKind.Function ? 'function' : 'method',
        item.range.start.character
      ));
    } catch (error) {
      console.warn(`LSP parser failed for ${symbol.name}:`, error);
      return [];
    }
  }
}
