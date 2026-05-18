import * as assert from 'assert';
import { LRUCache } from '../../src/utils/Cache';
import { Symbol } from '../../src/models/Symbol';
import { CallGraph, CallGraphNode } from '../../src/models/CallGraph';

suite('LRUCache Tests', () => {
  test('basic get/set', () => {
    const cache = new LRUCache<string, string>(2);
    cache.set('a', 'value-a');
    assert.strictEqual(cache.get('a'), 'value-a');
  });

  test('eviction on capacity', () => {
    const cache = new LRUCache<string, string>(2);
    cache.set('a', '1');
    cache.set('b', '2');
    cache.set('c', '3');
    
    assert.strictEqual(cache.get('a'), undefined);
    assert.strictEqual(cache.get('b'), '2');
    assert.strictEqual(cache.get('c'), '3');
  });

  test('LRU order update on get', () => {
    const cache = new LRUCache<string, string>(2);
    cache.set('a', '1');
    cache.set('b', '2');
    cache.get('a'); // update order
    cache.set('c', '3');
    
    assert.strictEqual(cache.get('a'), '1');
    assert.strictEqual(cache.get('b'), undefined);
  });

  test('has method', () => {
    const cache = new LRUCache<string, string>(2);
    cache.set('a', '1');
    assert.ok(cache.has('a'));
    assert.ok(!cache.has('b'));
  });

  test('clear method', () => {
    const cache = new LRUCache<string, string>(2);
    cache.set('a', '1');
    cache.clear();
    assert.strictEqual(cache.get('a'), undefined);
    assert.strictEqual(cache.size, 0);
  });

  test('with CallGraph objects', () => {
    const cache = new LRUCache<string, CallGraph>(2);
    const symbol = new Symbol('main', '/test/main.cpp', 1, 'function');
    const graph = new CallGraph(new CallGraphNode(symbol));
    
    cache.set('main', graph);
    const retrieved = cache.get('main');
    assert.ok(retrieved);
    assert.strictEqual(retrieved!.root.symbol.name, 'main');
  });
});
