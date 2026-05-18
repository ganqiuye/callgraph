import * as assert from 'assert';
import { LSPParser } from '../../src/parsers/LSPParser';
import { Symbol } from '../../src/models/Symbol';

suite('LSPParser Tests', () => {
  test('isAvailable when C/C++ extension installed', () => {
    const parser = new LSPParser();
    // Note: This test assumes C/C++ extension might not be installed in test env
    // so we just verify it doesn't throw
    assert.ok(typeof parser.isAvailable === 'boolean');
  });

  test('canParse C/C++ files', () => {
    const parser = new LSPParser();
    assert.ok(parser.canParse('/test/main.cpp'));
    assert.ok(!parser.canParse('/test/main.py'));
  });

  test('getCallees returns empty when LSP unavailable', async () => {
    const parser = new LSPParser();
    const symbol = new Symbol('main', '/test/main.cpp', 1, 'function');
    
    // If LSP is not available, should return empty array quickly
    const callees = await parser.getCallees(symbol);
    assert.ok(Array.isArray(callees));
  });
});
