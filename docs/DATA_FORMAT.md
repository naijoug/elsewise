# 第三轮数据增补（2026-12-12）

- `strings.json` 的 `string-length` 现为 `common`，由最初 4 门扩至全部 12 门。新增 8 门语言的文档章节、核查日期和基线见 [核查记录](strings-source-coverage.json)，旧记录保留原日期。样本相同，计数为静态推导。
- `collections.json` 的 24 个条目都提供 `shortForm`，每一行都应能在主示例中找到。仅速查模式使用这一字段。
- handbook 的 `array-map.yaml` 和 `array-filter.yaml` 接管对应旧习语；两题及错误处理各收录 12 门语言，异步等待收录 7 门。映射与过滤提供 `shortForm`、`alternativeCode` 和 `pitfall`，分别承载用法简写、可替换原操作的代码片段和说明。替代片段复用原输入和必要导入，不作为独立程序或第二个习语计数。
- 英文习语使用 `english-content.json` 翻译说明及注意事项。代码由两个界面共用。修改习语继续以 handbook YAML 为源，同步器导出有效非空字符串，构建校验快照。

以下带日期的历史数量以各节当时的提交为准。

# 扩展本仓知识点与校验（2026-11-05）

本节描述本仓原创文档；旧习语的 YAML 主源与同步规则保持不变。

1. 在对应 `v2/src/data/*.json` 中增加稳定 kebab-case ID 的知识点，并补齐顶层与各语言条目的英文 `en` 文案。旧内容仍可使用 `english-content.json` 翻译层。
2. 仅在 `v2/src/lib/knowledge.ts` 的 `chapters[].items` 中登记一次 `f:<id>`，决定章节及顺序。`localized-content.ts` 不再有第二份 `modules` 登记表。现有课程顺序以 `chapters` 为准，历史模块分组不再适用。
3. 若新建内容文件，在 `feature-content.ts` 的构建期聚合中导入；加入现有文件则不需要额外导入。可选主题插图有章节回退，不是新增知识点的前置要求。
4. 执行 `npm run test:v2`、`npx tsc --noEmit -p v2/tsconfig.json` 和 `npm --prefix v2 run build`，检查中英文详情与搜索索引。使用 Node 22.x；完整发布另按部署流程执行。

`validateFeatures` 接收未知数据，先校验结构再收窄为 `Feature[]`。构建时校验原始内容，并再次校验合并后的中英文文档，防止翻译覆盖破坏有效内容。错误包含知识点 ID、语言 ID 与具体字段路径；校验不改写输入。

- 必填非空文本：主题的 `title`、`description`、`scopeNote`；条目的 `baseline`、`summary`、`versionNotes`。仅含空白也不合格。
- `tags` 为非空字符串数组；`related`、`idiomIds` 为可空数组，但引用必须存在且不得重复，`related` 不得引用自身。
- `entries`、`sources` 必须为非空数组，数组元素必须为对象。主题 ID 唯一，语言 ID 必须已注册，同一主题内语言不得重复；`scope` 和 `status` 必须为定义的枚举值。
- `native` / `idiomatic` 条目必须提供非空 `code`。只有 `not-applicable` / `undocumented` 可显式填写 `code: ""`，仍须具备环境、解释、版本边界与来源；缺失或非字符串的代码字段不合格。
- 来源必须包含非空 `title`、`section`、无内嵌账号密码的绝对 HTTPS URL，以及真实有效的 `YYYY-MM-DD` 核查日期。
- `common` 文档仍须覆盖全部已注册语言。课程仍校验所有文档和旧习语的登记完整性，保留 `closure` 的现有别名例外。

结构校验不证明示例可执行，也不检查远程链接是否可访问；需如实记录独立核查结果。

# 字符串长度增补（2026-11-05）

`v2/src/data/strings.json` 是本仓原创规范源，新增 `string-length`，在“基础语法”中对照 JavaScript、TypeScript、Python、Go 对同一文本的计数单位：UTF-16 码元、Unicode 码点与 UTF-8 字节。明确这些数量不等于用户感知的字素簇数；仅核查 [strings-source-coverage.json](strings-source-coverage.json) 所列章节，不宣称覆盖全部语言或完整手册。示例未执行。中英文共用 `feature:string-length`，原 ID、收藏、学习记录与导航保持兼容，不修改外部 handbook 或旧生成快照。

# 路径拆分增补（2026-11-04）

`v2/src/data/paths.json` 新增 `split-path`，按同一任务对照 JavaScript、TypeScript、Python、Go 的目录、名称与扩展名提取。明确尾斜杠、点文件与空输入差异，仅核查 [path-parts-source-coverage.json](path-parts-source-coverage.json) 所列章节，不宣称全手册覆盖。示例未执行；中文和英文共用 `feature:split-path`，原有 ID、收藏、学习记录和语言偏好保持不变，无需破坏性迁移。新增内容不修改外部 handbook 或旧生成快照。

