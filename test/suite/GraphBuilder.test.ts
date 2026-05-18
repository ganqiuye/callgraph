import * as assert from 'assert';
import { GraphBuilder } from '../../src/builders/GraphBuilder';
import { Symbol } from '../../src/models/Symbol';

suite('GraphBuilder Tests', () => {
  const mockGetCallees = async (symbol: Symbol): Promise<Symbol[]> => {
    // Simple mock: function 'a' calls 'b' and 'c'
    const map: Record<string, string[]> = {
      'a': ['b', 'c'],
      'b': ['d'],
      'c': [],
      'd': []
    };
    const names = map[symbol.name] || [];
    return names.map((name, i) => new Symbol(name, '/test/file.cpp', i + 1, 'function'));
  };

  test('build graph with depth limit', async () => {
    const builder = new GraphBuilder(mockGetCallees);
    const root = new Symbol('a', '/test/file.cpp', 1, 'function');
    
    const graph = await builder.build(root, 2, 100);
    
    assert.strictEqual(graph.root.symbol.name, 'a');
    assert.strictEqual(graph.depth, 2);
    assert.strictEqual(graph.totalNodes, 4); // a, b, c, d
  });

  test('build graph with node limit', async () => {
    const builder = new GraphBuilder(mockGetCallees);
    const root = new Symbol('a', '/test/file.cpp', 1, 'function');
    
    const graph = await builder.build(root, 10, 3);
    
    assert.ok(graph.totalNodes <= 3);
  });

  test('build graph with depth 1', async () => {
    const builder = new GraphBuilder(mockGetCallees);
    const root = new Symbol('a', '/test/file.cpp', 1, 'function');
    
    const graph = await builder.build(root, 1, 100);
    
    assert.strictEqual(graph.depth, 1);
    assert.strictEqual(graph.totalNodes, 3); // a, b, c
  });

  test('handle cyclic calls', async () => {
    const cyclicGetCallees = async (symbol: Symbol): Promise<Symbol[]> => {
      if (symbol.name === 'a') return [new Symbol('b', '/test/file.cpp', 2, 'function')];
      if (symbol.name === 'b') return [new Symbol('a', '/test/file.cpp', 1, 'function')];
      return [];
    };

    const builder = new GraphBuilder(cyclicGetCallees);
    const root = new Symbol('a', '/test/file.cpp', 1, 'function');
    
    const graph = await builder.build(root, 5, 100);
    
    // Should not infinite loop, depth should be limited
    assert.ok(graph.depth >= 1);
    assert.ok(graph.totalNodes >= 2);
  });
});
