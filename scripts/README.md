# 构建与验证脚本

从仓库根目录运行以下命令。环境使用 Node 22.x（最低 22.12.0）。

| 入口 | 行为 |
| --- | --- |
| `npm run sync:tech-cards` | 校验 handbook YAML、转换 ready 实现、合并旧条目并写入习语快照 |
| `npm run pre-deploy` | 版本检查 → production validate → 产物检查；一次构建，失败即停止并输出原因 |
| `npm run verify-build` | 检查 dist 的 manifest、双语路由产物、HTML/JS/CSS、搜索索引字段及数量 |
| `npm run test:smoke` | 对运行中的服务进行 HTTP 冒烟检查，默认 127.0.0.1:4173 |
| `npm run test:e2e` | Playwright 桌面/移动端验收已有 dist；serve-build.mjs 提供静态路由 200、目录尾斜杠 301 与独立 404 |
| `npm run test:all` | 仅根路径：pre-deploy → 静态测试服务器 → HTTP 检查 → 清理本次进程；不执行浏览器 |

完整验证范围和能力边界见[验证指南](../docs/TESTING.md)。这些入口按需选择，不要重复串联。
所有验证脚本以非零退出码表示检查失败。这些脚本不检查部署平台的安全响应头。

## 数据同步

源目录默认 `../books/tech-cards-handbook`，可通过 `TECH_CARDS_HANDBOOK_DIR` 指定绝对路径。
缺失源目录时允许沿用已提交快照，构建成功不代表内容已同步。
合并规则、YAML 例子与删除边界见[数据文档](../docs/DATA_FORMAT.md)。

## 检查已运行的服务

```bash
npm run test:smoke -- http://localhost:4173
```

URL 可以包含部署前缀，例如 `https://naijoug.github.io/elsewise/`；必须与目标产物一致。
HTTP 脚本请求固定页面、搜索索引与发布 manifest，检查中/英文首页标题及未知路径的真实 404。
它不运行浏览器、不遍历 JS/CSS、不校验索引或 manifest 字段，也不能验证搜索、收藏等交互。
静态已知路由应返回 200，未知路由应返回独立 404，不使用 SPA 首页 rewrite。
`test:all` 只支持根路径构建，自动清理其在 127.0.0.1:4173 启动的测试进程；
不终止其他会话的服务器，端口占用时失败并显示日志。

## 修改脚本

命令契约维护在 package.json，CI 与本地尽量复用入口。
涉及流程变更时验证失败会停止、错误日志可见、不会使用过期产物，以及资源缺失确实报错。
`npm run test:run -- scripts/verification.test.mjs` 包含 HTTP 命令的 stubbed curl 回归，不联网或启动服务器；它不是实际 HTTP 验收。
`npm run test:e2e` 则在同一已启动测试服务器上运行真实 HTTP 冒烟脚本。
不把 JSON 可解析或 HTTP 200 描述为字段完整、浏览器功能正确或正式环境达标。

浏览器测试需先执行 `npx playwright install chromium`。构建和测试使用一致的 `GHP_BASE`，
例如 `GHP_BASE=/elsewise/ npm run test:e2e`；它自动启停 127.0.0.1:4176 的测试服务器。
服务器仅供测试，不作为生产托管方案。Pages 工作流在上传最终产物前运行浏览器门禁。
