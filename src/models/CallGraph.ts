import { Symbol } from './Symbol';

export class CallGraphNode {
  public readonly children: CallGraphNode[] = [];

  constructor(public readonly symbol: Symbol) {}

  addChild(child: CallGraphNode): void {
    this.children.push(child);
  }

  get depth(): number {
    if (this.children.length === 0) return 0;
    return 1 + Math.max(...this.children.map(c => c.depth));
  }

  get totalNodes(): number {
    return 1 + this.children.reduce((sum, c) => sum + c.totalNodes, 0);
  }
}

export class CallGraph {
  constructor(public readonly root: CallGraphNode) {}

  get depth(): number {
    return this.root.depth;
  }

  get totalNodes(): number {
    return this.root.totalNodes;
  }

  toJSON(): object {
    const serializeNode = (node: CallGraphNode): object => ({
      symbol: {
        id: node.symbol.id,
        name: node.symbol.name,
        uri: node.symbol.uri,
        line: node.symbol.line,
        column: node.symbol.column,
        kind: node.symbol.kind
      },
      children: node.children.map(serializeNode)
    });

    return serializeNode(this.root);
  }
}
