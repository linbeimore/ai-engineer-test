export interface MCPSpec {
  name: string;
  description: string;
  version: string;
  capabilities: MCPCapability[];
}

export interface MCPCapability {
  id: string;
  name: string;
  inputSchema: Record<string, any>;
  outputSchema?: Record<string, any>;
}

export interface TestResult {
  testId: string;
  passed: boolean;
  duration: number;
  error?: string;
  timestamp: Date;
}

export interface HarnessConfig {
  mcpEndpoint: string;
  timeout: number;
  retries: number;
  parallel: boolean;
}

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
