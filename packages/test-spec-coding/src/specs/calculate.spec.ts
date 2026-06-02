import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { TestRunner } from '../test-runner.js';
import type { MCPTestClient } from '@ai-engineer-test/mcp-client';

/**
 * calculate 工具端到端测试
 * Spec: FR-2 / US-2
 */
describe('calculate tool', () => {
  const runner = new TestRunner();
  let client: MCPTestClient;

  before(async () => {
    client = await runner.setup();
  });

  after(async () => {
    await runner.teardown();
  });

  it('AC-1: add 运算返回正确结果', async () => {
    const result = await client.callTool('calculate', { operation: 'add', a: 10, b: 20 });
    assert.equal(result[0].text, 'Result: 30');
  });

  it('AC-2: subtract 运算返回正确结果', async () => {
    const result = await client.callTool('calculate', { operation: 'subtract', a: 50, b: 18 });
    assert.equal(result[0].text, 'Result: 32');
  });

  it('AC-3: multiply 运算返回正确结果', async () => {
    const result = await client.callTool('calculate', { operation: 'multiply', a: 6, b: 7 });
    assert.equal(result[0].text, 'Result: 42');
  });

  it('AC-4: divide 运算返回正确结果', async () => {
    const result = await client.callTool('calculate', { operation: 'divide', a: 100, b: 4 });
    assert.equal(result[0].text, 'Result: 25');
  });

  it('AC-5: 除以零抛出错误', async () => {
    await assert.rejects(
      () => client.callTool('calculate', { operation: 'divide', a: 10, b: 0 }),
      (err: Error) => {
        assert.ok(err.message.includes('Division by zero') || err.message.includes('divide'),
          `Expected division by zero error, got: ${err.message}`);
        return true;
      }
    );
  });

  it('AC-6: 未知运算类型抛出错误', async () => {
    await assert.rejects(
      () => client.callTool('calculate', { operation: 'modulo', a: 10, b: 3 }),
      (err: Error) => {
        assert.ok(err.message.includes('Unknown operation'),
          `Expected unknown operation error, got: ${err.message}`);
        return true;
      }
    );
  });

  it('AC-7: 浮点数运算精度合理', async () => {
    const result = await client.callTool('calculate', { operation: 'add', a: 0.1, b: 0.2 });
    const match = result[0].text.match(/Result: ([\d.]+)/);
    assert.ok(match, 'Should contain a numeric result');
    const value = parseFloat(match[1]);
    assert.ok(Math.abs(value - 0.3) < 1e-10, `Expected ~0.3, got ${value}`);
  });
});
