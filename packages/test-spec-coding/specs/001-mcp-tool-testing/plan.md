# Plan: MCP 工具端到端测试

## 技术栈
- TypeScript 5.9.3 + Node.js >=18
- `@modelcontextprotocol/sdk` v1.29.0: MCP 协议实现
- `node:test` + `node:assert/strict`: 内置测试框架（零依赖）
- pnpm monorepo workspace 协议链接

## 架构设计

### 模块划分
```
test-spec-coding/
├── src/
│   ├── index.ts              # 入口，导出测试套件
│   ├── test-runner.ts        # 测试运行器，管理 client-server 生命周期
│   └── specs/
│       ├── echo.spec.ts      # echo 工具测试用例
│       └── calculate.spec.ts # calculate 工具测试用例
└── specs/001-mcp-tool-testing/
    └── spec.md               # 功能规范文档
```

### 数据流
1. `TestRunner` 创建 `MCPTestClient`，通过 stdio 启动 mcp-server 子进程
2. 调用 `client.connect()` 建立 JSON-RPC 通信
3. 各 spec 文件通过 `client.callTool()` 发送工具调用
4. 使用 `assert` 验证返回结果
5. `TestRunner.teardown()` 断开连接并清理子进程

### 关键接口
- `TestRunner.setup()`: 连接 client-server
- `TestRunner.teardown()`: 断开并清理
- `TestRunner.getClient()`: 获取已连接的 client 实例

## 实现细节

### ID-1: TestRunner — 生命周期管理
- **文件**: `src/test-runner.ts`
- **描述**: 封装 client 的创建、连接、断开，供所有测试用例复用
- **关键实现**:
  ```typescript
  export class TestRunner {
    async setup(): Promise<MCPTestClient> { ... }
    async teardown(): Promise<void> { ... }
  }
  ```

### ID-2: echo 工具测试
- **文件**: `src/specs/echo.spec.ts`
- **描述**: 覆盖 FR-1 的所有验收标准
- **测试用例**: 正常消息、空字符串、超长字符串、特殊字符

### ID-3: calculate 工具测试
- **文件**: `src/specs/calculate.spec.ts`
- **描述**: 覆盖 FR-2 的所有验收标准
- **测试用例**: 四则运算、除以零、未知运算、浮点精度

## 技术决策记录

### TD-1: 使用 node:test 而非 Jest/Vitest
- **背景**: 需要选择测试框架
- **选项**: A) node:test  B) Jest  C) Vitest
- **决策**: A) node:test
- **理由**: 遵循 constitution 最小化依赖原则；Node >=18 原生支持；与 ESM 兼容性最佳

### TD-2: server 路径解析策略
- **背景**: 测试需要知道 mcp-server 的 dist 路径
- **选项**: A) 硬编码相对路径  B) 基于 import.meta.url 动态解析  C) 环境变量
- **决策**: B) 动态解析
- **理由**: 跨平台兼容，不依赖 cwd，遵循已验证的路径标准化模式

## 风险与缓解
| 风险 | 影响 | 概率 | 缓解措施 |
|------|------|------|----------|
| server 进程未正确退出 | 测试挂起 | 中 | teardown 中强制 kill 子进程 |
| stdio 缓冲区阻塞 | 超时 | 低 | 设置合理超时（5s） |
| Windows 路径分隔符 | 路径解析失败 | 高 | 使用 path.resolve + pathToFileURL |
