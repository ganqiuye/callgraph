import { Symbol } from '../models/Symbol';
import { CallGraph } from '../models/CallGraph';
import { GraphBuilder } from '../builders/GraphBuilder';
import { BaseParser } from '../parsers/BaseParser';
import { LSPParser } from '../parsers/LSPParser';
import { TreeSitterParser } from '../parsers/TreeSitterParser';
import { LRUCache } from '../utils/Cache';
import { Config } from '../utils/Config';

export class CallGraphProvider {
  private static instance: CallGraphProvider;
  private cache: LRUCache<string, CallGraph>;
  private parsers: BaseParser[];

  private constructor() {
    const config = Config.getInstance();
    this.cache = new LRUCache(config.cacheSize);
    this.parsers = [new LSPParser(), new TreeSitterParser()];
  }

  static getInstance(): CallGraphProvider {
    if (!CallGraphProvider.instance) {
      CallGraphProvider.instance = new CallGraphProvider();
    }
    return CallGraphProvider.instance;
  }

  async getCallGraph(symbol: Symbol, depth?: number): Promise<CallGraph> {
    const config = Config.getInstance();
    const targetDepth = depth ?? config.defaultDepth;
    const maxNodes = config.maxNodes;

    // Check cache first
    const cached = this.cache.get(symbol.id);
    if (cached) {
      return cached;
    }

    // Select parser based on preference
    const parser = this.selectParser(symbol.uri);
    
    // Build graph using selected parser
    const builder = new GraphBuilder((s: Symbol) => parser.getCallees(s));
    const graph = await builder.build(symbol, targetDepth, maxNodes);

    // Cache result
    this.cache.set(symbol.id, graph);

    return graph;
  }

  getCached(symbolId: string): CallGraph | undefined {
    return this.cache.get(symbolId);
  }

  clearCache(): void {
    this.cache.clear();
  }

  private selectParser(uri: string): BaseParser {
    const config = Config.getInstance();
    const preferred = config.preferredParser;

    if (preferred === 'lsp') {
      const lsp = this.parsers.find(p => p.name === 'lsp');
      if (lsp && lsp.isAvailable && lsp.canParse(uri)) {
        return lsp;
      }
      // Fallback to tree-sitter
      return this.parsers.find(p => p.name === 'tree-sitter')!;
    }

    if (preferred === 'tree-sitter') {
      return this.parsers.find(p => p.name === 'tree-sitter')!;
    }

    // Auto: prefer LSP if available
    const lsp = this.parsers.find(p => p.name === 'lsp');
    if (lsp && lsp.isAvailable && lsp.canParse(uri)) {
      return lsp;
    }

    return this.parsers.find(p => p.name === 'tree-sitter')!;
  }
}
