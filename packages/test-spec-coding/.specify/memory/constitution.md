# Project Constitution — MCP Test Platform

## 核心原则

### 1. 规范驱动开发 (Spec-Driven Development)
- 所有功能必须先编写 spec，明确输入/输出/边界条件，再进入实现
- spec 是可执行的活文档，随代码演进同步更新
- 每个 MCP 工具必须有完整的 inputSchema 和预期行为描述

### 2. 类型安全优先
- 全面使用 TypeScript strict 模式，禁止 `any` 类型逃逸
- 共享类型定义集中在 `@ai-engineer-test/shared` 包中
- MCP 工具的输入/输出必须有明确的类型约束

### 3. 端到端可验证
- 每个工具调用必须有可断言的期望结果
- 测试覆盖正常路径、边界条件和错误场景
- 所有测试必须可在 CI 中自动运行

### 4. 最小化依赖
- 优先使用 Node.js 内置模块（`node:url`, `node:path`, `node:test`）
- 新增依赖需说明理由，避免依赖膨胀
- 跨平台兼容（Windows/macOS/Linux）是硬性要求

### 5. 可组合性
- 子包之间通过 workspace 协议链接，接口清晰
- 每个包职责单一：client 只管连接与调用，server 只管注册与处理
- 测试工具（test-harness）不侵入业务逻辑

## 开发准则

### 代码风格
- ESM 模块 (`"type": "module"`)，导入时保留 `.js` 后缀
- 使用 `async/await` 而非回调
- 错误使用 `Error` 子类，附带明确消息

### 测试规范
- 使用 Node.js 内置 `node:test` 运行器
- 每个 spec 对应一组测试用例
- 断言使用 `node:assert/strict`

### Git 规范
- 每个 spec 对应一个功能分支（如 `001-mcp-tool-testing`）
- commit message 遵循 Conventional Commits

## 治理

本 constitution 是所有后续 spec、plan、task 的最高优先级指导。
当 spec 与本 constitution 冲突时，以 constitution 为准。
修改 constitution 需要明确记录变更原因。
