import { MCPTestClient } from '@ai-engineer-test/mcp-client';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

/**
 * TestRunner — 管理 MCP client-server 的生命周期
 * 供所有测试用例复用，避免每个测试重复创建/销毁连接
 */
export class TestRunner {
  private client: MCPTestClient | null = null;
  private serverPath: string;

  constructor(serverPath?: string) {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    this.serverPath = serverPath ?? resolve(__dirname, '../../mcp-server/dist/index.js');
  }

  /**
   * 创建并连接 MCP client，返回 client 实例供测试使用
   */
  async setup(): Promise<MCPTestClient> {
    this.client = new MCPTestClient('node', [this.serverPath]);
    await this.client.connect();
    return this.client;
  }

  /**
   * 断开连接并清理资源
   */
  async teardown(): Promise<void> {
    if (this.client) {
      await this.client.disconnect();
      this.client = null;
    }
  }

  /**
   * 获取当前已连接的 client（未 setup 时抛出错误）
   */
  getClient(): MCPTestClient {
    if (!this.client) {
      throw new Error('TestRunner not initialized. Call setup() first.');
    }
    return this.client;
  }
}
