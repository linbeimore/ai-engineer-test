import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { TestRunner } from '../test-runner.js';
import type { MCPTestClient } from '@ai-engineer-test/mcp-client';

/**
 * echo 工具端到端测试
 * Spec: FR-1 / US-1
 */
describe('echo tool', () => {
  const runner = new TestRunner();
  let client: MCPTestClient;

  before(async () => {
    client = await runner.setup();
  });

  after(async () => {
    await runner.teardown();
  });

  it('AC-1: 正常字符串输入返回 Echo: {message} 格式', async () => {
    const result = await client.callTool('echo', { message: 'Hello MCP!' });
    assert.ok(Array.isArray(result), 'result should be an array');
    assert.equal(result.length, 1);
    assert.equal(result[0].type, 'text');
    assert.equal(result[0].text, 'Echo: Hello MCP!');
  });

  it('AC-2: 空字符串输入返回 Echo: ', async () => {
    const result = await client.callTool('echo', { message: '' });
    assert.ok(Array.isArray(result));
    assert.equal(result[0].text, 'Echo: ');
  });

  it('AC-3: 超长字符串（>1000字符）正常处理', async () => {
    const longMessage = 'A'.repeat(1500);
    const result = await client.callTool('echo', { message: longMessage });
    assert.equal(result[0].text, `Echo: ${longMessage}`);
  });

  it('AC-4: 特殊字符（emoji、中文、换行符）正确处理', async () => {
    const specialChars = '你好🌍\n\tWorld!';
    const result = await client.callTool('echo', { message: specialChars });
    assert.equal(result[0].text, `Echo: ${specialChars}`);
  });
});
