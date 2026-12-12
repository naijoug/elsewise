# 001 · 从语言选择到代码对照

2026-12-12 · 基线 `main@2bd8485` · [调研总览](../research/README.md)

## 目标与判断

读者已经会 JavaScript，想用 Python 筛选偶数。成功标准是只选一次这两门语言，打开“数组过滤”就能按顺序看到两列，发给同事也能重现，并能说明结果是否改动原集合。基线目录有 52 项，JS 与 Python 共同收录 32 项，其中泛型有一侧标为不适用。所有计数从当前目录计算。

| 借鉴对象 | 解决的问题 | 本轮决定 |
| --- | --- | --- |
| [Code Thesaurus](../research/007-code-thesaurus.md)、[LangShift](../research/004-langshift.md) | 已知语言和目标语言影响阅读顺序 | 复用语言筛选，增加第二语言和交换顺序，优先做 |
| [Hyperpolymorph](../research/011-hyperpolymorph.md)、[Hyperpolyglot](../research/005-hyperpolyglot.md) | 切题后丢失对照对象 | 保留选列与缺失提示，沿用完整代码卡片 |
| [Programming-Idioms](../research/009-programming-idioms.md)、[RosettaGit](../research/008-rosettagit.md) | 同名操作可能有不同副作用 | 先用映射和过滤两题展示结果约定 |
| [QuickSnip](../research/006-quicksnip.md)、[Coding Cheat Sheet](../research/012-coding-cheat-sheet.md) | 核查文档容易被理解成执行通过 | 就近标出执行范围，保留逐来源核查日期和静态输出 |

## 实施顺序与验收

### 1. 目录按两门语言筛选

- [x] 改动 [KnowledgeCatalog](../../v2/src/components/KnowledgeCatalog.tsx) 和 [CollectionPage](../../v2/src/templates/CollectionPage.astro)。首页、统一目录和收藏页保留单语言入口，选定首门后可选第二门。语言详情以当前语言为首门，继续兼容原有第二语言筛选。
- [x] 普通目录保留 `language`，用 `with` 指定第二门。两门均收录才计入，和搜索、章节、收藏取交集。显示共同主题数，并区分“不适用”和未收录。交换两门时结果集合不变。重置、刷新、后退、切换中英文后状态可预测。
- [x] 只向摘要增加必要的状态标识，继续按需获取代码索引。首屏不发送完整实现。

### 2. 详情与分享链接

- [x] 目录链接按选择顺序写入 `compare=javascript,python`。在 [DetailControls](../../v2/src/components/DetailControls.tsx) 校验、去重、按顺序显示。明确指定的组合优先于本地偏好，打开链接不写入偏好。普通详情保留原来的默认选择和存储行为。
- [x] 用户手动增减后更新对照地址，至少保留一列。切换界面语言、阅读同章或相关主题保留组合。主题缺少所选语言时说明缺项，全部缺失时显示可用示例。无效参数安全回退。恢复默认清除显式组合。
- [x] 复核中文及英文、窄屏、键盘操作、无脚本静态内容。用已有 Rust 偏好的浏览器和空白浏览器打开同一链接，确认首两列顺序相同。

### 3. 说明结果与证据

- [x] 在[习语详情](../../v2/src/templates/IdiomPage.astro)为数组映射和过滤补充中英文阅读提示，明确示例输入、输出、顺序和副作用，说明 PHP 索引和 Rust 所有权差异。提示基于既有快照，不改写源习语或代码。
- [x] 在[文档详情](../../v2/src/templates/DocumentPage.astro)和习语代码旁注明站内未执行。原有来源日期、适用性、静态输出分别保留，不推断测试成功。

## 验证与交付

- [x] Node 22 下运行 `npm run test:v2`、相关 ESLint、Prettier 与 `tsc --noEmit -p v2/tsconfig.json`。用 `npm --prefix v2 run build` 构建已有数据，避免同步器改写快照。
- [x] 用 `npm run test:e2e` 验证静态产物的桌面及移动端路径。新增测试覆盖组合筛选、深链、语言切换、缺项、证据及返回。检查实际页面的布局和可见顺序，记录结果。
- [x] 更新[架构说明](../ARCHITECTURE.md)，保留调研的历史基线。若回退，可撤销本轮组件、模板及样式变更，旧站忽略新增参数，无需迁移存储。

## 实施结果

2026-12-12 在本地 `main@2bd8485` 加本轮工作区改动验证。只改动生产应用、相关测试与文档，沿用已提交的 JSON 数据。手动复核可从 `/?language=javascript&with=python` 进入数组过滤，或直接打开 `/idiom/array-filter/?compare=javascript,python`。

| 检查 | 结果 |
| --- | --- |
| 静态检查与构建 | Node 22.23.4，受影响的 TS、TSX 通过 ESLint，相关样式和 TS、TSX 通过 Prettier，v2 类型检查通过，Astro 构建 142 页 |
| 单元与组件 | 初次并发运行有超时及后续失败，改用 `npm run test:v2 -- --maxWorkers=2 --testTimeout=20000` 后 18 个文件、143 项全部通过 |
| 浏览器 | Chromium 桌面和 Pixel 7 模拟，根路径 `http://127.0.0.1:4176/`。运行 `npm run test:e2e -- --timeout=120000` 通过 68 项，4 项批量检查超时。相同构建以 `npm run test:e2e -- --last-failed --workers=1` 重跑 4 项全部通过 |
| 新增场景 | 核对 375 和 1280 像素宽度的目录与详情，JS 与 Python 共同收录 32 项。交换顺序后，带 Rust 偏好和空白浏览器均先显示 Python。通过同章链接可恢复先前未收录的 Go 列 |

未执行第三方代码或习语示例，未上线。站点子路径仅验证了链接处理函数，未做子路径部署验收。真实用户是否减少重选仍需观察。

## 合入发布基线

发布前对齐 `main@2b84493`，保留远端新增的 Unicode 字符串主题及输入法测试。新增主题同时收录 JavaScript、TypeScript、Python 和 Go，目录增至 53 项，JavaScript 与 Python 的交集为 33 项。上文 52 项及 32 个共同主题是初次验收数据，调研和验收记录按当时提交保留。

## 暂缓与复评条件

- 多行速查表、别名搜索和独立课程需要验证用户在跨题浏览、搜索和连续学习上的实际困难。先观察查找指定两列所需的操作次数和重选次数。
- 离线包、卡片复习和远程运行各有独立的缓存、学习状态和运行环境成本。若未来引入测试，先建立按语言、版本、用例和时间记录结果的机制，再显示通过标记。本轮不引入账户、第三方服务或数据采集。
