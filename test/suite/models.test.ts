import * as assert from 'assert';
import { Symbol } from '../../src/models/Symbol';
import { CallGraph, CallGraphNode } from '../../src/models/CallGraph';

suite('Model Tests', () => {
  test('Symbol creation', () => {
    const symbol = new Symbol('main', '/test/main.cpp', 10, 'function');
    assert.strictEqual(symbol.name, 'main');
    assert.strictEqual(symbol.uri, '/test/main.cpp');
    assert.strictEqual(symbol.line, 10);
    assert.strictEqual(symbol.kind, 'function');
    assert.ok(symbol.id);
  });

  test('CallGraphNode with children', () => {
    const symbol = new Symbol('main', '/test/main.cpp', 1, 'function');
    const child = new Symbol('foo', '/test/main.cpp', 5, 'function');
    const node = new CallGraphNode(symbol);
    node.addChild(new CallGraphNode(child));
    
    assert.strictEqual(node.symbol.name, 'main');
    assert.strictEqual(node.children.length, 1);
    assert.strictEqual(node.children[0].symbol.name, 'foo');
  });

  test('CallGraph creation', () => {
    const rootSymbol = new Symbol('main', '/test/main.cpp', 1, 'function');
    const graph = new CallGraph(new CallGraphNode(rootSymbol));
    
    assert.strictEqual(graph.root.symbol.name, 'main');
    assert.strictEqual(graph.depth, 0);
    assert.strictEqual(graph.totalNodes, 1);
  });

  test('CallGraph depth calculation', () => {
    const root = new Symbol('a', '/test/a.cpp', 1, 'function');
    const b = new Symbol('b', '/test/a.cpp', 2, 'function');
    const c = new Symbol('c', '/test/a.cpp', 3, 'function');
    
    const graph = new CallGraph(new CallGraphNode(root));
    const bNode = new CallGraphNode(b);
    const cNode = new CallGraphNode(c);
    bNode.addChild(cNode);
    graph.root.addChild(bNode);
    
    assert.strictEqual(graph.depth, 2);
    assert.strictEqual(graph.totalNodes, 3);
  });
});
