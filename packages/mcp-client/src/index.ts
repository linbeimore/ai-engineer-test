import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import type { MCPCapability } from '@ai-engineer-test/shared';

export class MCPTestClient {
  private client: Client;
  private transport: StdioClientTransport | null = null;

  constructor(private serverCommand: string = 'node', private serverArgs: string[] = []) {
    this.client = new Client(
      { name: 'ai-engineer-test-client', version: '1.0.0' },
      { capabilities: {} }
    );
  }

  async connect(): Promise<void> {
    this.transport = new StdioClientTransport({
      command: this.serverCommand,
      args: this.serverArgs,
    });
    await this.client.connect(this.transport);
    console.log('Connected to MCP server');
  }

  async listTools(): Promise<MCPCapability[]> {
    const result = await this.client.listTools();
    return result.tools.map(tool => ({
      id: tool.name,
      name: tool.name,
      inputSchema: tool.inputSchema as Record<string, any>,
    }));
  }

  async callTool(name: string, args: Record<string, any>): Promise<any> {
    const result = await this.client.callTool({ name, arguments: args });
    return result.content;
  }

  async disconnect(): Promise<void> {
    if (this.transport) {
      await this.transport.close();
      console.log('Disconnected from MCP server');
    }
  }
}

// 示例用法
async function main() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);
  const serverPath = resolve(__dirname, '../../mcp-server/dist/index.js');
  console.log('Server path:', serverPath);

  const client = new MCPTestClient('node', [serverPath]);

  try {
    console.log('[1/5] Connecting to MCP server...');
    await client.connect();

    console.log('[2/5] Listing available tools...');
    const tools = await client.listTools();
    console.log('Available tools:', tools.map(t => t.name));

    console.log('[3/5] Calling echo tool...');
    const echoResult = await client.callTool('echo', { message: 'Hello MCP!' });
    console.log('Echo result:', echoResult);

    console.log('[4/5] Calling calculate tool...');
    const calcResult = await client.callTool('calculate', { operation: 'add', a: 10, b: 20 });
    console.log('Calculate result:', calcResult);

    console.log('[5/5] All tool calls completed successfully!');
  } catch (error) {
    console.error('Error during execution:', error);
  } finally {
    await client.disconnect();
  }
}

// 如果直接运行此文件
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(console.error);
}
