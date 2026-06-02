# Spec: MCP 工具端到端测试

## 概述

定义 MCP server 注册的每个工具的端到端测试规范，确保 client-server 通信、工具调用、结果验证的全链路正确性。

## 背景与动机

当前 mcp-server 注册了 `echo` 和 `calculate` 两个工具，但缺少系统化的测试规范。需要：

- 对每个工具的正常路径、边界条件、错误场景进行全覆盖
- 验证 MCP 协议层的通信可靠性
- 为后续新增工具提供测试模板

## 用户故事

### US-1: 测试 echo 工具

**作为** 测试工程师，
**我希望** 对 echo 工具进行全面的端到端测试，
**以便** 确认它在各种输入条件下都能正确返回消息。

**验收标准：**

- [X] AC-1: 正常字符串输入返回 `Echo: {message}` 格式
- [X] AC-2: 空字符串输入应返回 `Echo: `
- [X] AC-3: 超长字符串（>1000字符）正常处理
- [X] AC-4: 特殊字符（emoji、中文、换行符）正确处理

### US-2: 测试 calculate 工具

**作为** 测试工程师，
**我希望** 对 calculate 工具进行全面的端到端测试，
**以便** 确认所有数学运算在各种输入下结果正确。

**验收标准：**

- [X] AC-1: add 运算返回正确结果
- [X] AC-2: subtract 运算返回正确结果
- [X] AC-3: multiply 运算返回正确结果
- [X] AC-4: divide 运算返回正确结果
- [X] AC-5: 除以零抛出错误
- [X] AC-6: 未知运算类型抛出错误
- [X] AC-7: 浮点数运算精度合理

### US-3: 测试连接与工具发现

**作为** 测试工程师，
**我希望** 验证 client 连接 server 后能正确发现所有注册的工具，
**以便** 确认 MCP 协议的工具注册/发现机制工作正常。

**验收标准：**

- [X] AC-1: 连接后 listTools 返回的工具数量正确
- [X] AC-2: 每个工具的 name 和 inputSchema 完整
- [X] AC-3: 断开连接后再次调用应抛出错误

## 功能需求

### FR-1: echo 工具测试

- **输入**: `{ message: string }`
- **处理**: 通过 MCP client 调用 server 端 echo 工具
- **输出**: `[{ type: 'text', text: 'Echo: {message}' }]`
- **边界条件**: 空字符串、超长字符串、特殊字符
- **错误处理**: message 字段缺失时的行为

### FR-2: calculate 工具测试

- **输入**: `{ operation: 'add'|'subtract'|'multiply'|'divide', a: number, b: number }`
- **处理**: 通过 MCP client 调用 server 端 calculate 工具
- **输出**: `[{ type: 'text', text: 'Result: {number}' }]`
- **边界条件**: 除以零、浮点精度、大数运算、未知 operation
- **错误处理**: 无效参数类型、缺失字段

### FR-3: 连接生命周期测试

- **输入**: MCPTestClient 实例
- **处理**: connect → listTools → callTool → disconnect
- **输出**: 各阶段状态正确
- **边界条件**: 重复连接/断开
- **错误处理**: server 不存在时的连接错误

## 非功能需求

- 性能: 单次工具调用应在 2 秒内完成
- 兼容性: 测试需在 Windows/macOS/Linux 上均可运行

## 依赖

- `@ai-engineer-test/mcp-client`: MCP 客户端连接
- `@ai-engineer-test/mcp-server`: MCP 服务端（作为 stdio 子进程启动）
- `@ai-engineer-test/shared`: 共享类型定义
- `node:test`: 测试运行器
- `node:assert/strict`: 断言库

## 开放问题

（已全部解决）

## Review & Acceptance Checklist

- [X] 所有用户故事有明确的验收标准
- [X] 功能需求覆盖正常路径和错误路径
- [X] 边界条件已识别并记录
- [X] 与 constitution 原则一致
- [X] 无未解决的开放问题
