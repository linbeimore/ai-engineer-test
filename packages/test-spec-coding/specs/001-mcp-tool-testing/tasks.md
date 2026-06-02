# Tasks: MCP 工具端到端测试

## Phase 1: 测试基础设施 (US-3 连接与工具发现)

### Checkpoint: TestRunner 可用，能连接 server 并列出工具

- [x] **T-1.1**: 创建 TestRunner 类
  - 文件: `src/test-runner.ts`
  - 描述: 封装 MCPTestClient 的创建、connect、disconnect 生命周期
  - 依赖: 无

- [x] **T-1.2**: 实现 echo 工具测试
  - 文件: `src/specs/echo.spec.ts`
  - 描述: 正常消息、空字符串、超长字符串、特殊字符
  - 依赖: T-1.1

- [x] **T-1.3**: 实现 calculate 工具测试
  - 文件: `src/specs/calculate.spec.ts`
  - 描述: 四则运算、除以零、未知运算、浮点精度
  - 依赖: T-1.1

- [x] **T-1.4**: 创建入口文件，聚合导出
  - 文件: `src/index.ts`
  - 描述: 导出 TestRunner 和测试用例
  - 依赖: T-1.1, T-1.2, T-1.3

---
**图例**: [x] = 已完成
