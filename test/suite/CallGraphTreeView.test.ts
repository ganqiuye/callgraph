import * as assert from 'assert';
import { CallGraphTreeDataProvider, CallGraphTreeItem } from '../../src/views/CallGraphTreeView';
import { Symbol } from '../../src/models/Symbol';
import { CallGraph, CallGraphNode } from '../../src/models/CallGraph';

suite('CallGraphTreeView Tests', () => {
  test('TreeItem creation', () => {
    const symbol = new Symbol('main', '/test/main.cpp', 1, 'function');
    const item = new CallGraphTreeItem(symbol);
    
    assert.strictEqual(item.label, 'main');
    assert.strictEqual(item.collapsibleState, 0); // None
    assert.ok(item.command);
    assert.strictEqual(item.command?.command, 'callgraph.goToDefinition');
  });

  test('TreeItem with children is expandable', () => {
    const symbol = new Symbol('main', '/test/main.cpp', 1, 'function');
    const child = new Symbol('foo', '/test/main.cpp', 2, 'function');
    const node = new CallGraphNode(symbol);
    node.addChild(new CallGraphNode(child));
    
    const item = new CallGraphTreeItem(symbol, node);
    assert.strictEqual(item.collapsibleState, 1); // Collapsed
  });

  test('TreeDataProvider returns root items', async () => {
    const provider = new CallGraphTreeDataProvider();
    const symbol = new Symbol('main', '/test/main.cpp', 1, 'function');
    const graph = new CallGraph(new CallGraphNode(symbol));
    
    provider.setGraph(graph);
    const children = await provider.getChildren();
    
    assert.strictEqual(children.length, 1);
    assert.strictEqual(children[0].label, 'main');
  });

  test('TreeDataProvider returns children of node', async () => {
    const provider = new CallGraphTreeDataProvider();
    const root = new Symbol('main', '/test/main.cpp', 1, 'function');
    const child = new Symbol('foo', '/test/main.cpp', 2, 'function');
    const node = new CallGraphNode(root);
    node.addChild(new CallGraphNode(child));
    const graph = new CallGraph(node);
    
    provider.setGraph(graph);
    const rootItem = (await provider.getChildren())[0];
    const children = await provider.getChildren(rootItem);
    
    assert.strictEqual(children.length, 1);
    assert.strictEqual(children[0].label, 'foo');
  });
});
