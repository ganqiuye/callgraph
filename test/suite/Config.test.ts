import * as assert from 'assert';
import { Config } from '../../src/utils/Config';

suite('Config Tests', () => {
  test('default values', () => {
    const config = Config.getInstance();
    assert.strictEqual(config.defaultDepth, 3);
    assert.strictEqual(config.maxNodes, 100);
    assert.strictEqual(config.preferredParser, 'auto');
    assert.strictEqual(config.showLineNumbers, true);
    assert.strictEqual(config.lspTimeout, 5000);
    assert.strictEqual(config.cacheSize, 1000);
  });

  test('config instance is singleton', () => {
    const c1 = Config.getInstance();
    const c2 = Config.getInstance();
    assert.strictEqual(c1, c2);
  });
});
