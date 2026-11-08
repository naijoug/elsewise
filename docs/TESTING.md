# 验证指南

生产应用位于 `v2/`，由 Astro 生成静态页面，React 岛处理交互；根目录 `src/` 保留共享层与旧实现回归。
`npm run pre-deploy` 是完整生产验证入口。CI 与 Pages 还执行 Chromium 桌面/移动端测试。
本地按改动范围选择检查；发布时遵守用户要求的完整验收范围。
检查通过后，仅在新改动、失败或未解决疑点出现时重复或扩大范围。

## 按改动选择检查

| 改动 | 本地检查与完成证据 |
| --- | --- |
| 纯文档 | 核对链接、命令、路径及与代码的一致性；无需为文字修改运行全套测试 |
| 搜索、筛选、存储逻辑 | 受影响测试、相关 lint；涉及类型边界时执行 TypeScript 检查 |
| UI 交互 | 相关组件/页面测试；布局、焦点或响应式变化时检查实际页面 |
| 内容数据 | 先确认权威源与写权限；旧习语在授权的 handbook YAML 中修改并同步，新文档在本仓权威 JSON 中维护；核对来源、差异与展示，见[数据指南](DATA_FORMAT.md) |
| 同步器 | `npm run test:run -- scripts/syncTechCards.test.mjs`；覆盖成功和失败路径 |
| 构建、部署、依赖、公共配置 | `npm run pre-deploy`；HTTP 脚本先跑 `scripts/verification.test.mjs`，再用获准的测试环境执行真实 HTTP/浏览器检查 |

常用的局部检查示例：

```bash
npm run test:run -- src/utils/filters.test.ts
npm run test:run -- src/components/SearchResultSummary.test.tsx
npm exec -- eslint src/utils/filters.ts
npm exec -- prettier --check src/utils/filters.ts
npm exec -- tsc -b
```

## 验证入口

以下命令是按需要选择的入口，不是要求依次执行的清单。

| 命令 | 范围与副作用 |
| --- | --- |
| `npm run test:run` | 根目录 Vitest：共享层、构建脚本与旧实现；不包含 `v2/` |
| `npm run test:shared` | 共享层与构建验证测试（存储兼容、内容模式、同步器、构建验证） |
| `npm run test:legacy` | 旧 SPA 组件、页面与 Hook 回归测试 |
| `npm run test:v2` | `v2/` 生产应用与 React 岛单元测试 |
| `npm run validate` | lint → 格式 → 根目录 Vitest → v2 Vitest → 数据同步 → 两套 TypeScript 检查 → Astro 静态构建 |
| `npm run pre-deploy` | Node 版本检查 → production 环境的 validate → 构建产物检查，只构建一次 |
| `npm run verify-build` | 检查已有 dist 的 manifest、双语静态路由、HTML/JS/CSS、搜索索引字段及数量；不重新构建 |
| `npm run test:all` | 仅根路径：pre-deploy → 启动静态测试服务器（4173）→ HTTP 冒烟 → 关闭本次进程；不运行浏览器 |
| `npm run test:smoke` | 检查已运行的 HTTP 服务，默认 `http://127.0.0.1:4173`；可传入含部署前缀的 URL |
| `npm run test:e2e` | Playwright 对已有 dist 执行 Chromium 桌面/移动端端到端测试，自动启停本地测试服务器 |

build 可能重写 `src/data/idioms.json`；确认生成差异属于当前任务。源仓库缺失时会回退，
所以 validate 通过也不能证明数据已经更新。详见[数据同步边界](DATA_FORMAT.md#来源与同步边界)。

## 测试能力的边界

- 单元与组件测试使用 Vitest、jsdom 和 React DOM；复用 [renderComponent.tsx](../src/test/renderComponent.tsx)，未引入 React Testing Library。
- 同步器测试使用临时目录和自建 fixture，并在结束后清理，不改真实 handbook。
- HTTP 冒烟脚本请求 6 个固定页面、搜索索引与发布 manifest，检查中/英文首页标题及未知路径的 404。它不遍历资源、校验 JSON 内容或执行浏览器交互，不能证明搜索、收藏和语言切换正确。
- 当前是静态多页路由：已生成页面返回 200，目录缺少尾斜杠时测试服务器返回 301，未知路径返回独立 404 页面。不能用首页覆盖 `404.html` 或将全部路径重写为 200。测试服务器与 CI 不能替代上线后的真实域名验收。
- Playwright 测试覆盖生产启动、资源加载、搜索筛选、全部在用语言的高亮、收藏及语言偏好持久化、导航/深链接刷新、损坏偏好和搜索索引失败重试；还针对同一测试服务器执行 HTTP 冒烟脚本。CI 测根路径，Pages 发布前测实际部署前缀。
- 当前未配置覆盖率 provider 或覆盖率门槛；不宣称 80% 覆盖率。保留的 `test:coverage` 命令需要先安装与 Vitest 版本匹配的 provider 才能使用，不属于当前门禁。
- WCAG 达标和性能目标需要对应测量，不能从单元测试、HTTP 响应时间或构建体积推断。

## 结果记录

交付时说明执行的命令、通过/失败情况和没有验证的部分。区分既有失败与本次改动导致的失败。
浏览器、性能或可访问性报告应记录提交、日期、环境、目标 URL/页面和结果。
文档中的旧测试数量和构建大小只代表记录时的状态，不要求每次改动刷新历史记录。
CI 截图、独立云浏览器交互验收与线上验收是不同证据。没有执行的步骤标注未执行，不用另一项通过代替。
`build-manifest.json` 用于核对产物提交；PR 的合并测试提交与分支 head 可能不同，见[发布身份](DEPLOYMENT.md#发布身份与静态产物)。

## 生产浏览器验收

首次安装浏览器：`npx playwright install chromium`（Linux CI 使用 `--with-deps`）。
先执行一次 `npm run pre-deploy`，再执行 `npm run test:e2e`；后者只验证已有 dist，不重新构建。
子路径部署在这两个命令前均设置同一个 `GHP_BASE=/elsewise/`；Pages 的完整示例见部署指南。
测试端口为 127.0.0.1:4176，不复用其他进程。失败截图和 trace 保存在被 Git 忽略的 `test-results/`。
`test:smoke` 保持 HTTP 检查用途；旧的 `test:e2e -- URL` 用法应改为 `test:smoke -- URL`。
