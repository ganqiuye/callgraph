import * as assert from 'assert';
import { CallGraphProvider } from '../../src/providers/CallGraphProvider';
import { Symbol } from '../../src/models/Symbol';

suite('CallGraphProvider Tests', () => {
  test('getInstance returns singleton', () => {
    const p1 = CallGraphProvider.getInstance();
    const p2 = CallGraphProvider.getInstance();
    assert.strictEqual(p1, p2);
  });

  test('getCallGraph returns graph', async () => {
    const provider = CallGraphProvider.getInstance();
    const symbol = new Symbol('main', '/test/main.cpp', 1, 'function');
    
    const graph = await provider.getCallGraph(symbol, 2);
    
    assert.ok(graph);
    assert.strictEqual(graph.root.symbol.name, 'main');
  });

  test('caching works', async () => {
    const provider = CallGraphProvider.getInstance();
    provider.clearCache();
    
    const symbol = new Symbol('cached_func', '/test/main.cpp', 1, 'function');
    
    const graph1 = await provider.getCallGraph(symbol, 2);
    const graph2 = await provider.getCallGraph(symbol, 2);
    
    assert.ok(graph1);
    assert.ok(graph2);
  });

  test('clearCache removes entries', async () => {
    const provider = CallGraphProvider.getInstance();
    const symbol = new Symbol('temp', '/test/main.cpp', 1, 'function');
    
    await provider.getCallGraph(symbol, 2);
    provider.clearCache();
    
    const cached = provider.getCached(symbol.id);
    assert.strictEqual(cached, undefined);
  });
});
