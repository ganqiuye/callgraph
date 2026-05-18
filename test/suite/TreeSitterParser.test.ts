import * as assert from 'assert';
import * as path from 'path';
import { TreeSitterParser } from '../../src/parsers/TreeSitterParser';
import { Symbol } from '../../src/models/Symbol';

suite('TreeSitterParser Tests', () => {
  const parser = new TreeSitterParser();

  test('canParse C/C++ files', () => {
    assert.ok(parser.canParse('/test/main.cpp'));
    assert.ok(parser.canParse('/test/main.c'));
    assert.ok(parser.canParse('/test/header.h'));
    assert.ok(!parser.canParse('/test/main.py'));
  });

  test('parse simple function calls', async () => {
    const fixturePath = path.join(__dirname, '..', '..', 'test', 'fixtures', 'sample.cpp');
    const symbol = new Symbol('main', fixturePath, 14, 'function');
    
    const callees = await parser.getCallees(symbol);
    const calleeNames = callees.map(c => c.name);
    
    assert.ok(calleeNames.includes('process_data'));
    assert.ok(calleeNames.includes('helper_b'));
  });

  test('parse nested calls', async () => {
    const fixturePath = path.join(__dirname, '..', '..', 'test', 'fixtures', 'sample.cpp');
    const symbol = new Symbol('process_data', fixturePath, 10, 'function');
    
    const callees = await parser.getCallees(symbol);
    const calleeNames = callees.map(c => c.name);
    
    assert.ok(calleeNames.includes('helper_a'));
    assert.ok(calleeNames.includes('helper_b'));
  });

  test('return empty for unknown function', async () => {
    const fixturePath = path.join(__dirname, '..', '..', 'test', 'fixtures', 'sample.cpp');
    const symbol = new Symbol('nonexistent', fixturePath, 1, 'function');
    
    const callees = await parser.getCallees(symbol);
    assert.strictEqual(callees.length, 0);
  });
});
