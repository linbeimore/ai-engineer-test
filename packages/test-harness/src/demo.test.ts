import { TestHarness, expect } from './index.js';

const harness = new TestHarness({ timeout: 10000, retries: 1 });

// ---- Spec Coding 最佳实践测试 ----

harness.register('加法计算应符合交换律', async () => {
  const a = 3, b = 5;
  expect(a + b).toBe(8);
  expect(b + a).toBe(8);
}, ['spec', 'math']);

harness.register('字符串格式化应保持一致', async () => {
  const template = (name: string) => `Hello, ${name}!`;
  expect(template('World')).toBe('Hello, World!');
  expect(template('MCP')).toBe('Hello, MCP!');
}, ['spec', 'string']);

// ---- Harness Engineer 实践测试 ----

harness.register('超时测试应被正确捕获', async () => {
  await new Promise(resolve => setTimeout(resolve, 100));
  expect(true).toBe(true);
}, ['harness', 'timeout']);

harness.register('异步操作应正确处理', async () => {
  const result = await Promise.resolve({ status: 'ok', data: [1, 2, 3] });
  expect(result.status).toBe('ok');
  expect(result.data).toContain(2);
}, ['harness', 'async']);

harness.register('错误处理应正确捕获异常', async () => {
  try {
    throw new Error('test error');
  } catch (e: any) {
    expect(e.message).toBe('test error');
  }
}, ['harness', 'error']);

harness.register('复杂数据结构应正确比较', async () => {
  const config = { mcpEndpoint: 'stdio', timeout: 30000, retries: 0, parallel: false };
  expect(config.timeout).toBeGreaterThan(0);
  expect(config.mcpEndpoint).toBeDefined();
}, ['harness', 'data']);

// 运行所有测试
harness.run().then(results => {
  const failed = results.filter(r => !r.passed).length;
  process.exit(failed > 0 ? 1 : 0);
});
