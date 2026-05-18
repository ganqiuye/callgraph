import * as vscode from 'vscode';
import { Symbol } from '../models/Symbol';
import { CallGraph, CallGraphNode } from '../models/CallGraph';

export class CallGraphTreeItem extends vscode.TreeItem {
  constructor(
    public readonly symbol: Symbol,
    public readonly node?: CallGraphNode
  ) {
    super(
      symbol.name,
      node && node.children.length > 0
        ? vscode.TreeItemCollapsibleState.Collapsed
        : vscode.TreeItemCollapsibleState.None
    );

    this.tooltip = `${symbol.name} (${symbol.uri}:${symbol.line})`;
    this.description = symbol.line > 0 ? `:${symbol.line}` : '';
    this.contextValue = 'callgraphNode';
    
    this.command = {
      command: 'callgraph.goToDefinition',
      title: 'Go to Definition',
      arguments: [symbol]
    };
  }
}

export class CallGraphTreeDataProvider implements vscode.TreeDataProvider<CallGraphTreeItem> {
  private _onDidChangeTreeData: vscode.EventEmitter<CallGraphTreeItem | undefined | null | void> = 
    new vscode.EventEmitter<CallGraphTreeItem | undefined | null | void>();
  readonly onDidChangeTreeData: vscode.Event<CallGraphTreeItem | undefined | null | void> = 
    this._onDidChangeTreeData.event;

  private graph: CallGraph | undefined;

  setGraph(graph: CallGraph): void {
    this.graph = graph;
    this._onDidChangeTreeData.fire();
  }

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: CallGraphTreeItem): vscode.TreeItem {
    return element;
  }

  getChildren(element?: CallGraphTreeItem): Thenable<CallGraphTreeItem[]> {
    if (!this.graph) {
      return Promise.resolve([]);
    }

    if (!element) {
      // Return root
      return Promise.resolve([new CallGraphTreeItem(this.graph.root.symbol, this.graph.root)]);
    }

    // Return children of element
    const node = element.node;
    if (!node) {
      return Promise.resolve([]);
    }

    return Promise.resolve(
      node.children.map(child => new CallGraphTreeItem(child.symbol, child))
    );
  }
}
