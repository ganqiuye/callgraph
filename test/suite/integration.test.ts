import * as assert from 'assert';
import * as path from 'path';
import { CallGraphProvider } from '../../src/providers/CallGraphProvider';
import { GraphBuilder } from '../../src/builders/GraphBuilder';
import { Symbol } from '../../src/models/Symbol';

suite('Integration Tests', () => {
  test('full flow: parse file and build graph', async () => {
    const fixturePath = path.join(__dirname, '..', '..', 'test', 'fixtures', 'sample.cpp');
    const symbol = new Symbol('main', fixturePath, 14, 'function');
    
    const provider = CallGraphProvider.getInstance();
    provider.clearCache();
    
    const graph = await provider.getCallGraph(symbol, 2);
    
    assert.ok(graph);
    assert.strictEqual(graph.root.symbol.name, 'main');
    assert.ok(graph.totalNodes >= 2);
  });

  test('GraphBuilder with TreeSitterParser', async () => {
    const { TreeSitterParser } = require('../../src/parsers/TreeSitterParser');
    const parser = new TreeSitterParser();
    const fixturePath = path.join(__dirname, '..', '..', 'test', 'fixtures', 'sample.cpp');
    
    const builder = new GraphBuilder((s: Symbol) => parser.getCallees(s));
    const symbol = new Symbol('main', fixturePath, 14, 'function');
    
    const graph = await builder.build(symbol, 3, 100);
    
    assert.strictEqual(graph.root.symbol.name, 'main');
    assert.ok(graph.totalNodes >= 2);
  });

  test('cache invalidation', async () => {
    const fixturePath = path.join(__dirname, '..', '..', 'test', 'fixtures', 'sample.cpp');
    const symbol = new Symbol('cached_test', fixturePath, 1, 'function');
    
    const provider = CallGraphProvider.getInstance();
    provider.clearCache();
    
    const graph1 = await provider.getCallGraph(symbol, 1);
    const cached = provider.getCached(symbol.id);
    
    assert.ok(cached);
    assert.strictEqual(cached!.root.symbol.name, 'cached_test');
    
    provider.clearCache();
    const afterClear = provider.getCached(symbol.id);
    assert.strictEqual(afterClear, undefined);
  });
});
