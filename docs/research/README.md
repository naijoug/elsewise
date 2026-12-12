# Elsewise 同类产品调研

2026-12-12 · GitHub 公开仓库 · 9 个直接样本，3 个相邻样本 · 本地基线 `main@2bd8485`

**最值得先做的是让用户从选定两门语言一路读到对应代码。** Elsewise 已能算出两门语言共同收录的主题，但读者在目录中选定的语言不会自动决定详情里显示的代码列。JavaScript 和 Python 已有 32 个共同主题，足够先验证这条路径。

按问题选读。入口设计看 [Code Thesaurus](007-code-thesaurus.md)，任务拆分看 [Programming-Idioms](009-programming-idioms.md)，紧凑表格看 [Hyperpolyglot](005-hyperpolyglot.md) 和 [Hyperpolymorph](011-hyperpolymorph.md)，学习顺序看 [LangShift.dev](004-langshift.md)。排名前三的项目更适合研究速查和内容组织。

## GitHub Stars 排名

文件名从 `001` 起按 Stars 降序排列。点击产品名读单篇，点击仓库名查看 GitHub。排名只覆盖本次样本，Stars 反映仓库获星数量，不能据此判断使用人数、内容准确性或相似程度。

| 排名 | 产品分析 | Stars | 关系 | 主要借鉴点 | GitHub 仓库 |
| --- | --- | --- | --- | --- | --- |
| 001 | [Awesome Cheatsheets](001-awesome-cheatsheets.md) | 46,764 | 相邻 | 识别速查和示例的区别 | [LeCoupa/awesome-cheatsheets](https://github.com/LeCoupa/awesome-cheatsheets) |
| 002 | [Quick Reference 中文版](002-quick-reference.md) | 15,255 | 相邻 | 让中文关键词直达小节 | [jaywcjlove/reference](https://github.com/jaywcjlove/reference) |
| 003 | [Learn X in Y Minutes](003-learn-x-in-y-minutes.md) | 12,393 | 相邻 | 把关键差异放到代码旁 | [adambard/learnxinyminutes-docs](https://github.com/adambard/learnxinyminutes-docs) |
| 004 | [LangShift.dev](004-langshift.md) | 1,132 | 直接 | 按迁移方向组织阅读顺序 | [erweixin/langshift.dev](https://github.com/erweixin/langshift.dev) |
| 005 | [Hyperpolyglot](005-hyperpolyglot.md) | 486 | 直接 | 连续扫描多个操作 | [clarkgrubb/hyperpolyglot](https://github.com/clarkgrubb/hyperpolyglot) |
| 006 | [QuickSnip](006-quicksnip.md) | 379 | 直接 | 按实现披露测试范围 | [quicksnip-dev/quicksnip](https://github.com/quicksnip-dev/quicksnip) |
| 007 | [Code Thesaurus](007-code-thesaurus.md) | 296 | 直接 | 在进入详情前明确比较对象 | [codethesaurus/codethesaur.us](https://github.com/codethesaurus/codethesaur.us) |
| 008 | [RosettaGit](008-rosettagit.md) | 210 | 直接 | 先约定输入和结果 | [ad-si/RosettaGit](https://github.com/ad-si/RosettaGit) |
| 009 | [Programming-Idioms](009-programming-idioms.md) | 130 | 直接 | 按语义拆分相近任务 | [Deleplace/programming-idioms](https://github.com/Deleplace/programming-idioms) |
| 010 | [Programming Language Syntax Comparison](010-syntax-comparison.md) | 97 | 直接 | 建立细粒度锚点 | [reshinto/programming_language_syntax_comparison](https://github.com/reshinto/programming_language_syntax_comparison) |
| 011 | [Hyperpolymorph](011-hyperpolymorph.md) | 22 | 直接 | 跨主题保留对照列 | [betaveros/hyperpolymorph](https://github.com/betaveros/hyperpolymorph) |
| 012 | [Coding Cheat Sheet](012-coding-cheat-sheet.md) | 3 | 直接 | 把筛选结果用于自测 | [PawDawg76/CodingCheatSheet](https://github.com/PawDawg76/CodingCheatSheet) |

## 横向比较

统一问题是“我会用 JavaScript 筛选数组，想在另一门语言里得到符合条件的元素，应该怎么查？”表中标明最接近的实际样例。单门语言的语法提示、同题对照、数据表筛选所需的背景不同，不能按同一个“支持过滤”指标计分。各行的证据链接见对应单篇。

| 产品 | 查找入口 | 对照方式 | 过滤样例 |
| --- | --- | --- | --- |
| Elsewise | 章节、语言、全文搜索 | 单主题自由选列 | 六门语言筛偶数 |
| [Awesome Cheatsheets](001-awesome-cheatsheets.md) | 技术栈 → 文件 | 分语言文件 | JS 数组方法签名 |
| [Quick Reference 中文版](002-quick-reference.md) | 中文分类 → 单页 | 分技术卡片 | Python 控制台示例 |
| [Learn X in Y Minutes](003-learn-x-in-y-minutes.md) | 语言 → 译文 | 单语言注释教程 | Python 多种写法 |
| [LangShift.dev](004-langshift.md) | 已知语言 → 目标语言 | 定向课程与并排示例 | JS 与 Python 的相同条件 |
| [Hyperpolyglot](005-hyperpolyglot.md) | 预设组 → 操作行 | 固定多列 | 四种语言同一行 |
| [QuickSnip](006-quicksnip.md) | 工具函数 → 实现 | 同名片段按语言归档 | 样本仅有 C++ |
| [Code Thesaurus](007-code-thesaurus.md) | 概念 → 语言与版本 | 两门并排或单门 | 按概念匹配两种 API |
| [RosettaGit](008-rosettagit.md) | 任务或语言 → 解法 | 长页分语言 | 筛偶数及原地变体 |
| [Programming-Idioms](009-programming-idioms.md) | 意图 → 编号 → 实现 | 多语言、多解、速查表 | 新建与原地分题 |
| [Programming Language Syntax Comparison](010-syntax-comparison.md) | 目录 → 语法点 | 按语言纵向排列 | 高阶函数分节 |
| [Hyperpolymorph](011-hyperpolymorph.md) | 勾选语言 → 操作行 | 自由显隐多列 | 按操作名对齐两列 |
| [Coding Cheat Sheet](012-coding-cheat-sheet.md) | 筛选 → 配对片段 | 固定 Python 与 R | 数据表行筛选 |

### 同一个关键词，读者可能要三种答案

- **查调用方法。** [Awesome Cheatsheets](001-awesome-cheatsheets.md) 和 [Code Thesaurus](007-code-thesaurus.md) 都能快速定位 API。前者按语言查，后者把熟悉和陌生的写法摆在同一行。如果用户只想回忆参数顺序，阅读完整教程会增加步骤。
- **确认行为一致。** [RosettaGit](008-rosettagit.md) 用同一题面容纳多种解法，[Programming-Idioms](009-programming-idioms.md) 把“返回新列表”和“原地修改”拆成两条。Elsewise 的[数组过滤](../../src/data/idioms.json)要求返回新数组。PHP 示例还会重排数字索引，这类差异比方法名更值得突出。
- **把操作迁移到实际数据。** [LangShift.dev](004-langshift.md) 让两边的条件保持一致，[Coding Cheat Sheet](012-coding-cheat-sheet.md) 连示例数据的字段和值也对齐。后者涉及数据框、列名和库依赖，适合另设相关任务，直接塞进基础数组题会改变问题。

### 三种产品取舍

| 场景 | 做得更深入的方式 | 代价 | Elsewise 可以验证的方向 |
| --- | --- | --- | --- |
| 临时查多个相邻操作 | Hyperpolyglot 固定列，Hyperpolymorph 允许勾选列 | 表格越宽，越难放下完整说明 | 集合章节先展示短写法，再链接到详情 |
| 从熟悉语言迁移 | Code Thesaurus 先选两门，LangShift.dev 继续安排课程 | 逐对维护课程会重复编写共同知识 | 保留同一份主题内容，只调整列顺序和推荐阅读顺序 |
| 决定能否直接复用 | QuickSnip 把测试放在片段旁，Coding Cheat Sheet 记录构建输出 | 每个语言版本都要单独维护验证证据 | 分别显示来源核查、预期输出与执行状态 |

## 纵向审视 Elsewise

### 从入口到复访

1. **发现。** [章节登记表](../../v2/src/lib/knowledge.ts)将 32 篇文档和 21 条旧习语归入 10 章。闭包的两条深链[共享身份](../../v2/src/lib/knowledge-identity.ts)，所以目录共有 52 项。中英文界面和代码语言可以分别选择。
2. **筛选。** [首页目录](../../v2/src/components/KnowledgeCatalog.tsx)支持搜索、章节、单门语言及收藏筛选，按需加载代码与说明索引。查询条件写入 URL。[语言详情](../../v2/src/templates/CollectionPage.astro)先按路径语言缩小范围，再应用目录筛选。因此 `/language/javascript/?language=python` 可以表达两门语言的交集。
3. **对照。** [详情控制器](../../v2/src/components/DetailControls.tsx)按本地偏好或默认语言决定代码列，支持搜索、增减语言。它没有接收前一步的语言组合。已有 Rust 偏好的读者从 JS 与 Python 的交集点进数组过滤时，可能只看到 Rust。
4. **判断能否采用。** [新文档](../../v2/src/templates/DocumentPage.astro)展示基线、状态、版本限制、来源与核查日期。[旧习语](../../v2/src/templates/IdiomPage.astro)展示解释及可选的预期输出、设计理由和优缺点。两种页面都能复制代码，来源核查和示例执行需要分开看。
5. **复访。** 详情可收藏、[标记学会](../../v2/src/components/LearnedButton.tsx)，记录保存在浏览器。[统一目录](../../v2/src/components/KnowledgeCatalog.tsx)保留收藏筛选并清理旧的 `learning` 参数。本文没有把旧目录的学会筛选、账户同步、在线运行或实时 AI 解释计入现有能力。

### 12 门语言的共同主题数

按[语言清单](../../src/data/languages.json)排列。粗体对角线为单门语言的收录数，左下三角为两门语言的交集，上半部分省略对称值。JS、TS、Py 分别指 JavaScript、TypeScript、Python。**收录表示有对应条目，包含用于解释“不适用”的条目。**

| 共同收录 | JS | TS | Py | Go | Rust | Java | C# | Ruby | PHP | Swift | Kotlin | C++ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| JavaScript | **35** | · | · | · | · | · | · | · | · | · | · | · |
| TypeScript | 20 | **25** | · | · | · | · | · | · | · | · | · | · |
| Python | 32 | 22 | **37** | · | · | · | · | · | · | · | · | · |
| Go | 24 | 20 | 23 | **25** | · | · | · | · | · | · | · | · |
| Rust | 29 | 20 | 29 | 21 | **34** | · | · | · | · | · | · | · |
| Java | 21 | 21 | 23 | 19 | 22 | **26** | · | · | · | · | · | · |
| C# | 19 | 18 | 19 | 18 | 18 | 18 | **20** | · | · | · | · | · |
| Ruby | 19 | 18 | 19 | 19 | 19 | 18 | 18 | **20** | · | · | · | · |
| PHP | 24 | 18 | 23 | 20 | 23 | 21 | 18 | 19 | **25** | · | · | · |
| Swift | 20 | 19 | 21 | 19 | 20 | 18 | 19 | 18 | 18 | **23** | · | · |
| Kotlin | 20 | 19 | 19 | 18 | 21 | 18 | 18 | 18 | 19 | 19 | **22** | · |
| C++ | 22 | 19 | 23 | 20 | 24 | 21 | 18 | 19 | 21 | 18 | 19 | **25** |

**怎么读这张表。** 66 种无序组合中，36 种只有 18 或 19 个共同主题，最多的是 JavaScript 与 Python 的 32 个。若剔除任一侧标记为 `not-applicable` 的主题，JS 与 Python 剩 31 个（排除泛型），Python 与 Rust 从 29 减至 28（排除继承）。这两种统计都无法证明示例运行成功。

**复算口径。** 读取 [feature-content.ts](../../v2/src/lib/feature-content.ts) 导入的五组文档及[习语快照](../../src/data/idioms.json)，按章节登记项取每篇的 `entries[].languageId` 或 `implementations[].languageId`。旧 `closure` 只作为补充示例，不再单独计数。对每门语言建立主题 ID 集合，两集合交集大小即表中对应值。合计 317 条主题与语言的对应记录，其中 5 条标记为机制不适用。

### 建议的验证顺序

| 优先级 | 建议 | 最小验证场景 |
| --- | --- | --- |
| 1 | 明确展示语言组合，并让详情继承选择顺序 | 浏览器已偏好 Rust 时，从 JS → Python 进入数组过滤，首先看到 JS、Python。分享后在新浏览器打开仍能复现 |
| 2 | 在标题或说明中写清输入、输出和副作用 | 读者能区分保留原数组、修改原数组，以及 PHP 是否重排索引。缺失实现和机制不适用分别说明 |
| 3 | 对示例标注证据范围 | 一条有来源但没运行的示例只显示核查日期。一门语言通过测试不会改变其他语言的状态 |

以上是基于代码和竞品的产品建议，尚未通过用户实验。若先做一次可用性测试，建议观察读者从首页到**同时看到两门指定语言的示例**需要几次操作、是否重选语言、能否说明原集合是否发生变化。

## 调研方法与边界

- **发现。** 在 GitHub 按 Stars 检索 `"programming languages" comparison`、`"programming languages" "side by side"`、`"syntax comparison" languages`、`"programming idioms"`、`hyperpolyglot`、`"multiple languages" "snippets"` 和 `"programming languages" cheatsheet`，辅以[同类站点目录](https://rosettagit.org/similar-sites/)和仓库互链。该方法可能遗漏只在正文描述功能或使用其他术语的项目。
- **筛选。** 直接样本以同一概念、任务或函数关联多门语言。相邻样本选取以单语言速查、中文参考、注释式教程为主的三个代表。排除单题演示、性能跑分、纯算法练习、普通代码编辑器和数据镜像。例如 [RosettaCodeData](https://github.com/acmeism/RosettaCodeData) 是数据归档，未用其 Stars 代替 Rosetta Code。Hyperpolymorph 有独立选列交互，单独计入。
- **排名。** 2026-12-12 00:29（洛杉矶时间）通过 GitHub GraphQL 一次读取仓库的 `nameWithOwner`、`stargazerCount` 和默认分支提交。只取表中对应的一个仓库，不累计组织、译本或相关仓库的 Stars。单篇引用的源码固定到采样提交。Stars 后续会变化，重排时应同时更新文件名前缀与交叉链接。
- **证据。** 基于仓库、公开站点、项目自述和代码抽查。样例只说明所引版本与文件，不推断全站覆盖。未逐站登录、运行第三方代码或验证其全部测试、性能与用户量。本地范围为当前检出版本，不含尚未合入本地的远端变化。