# 路径组合增补（2026-11-03）

`v2/src/data/paths.json` 是本仓原创规范源，首批 `compose-path` 统一对照 JavaScript、TypeScript、Python、Go，接入“文件与目录”。它独立于旧 handbook 快照，不改写 `src/data/idioms.json`。中文和英文共用稳定 ID；没有重命名旧条目或迁移存储键。来源版本与逐章节范围见 [paths-source-coverage.json](paths-source-coverage.json)。仅核查所列 API，示例未执行；未收录的语言不表示不支持。

# 集合基础增补（2026-10-28）

生产内容还包含 `v2/src/data/foundations.json` 的八个基础章节，以及 `v2/src/data/collections.json` 的“顺序集合”和“键值映射”。两章按同一任务对照全部 12 门语言，归入基础语法之后的“集合与查找”目录，不为每门语言复制独立任务。三个本仓内容文件均为本仓原创规范源，统一由 `v2/src/lib/feature-content.ts` 合并、校验并构建，不修改旧 handbook 生成快照。

集合章节的来源、版本与查阅范围见 [collections-source-review.md](collections-source-review.md)。示例为文档核对后的原创片段，未编译或运行；不把标准库容器都描述为语言语法，也不把键缺失、零值与 null 混同。中文和英文正文同 ID，继续共享现有学习、收藏和语言偏好。

# 对照文档与双语站点（2026-10-27）

当前生产首页是任务优先的对照文档工作台：按文件、数据格式、网络、函数、类型、对象、资源、并发分组；同一任务只有一个文档与逐语言实现。首批新章节为 UTF-8 文件读写、JSON、HTTP GET，每项覆盖 12 门已注册语言。此前 16 个概念保留稳定 ID 与来源，不再显示通用/特色分类徽章；未收录不等于不支持。目录不是完整语言手册。

中文保留原路径，英文位于 `/en/`；正文、界面、搜索索引分别生成，代码语言选择与界面语言独立。原 `/idiom/:id`、`/feature/:id`、`/language/:id` 不变；`/idioms/` 现在直接显示习语目录，不再跳转首页。学习键、收藏键、主题和语言偏好仍共享同源且不带 locale；旧 ByteBite 回退逻辑保留。

`v2/src/data/practical-docs.json` 是本仓库新编写的任务内容；`english-content.json` 是既有内容的翻译层，不替代未知外部 handbook 权威源，生成快照未修改。官方目录/所选章节核查记录见 `official-docs-coverage.json`。所有新示例明确未执行；依赖、平台、编码及错误处理边界逐语言记录。Astro 构建期高亮、摘要 island、延迟代码索引架构保持。

以下旧章节若提及 SPA、尚未国际化、首页习语或旧别名重定向，仅是历史实现，以上述说明和当前 `v2/` 为准。

---

# 数据格式与同步

本文是习语内容、语言信息和同步行为的维护入口。前端类型定义见 [src/types/index.ts](../src/types/index.ts)，
转换与校验逻辑见 [syncTechCards.mjs](../scripts/syncTechCards.mjs)。

## 来源与同步边界

| 数据 | 维护位置 | 网站使用方式 |
| --- | --- | --- |
| 习语主数据 | handbook 仓库的 `data/features/*.yaml` 或 `*.yml` | 同步生成并提交 `src/data/idioms.json` |
| 语言元数据 | `src/data/languages.json` | 在本仓库直接维护 |
| 未迁移旧习语 | 现有 `src/data/idioms.json` 快照 | CLI 同步暂时保留，新增内容应迁入 YAML |

默认 handbook 位于本仓库相邻路径 `../books/tech-cards-handbook`，相对仓库根目录解析。
也可指定绝对路径：

```bash
TECH_CARDS_HANDBOOK_DIR=/absolute/path/to/tech-cards-handbook npm run sync:tech-cards
```

普通同步命令：

```bash
npm run sync:tech-cards
git diff -- src/data/idioms.json
```

CLI 的边界如下：

- handbook 存在时校验 YAML 并生成 JSON；同 ID 的生成内容整体替换旧条目。
- 旧 JSON 中未匹配到生成 ID 的条目会保留。因此删除 YAML 或修改 ID 不会自动删除旧快照条目；删除内容时需明确处理保留策略并检查差异。
- handbook 缺失但存在非空快照时，输出 `keeping existing src/data/idioms.json` 警告并沿用快照。
- handbook 缺失且没有可用快照时失败。回退仅检查快照是否为非空数组，不做完整字段验证。
- `Synced N Elsewise idioms` 的 N 是合并后的总数，可能包含旧条目，不能当作本次新增或从 YAML 生成的数量。
- `build`、`build:preview`、`build:production`、`validate`、`pre-deploy` 会通过构建链调用同步，可能改写 JSON。

