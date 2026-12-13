# 基础字符串对照增补（2026-11-05）

当前统一目录包含 53 个知识点（33 篇本仓文档与 21 个旧习语，闭包合并为一个知识点）。`string-length` 归入基础语法，沿用 Astro 静态正文、React 摘要岛、延迟搜索索引与共享学习/收藏键。下列带日期的数量为历史记录，当前数量以构建清单为准。

# 统一知识目录（2026-10-28）

生产首页以 `v2/src/lib/knowledge.ts` 的课程映射统一展示所有本仓文档与旧习语：基础语法、函数、集合、类型、对象、错误、并发、文件、数据格式、网络。映射不改写任何原始正文或外部生成快照。52 个知识点对应 32 篇文档与 21 个旧习语；闭包只占一个目录项，旧有状态示例仍有独立深链。

`knowledge.ts` 的 `chapters` 是唯一知识点登记表；`localized-content.ts` 只处理语言内容，不再维护旧 `modules` 或重复校验分组。课程校验仍拒绝漏登、重复和未知条目；章节顺序、路由、收藏 ID 与闭包别名保持不变。原始文档 JSON 及合并英文覆盖后的文档均通过 `feature-content.ts` 的 `validateFeatures` 校验；具体字段与新增流程见 [数据格式](DATA_FORMAT.md#扩展本仓知识点与校验2026-11-05)。

首页、语言详情与收藏使用同一个摘要目录岛。搜索、速查表和自测按需加载 `knowledge-index.json` 中的代码与实现说明；原索引和旧详情路由保留兼容。章节、语言、收藏筛选和搜索词保存在 URL 中，返回、刷新及切换界面语言保留筛选。详情页的折叠目录列出各章，并在当前章节下显示主题链接。

主题头图按知识点选择本地 WebP，闭包的两条深链共享配图。主页使用独立的 `topics/hello-world.webp` 和 `topics/hello-world-light.webp`，展示 `print("Hello World!");`，随明暗主题切换，不再复用变量插图；窄屏时将完整配图置于标题与统计下方，避免裁切代码。主题插图可通过 `topics/<id>-light.webp` / `topics/<id>-dark.webp` 覆盖对应主题，缺省回退到共享插图。头图底部渐隐。语言标签与主题偏好保存在浏览器；在窄屏上，对照区可横向滚动，各语言保留完整代码、复制入口和来源。

`knowledge-identity.ts` 将 `closure` 与 `feature:closures` 视为同一学习/收藏知识点：任一旧键即可命中，取消时同时去除别名，读取不重写存储且保留未知 ID。其余近似概念（常量与不可变性、事件与观察者等）不强行合并。文档目录不是完整语言手册；收录数量不等于语言支持能力。

## 按语言检索与连续阅读（2026-12-12）

[第三轮计划](plans/003-comparison-study.md)沿用 53 个主题和原有收藏、学习键。两种界面的 `knowledge-index.json` 采用逐语言示例数组，替代拼接所有语言的旧 `text`。索引按需加载，三种模式共用同一份数据。无有效索引时仍可按标题、别名和摘要查询。静态正文不依赖索引。发布时应一同更新页面和索引。

- [搜索](../v2/src/lib/topic-search.ts)按当前语言范围匹配实现，先找代码再找说明。结果行的示例链接定位到语言标题。闭包的有状态示例标记为补充内容，保留独立深链。
- 目录中的 `view=sheet` 需要两门语言，`view=review` 还需要在收藏范围内。切换入口、语言及查询不改变已存学习记录。目录进度按可见主题计数，继续阅读指向当前列表中尚未学会的第一项。
- [详情底部导航](../v2/src/components/StudyNavigation.tsx)从语言控件获取有序语言，优先采用显式组合，无显式组合则用当前显示列。按完整课程的共同收录顺序前后移动，不继承目录搜索、章节和收藏条件。闭包只计一次。当前主题不属于显式交集时，保留原有缺项提示，不展示虚假位置。
- [收藏自测和速查](../v2/src/components/StudyTools.tsx)使用主示例。自测排除机制不适用、未收录或代码为空的行。切换题目后隐藏目标语言，显示答案不自动标记学会。打印时展开示例，关闭打印后恢复。离线导出只包含当前表格和样式，移除站内链接，不包含偏好、进度或可执行脚本。

## 搜索排序与窄屏阅读（2026-12-12）

[搜索逻辑](../v2/src/lib/topic-search.ts)只在用户输入非空查询时排序。精确标题、完整别名、标题子串、摘要、目录信息、代码或说明依次匹配，同级沿用课程顺序。搜索时跨章节显示一份结果，清空后恢复分章浏览。别名按知识点 ID 维护，两个界面语言共用；别名只匹配整个查询，忽略首尾空白和大小写，保留 API 标点。

[目录组件](../v2/src/components/KnowledgeCatalog.tsx)先按语言和收藏限定范围，按章节统计匹配项，再应用当前章节。连续输入共用尚未完成的索引请求，加载后通过主题 ID 查找全文。索引失败时仍可按标题、别名和摘要查找。无结果时可以仅清除搜索词，或查看其他章节的匹配项，保留语言组合和收藏条件。

[对照控件](../v2/src/components/DetailControls.tsx)将跳转和移除分开。点击语言名定位到该列标题，点击相邻的 × 移除该列。原有选择器仍可增减语言。窄屏通过 [CSS](../v2/src/reading-theme.css) 自动折行，保留整组代码的横向切换，复制仍读取原始文本。

## 语言对照与链接（2026-12-12）

[实施计划](plans/001-language-comparison.md)记录了取舍和验收步骤。目录沿用 `language`，可用 `with` 加第二门，例如 `/?language=javascript&with=python`。在语言详情中，路径固定第一门，`/language/javascript/?language=python` 表示相同组合。交集计数只表示共同收录。摘要中的 `notApplicable` 列出明确不适用的语言，供目录单独提示。章节计数跟随语言、搜索与收藏条件。

选定两门后，详情链接携带有序的 `compare`，例如 `/idiom/array-filter/?compare=javascript,python`。单语言筛选继续使用普通详情链接。[参数处理](../v2/src/lib/comparison.ts)忽略未知语言和重复项。[详情控件](../v2/src/components/DetailControls.tsx)优先使用链接选列，读取时保留本地偏好，手动增减时同步地址与偏好。没有有效参数时使用原有偏好或默认语言。未收录的列暂时隐藏并提示，全部缺失时显示默认示例。切换界面语言、同章主题或相关阅读时传递显式选择。恰好两门时，从详情的章节链接或折叠目录返回也能继续按两门筛选。

详情逐段标注站内未执行。来源日期只表示资料核查，静态输出仅展示预期结果。数组映射和过滤的双语提示独立于习语快照，若示例输入变化，应同步复核 [IdiomPage](../v2/src/templates/IdiomPage.astro) 和[文案](../v2/src/lib/messages.ts)。当前学会标记在详情页，统一目录提供收藏筛选，忽略旧 `learning` 参数。

以下记录为历史演进；其中“首页仅文档”“模式与习语独立入口”的描述已被本节取代。

---

# 对照文档与双语站点（2026-10-27）

当前生产首页是任务优先的对照文档工作台：按文件、数据格式、网络、函数、类型、对象、资源、并发分组；同一任务只有一个文档与逐语言实现。首批新章节为 UTF-8 文件读写、JSON、HTTP GET，每项覆盖 12 门已注册语言。此前 16 个概念保留稳定 ID 与来源，不再显示通用/特色分类徽章；未收录不等于不支持。目录不是完整语言手册。

中文保留原路径，英文位于 `/en/`；正文、界面、搜索索引分别生成，代码语言选择与界面语言独立。页面模板文案由 `v2/src/lib/messages.ts` 的 `getMessages(locale)` 管理；`KnowledgeCatalog.tsx` 等交互组件仍保留局部双语文案，尚未全站统一到该字典。原 `/idiom/:id`、`/feature/:id`、`/language/:id` 不变；`/idioms/` 现在直接显示统一知识目录，不再跳转首页。学习键、收藏键、主题和语言偏好仍共享同源且不带 locale；旧 ByteBite 回退逻辑保留。

`v2/src/data/practical-docs.json` 是本仓库新编写的任务内容；`english-content.json` 是既有内容的翻译层，不替代未知外部 handbook 权威源，生成快照未修改。官方目录/所选章节核查记录见 `official-docs-coverage.json`。所有新示例明确未执行；依赖、平台、编码及错误处理边界逐语言记录。Astro 构建期高亮、摘要 island、延迟代码索引架构保持。

以下旧章节若提及 SPA、尚未国际化、首页习语或旧别名重定向，仅是历史实现，以上述说明和当前 `v2/` 为准。

---

# 第二代生产架构（2026-10-26）

生产入口现为 `v2/`：Astro静态生成目录、习语详情、语言目录/详情、收藏壳与404；React岛只承载搜索筛选、语言选择、复制、收藏与主题。Prism只在构建期使用。目录props只有摘要，代码搜索索引在首次输入时加载；详情只包含当前习语代码。

`v2/` 与 `src/` 旧 SPA 彻底解耦，仅通过清晰的别名访问共享基础资产，对旧 SPA 页面、组件、Hook 与过滤器无任何依赖：
- `@shared/types`: 类型契约定义（`src/types/index.ts`）
- `@shared/config/brand`: 品牌配置（`src/config/brand.ts`）
- `@shared/utils/storage`: 偏好持久化与兼容回退工具（`src/utils/storage.ts`）
- `@shared/data/*`: 静态数据快照（`src/data/idioms.json`, `src/data/languages.json`）
- `@scripts/*`: 内容 Schema 验证工具（`scripts/content-schema.mjs`）

继续复用 `src/data` 快照和 `src/utils/storage.ts`，保留 `elsewise_preferences` 及旧 `bytebite_preferences` 回退键。主内容仍来自外部handbook，构建保留快照不等于更新权威内容。未提供账户或在线执行；示例输出不是实时结果。

根 `build`/`validate`/`pre-deploy` 已接入静态生产流水线；`build:legacy`仅供旧实现回归，不用于Pages。以下内容保留作原SPA实现文档，提到BrowserRouter或全量客户端加载的部分不再描述生产架构。

---

# 当前架构

## 运行方式

Elsewise 是客户端渲染的 SPA。Vite 生成静态资源，浏览器加载 React 后渲染页面；
构建过程没有逐路由生成 HTML，也没有应用后端或在线代码执行服务。

| 层 | 实现与入口 |
| --- | --- |
| UI | React 19、TypeScript、Tailwind CSS 4；[组件目录](../src/components) |
| 构建 | rolldown-vite（以 `vite` 包名使用）；[vite.config.ts](../vite.config.ts) |
| 路由 | React Router 7、BrowserRouter、按页面 lazy 加载；[App.tsx](../src/App.tsx) |
| 状态 | [AppContext](../src/contexts/AppContext.tsx) 与 [usePreferences](../src/hooks/usePreferences.ts) |
| 数据加载 | [dataLoader.ts](../src/utils/dataLoader.ts) 并行 fetch 两份 JSON |
| 搜索筛选 | [filters.ts](../src/utils/filters.ts) 在客户端计算 |
| 代码展示 | [CodeComparison](../src/components/CodeComparison.tsx) 使用 Prism.js，显示预先编写的输出 |
| 持久化 | [storage.ts](../src/utils/storage.ts) 使用 Local Storage 保存收藏和语言偏好 |

## 数据流

构建前，同步器尝试把外部 handbook 的 YAML 转成 `src/data/idioms.json`，并保留未迁移旧条目。
`src/data/languages.json` 在本仓库维护。handbook 缺失时允许使用已提交快照，详见[数据契约](DATA_FORMAT.md)。

运行时，`new URL(..., import.meta.url)` 解析构建后的 JSON 资源地址，数据进入 Context，
页面执行客户端搜索、筛选和语言选择。不要把历史设计中的 `/data/*.json` 路径当作实际部署地址。

搜索覆盖标题、描述、标签、分类、语言名称/ID、实现代码和说明。
不同筛选组之间是 AND，同组内多选是 OR；结果卡片展示命中原因。

品牌名称、中文名、标语与仓库链接统一维护在 `src/config/brand.ts`。
HTML 标题读取 `.env.development` / `.env.production` 的 `VITE_APP_TITLE`。
偏好使用 `elsewise_preferences`；新键不存在时读取并归一化 `bytebite_preferences`，
再尝试写入新键。迁移写入失败仍返回旧偏好；旧键保留用于回滚，新键始终优先。
清除偏好会同时移除两个键。迁移仅适用于同源站点，跨域迁移需另行导出与导入。

## 路由与托管

| 路径 | 页面 |
| --- | --- |
| `/` | 习语列表、搜索和筛选 |
| `/idiom/:id` | 习语详情、实现对比和收藏 |
| `/languages` | 编程语言目录 |
| `/language/:id` | 语言信息及相关习语 |
| `/idioms` | 兼容旧链接，重定向到首页 |
| `/favorites` | 收藏列表 |
| `*` | 未找到页面 |

当前自动部署目标是 GitHub Pages；Vercel、Netlify 是可选平台。
静态资源、BrowserRouter basename 和错误恢复地址共享 `GHP_BASE` 对应的 `BASE_URL`。
页内链接使用 React Router，Pages 的深链接由 404.html 回退；发布工作流先验证最终产物的浏览器行为。
详见[部署指南](DEPLOYMENT.md)。

## 当前能力与后续方向

已实现习语浏览、搜索筛选、语言对比、静态输出展示、本地收藏和响应式布局。
在线代码执行、账户、AI 解释、完整主题切换和国际化仍在 [README 路线图](../README.md#路线图)中。
虚拟滚动、Service Worker、真实用户性能监控也不是当前架构的一部分。

性能指标和 WCAG AA 是验证目标；已存在相关实现不等于全站达标，验证方式见[测试指南](TESTING.md)。

## 启动与发布验证

Prism core 初始化后按依赖顺序加载语言 grammar；使用自动分包，避免把所有 Prism 模块强制合入 vendor 后提前执行副作用。
无法高亮的代码交给 React 作为纯文本渲染。Local Storage 中的字段会校验和归一化，损坏的偏好不阻断启动。
浏览器发布测试直接加载 dist，覆盖启动、搜索筛选、代码高亮、收藏持久化、导航和错误恢复。

## Get 学习记录（历史目录实现）

以下目录卡片和学会筛选描述仅适用于旧组件。当前统一目录的行为见上文“语言对照与链接”。

知识点（习语 ID）级别的 Get 与收藏独立。目录卡片和详情可标记/撤销；目录的全部、已学会、未学会与搜索、分类、语言及收藏条件取交集，重置筛选不删除学习记录。语言详情的进度仅统计该目录，不把未收录实现当作未学会。

浏览器键 `elsewise_learned_v1` 存储 `{ version: 1, ids: string[] }`，不改写收藏和语言偏好键。SSR 用空状态再安全水合；同源标签页 storage 事件和 pageshow 更新显示。损坏格式不会使页面崩溃，重新标记建立记录；写入失败时保留当前页面内状态并明确提示可能丢失，不声称持久化或跨设备同步。清除浏览器数据会清除这些本地记录。
