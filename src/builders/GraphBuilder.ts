import { Symbol } from '../models/Symbol';
import { CallGraph, CallGraphNode } from '../models/CallGraph';

export type GetCalleesFn = (symbol: Symbol) => Promise<Symbol[]>;

export class GraphBuilder {
  constructor(private getCallees: GetCalleesFn) {}

  async build(
    rootSymbol: Symbol,
    maxDepth: number,
    maxNodes: number
  ): Promise<CallGraph> {
    const visited = new Set<string>();
    const rootNode = await this.buildNode(rootSymbol, 0, maxDepth, maxNodes, visited);
    return new CallGraph(rootNode);
  }

  private async buildNode(
    symbol: Symbol,
    currentDepth: number,
    maxDepth: number,
    maxNodes: number,
    visited: Set<string>
  ): Promise<CallGraphNode> {
    const node = new CallGraphNode(symbol);
    
    if (currentDepth >= maxDepth) {
      return node;
    }

    if (visited.has(symbol.id)) {
      // Cycle detected, stop here
      return node;
    }

    visited.add(symbol.id);

    try {
      const callees = await this.getCallees(symbol);
      
      for (const callee of callees) {
        if (visited.size >= maxNodes) {
          break;
        }

        const childNode = await this.buildNode(
          callee,
          currentDepth + 1,
          maxDepth,
          maxNodes,
          visited
        );
        node.addChild(childNode);
      }
    } catch (error) {
      console.error(`Error building node for ${symbol.name}:`, error);
    }

    return node;
  }
}