UI 开发和只克隆 Elsewise 的 CI 可以使用已提交快照。内容任务需要可用的 YAML 主数据；
不能把回退或构建成功报告为主数据已更新。修改源内容后，应核对输出条目的代码与字段，并分别提交源仓库和本仓库的相关差异。

## 编辑一个习语

在 handbook 的 `data/features/` 下新增或修改 YAML。以下是可同步的源格式示例，JSON 是输出格式：

```yaml
id: array-double
source: tech-cards-handbook
title: 数组元素翻倍
description: 将数组中的每个数字乘以二。
category: 数据处理
difficulty: beginner
paradigms: [函数式]
tags: [数组, 映射]
coverage:
  required: [javascript, python]
implementations:
  javascript:
    status: ready
    code: |
      const values = [1, 2, 3];
      console.log(JSON.stringify(values.map(value => value * 2)));
    explanation: map 返回转换后的新数组。
    output: '[2,4,6]'
  python:
    status: ready
    code: |
      values = [1, 2, 3]
      print([value * 2 for value in values])
    explanation: 使用列表推导式构造新列表。
    output: '[2, 4, 6]'
```

同步后检查具体差异，再在页面查看。提供可运行的例子，包含必要导入，并说明语言版本、输出与重要权衡。
一般推荐两种及以上语言进行对比；一种语言的有效特性也可导出，后续逐步补充。

## 同步器的校验与转换

| 字段或条件 | 当前行为 |
| --- | --- |
| `id` | 非空 kebab-case；YAML 源文件之间不能重复 |
| `title`、`description`、`category` | 非空字符串 |
| `difficulty` | `beginner`、`intermediate`、`advanced` |
| `paradigms`、`tags` | 至少一个非空字符串 |
| `implementations` | 以语言 ID 为键的对象；提及的语言须存在于 languages.json |
| `status` | `ready`、`draft`、`todo`；缺省为 draft，仅 ready 导出 |
| ready 实现的 `code`、`explanation` | 非空字符串 |
| 导出的实现数量 | 至少一个 ready 实现；两种以上是内容质量建议，不是当前硬性门槛 |
| `coverage.required` | 实现必须 ready；`coverage.notApplicable` 中给出原因可豁免 |
| `coverage.optional` | 标记可选语言，不要求其实现存在或 ready |

`coverage.notApplicable` 是语言 ID 到原因的映射。原因应清楚说明为何不适用；
当前脚本只判断原因值是否为真，尚未严格校验 coverage 的全部结构。

输出 `implementations` 为数组，每项包含 `languageId`、`code`、`explanation`。
支持可选字段 `output`、`errorOutput`、`designRationale`、`pros`、`cons`、`references`、`shortForm`、`alternativeCode`、`pitfall`。
参考链接使用 `{ title, url }`；链接可访问性和代码能否执行需要单独验证，同步成功不代表通过这些检查。

同步器还会保留习语的 `source`（缺省为 `tech-cards-handbook`）和实现的 `sourceCard` 溯源字段；
目前前端类型没有声明这两个元数据字段，页面也不依赖它们。
生成 JSON 使用两空格缩进和结尾换行；不要为压缩体积手改生成文件。

## 添加语言

直接编辑 [languages.json](../src/data/languages.json)。字段与前端契约如下：

| 字段 | 类型与含义 |
| --- | --- |
| `id` | 唯一的小写语言标识，如 javascript、csharp、cpp |
| `name`、`version` | 名称和示例对应的语言版本 |
| `paradigms` | 范式字符串数组 |
| `typeSystem` | static、dynamic 或 gradual |
| `description`、`features` | 简介和核心特性数组 |
| `officialDocs` | 官方文档 URL |
| `icon` | 可选图标地址 |

新增语言时，生产高亮入口是 [v2/src/lib/content.ts](../v2/src/lib/content.ts)：当前按旧习语实现中的语言 ID 加载 Prism grammar，新增语言若只出现在本仓文档中，也需要确保其 grammar 已加载。`src/components/CodeComparison.tsx` 仅用于旧 SPA 回归。
语言元数据由 [scripts/content-schema.mjs](../scripts/content-schema.mjs) 的 `validateContent` 在生产构建期校验，入口为 `v2/src/lib/content.ts`。新增语言还需补充英文语言元数据，并为标记 `common` 的文档补齐审核条目；旧习语实现仍在 YAML 主源维护。类型定义不能代替数据验证。

## 验证

修改同步逻辑时运行：

```bash
npm run test:run -- scripts/syncTechCards.test.mjs
```

测试使用临时 fixture。内容改动则要在真实源目录同步、审查生成差异，并检查受影响页面。
更广的验证按[验证指南](TESTING.md)选择。
