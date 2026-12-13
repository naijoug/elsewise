# 003 · 按语言查找、连续对照与收藏复习

2026-12-12 · 基线 [第二轮发布 1384148](https://github.com/naijoug/elsewise/commit/1384148638a74738b09995d6452523793fd1ec56) · [调研](../research/README.md)

第二轮已上线，见 [PR #9](https://github.com/naijoug/elsewise/pull/9) 和 [Pages 发布](https://github.com/naijoug/elsewise/actions/runs/48987767277)。线上已核对构建提交、读文件、map、数组筛选、手机换列、英文刷新及收藏。本轮在独立的本地改动中开发，不随第二轮发布。

## P0 · 先让查找和阅读可靠

1. **按实现检索**。参考 [QuickSnip](../research/006-quicksnip.md)。将延迟索引中的示例分语言保存。主题、标签和通用别名仍可直接匹配；实现专属 API、代码与说明只匹配选中语言，在结果中注明语言并摘出匹配行。验收时 JS 与 Python 组合搜索 Go 的 RuneCountInString、PHP 的 array_values、Rust 的 read_to_string 均不得靠其他语言代码误命中。清空限制后能找到它们。
2. **上一篇与下一篇**。参考 [LangShift](../research/004-langshift.md)。按现有章节顺序生成共同主题序列，明确组合和位置，跳过缺项，保留对照顺序、界面语言和站点前缀。闭包沿用规范身份。首尾不循环。
3. **补常用实现**。按[数据规则](../DATA_FORMAT.md)把旧数组映射与过滤迁至 handbook YAML，连同错误处理覆盖 12 门语言。异步等待补 TypeScript、Rust 和 Kotlin，分别说明 Promise、Future 与协程的边界。保留 Go 等不同并发模型的区别。Unicode 长度对照按同一组样本扩到 12 门语言，逐条记录资料与限制。同步前后核对旧实现和双语翻译。

## P1 · 减少重复打开详情的次数

1. **紧凑对照表**。参考 [Hyperpolyglot](../research/005-hyperpolyglot.md)。选定两门语言后可切换到速查表，当前筛选得到的主题为行，语言按用户选择顺序为列。优先显示简短写法，完整示例可展开或打开详情。手机屏幕按行阅读，长代码不撑宽页面。
2. **替代写法与陷阱**。参考 [Learn X in Y Minutes](../research/003-learn-x-in-y-minutes.md) 和 [Programming-Idioms](../research/009-programming-idioms.md)。先覆盖数组映射与过滤，保留主实现的独立复制入口，将替代写法、返回类型、索引和副作用放在对应语言附近。
3. **学习进度**。以共同收录的主题为分母，复用已有学会记录，显示进度并提供继续阅读入口。打开、换列、揭示答案不自动标记学会。收藏和学会保持独立。

## P2 · 复习与离线

1. **收藏自测**。参考 [Coding Cheat Sheet](../research/012-coding-cheat-sheet.md)。在收藏页按当前组合复习，先看任务和已知语言，揭示后对照目标语言。可前后切题，自动跳过任一侧无可用示例的题目，零题时明确提示。
2. **离线与打印**。为筛选后的对照表提供独立 HTML 和打印样式。下载后断网可读，桌面浏览器可直接打印或另存 PDF。内容使用安全的文本转义，导出不含本地学习状态，不执行示例。

## 交付检查

- 两库分别检查 YAML 源、生成快照及英文映射。示例执行与资料核查分别记录。
- Node 22 下运行单元、类型、格式、构建及 Pages 子路径浏览器回归。覆盖中英文、375px、桌面、主题和无脚本正文。
- 检查未选语言时的既有流程、索引失败恢复、对照链接、收藏与学习存储隔离、离线文件和打印内容。

## 实施与验证记录

第三轮基于 `1384148` 在本地实现。默认目录沿用原入口，选择两门语言后显示速查表和进度。收藏页或仅看收藏时可自测。两侧必须都有可用主示例；仅用于说明不适用的行可以在速查表阅读，不作为自测题。

| 验收对象 | 本地结果 |
| --- | --- |
| 语言范围 | JS 与 Python 的共同主题由 33 增至 34。指定组合不会因其他语言的示例误命中，代码搜索显示来源和片段 |
| 数据 | handbook 基线 `267428f` 加本轮 YAML。21 条习语的 87 个原实现保留，增加 21 个。33 篇文档的语言条目从 240 增至 248 |
| 连续阅读 | 同一组合保留顺序，闭包别名共享进度，首尾不循环。目录显示当前结果的进度，详情显示整条共同主题序列的进度 |
| 快速对照 | 顺序集合、键值映射、数组映射、数组过滤共 48 个短写法，其他主题用简述加完整示例。后两题共 24 个替代片段和注意事项 |
| 自测与导出 | 切题隐藏答案，揭示不计为学会。实际下载 JS 与 Python 的集合章节 HTML，断网打开可读 6 个主题、12 个示例。Chromium 打印为 3 页 A4 PDF |
| 自动检查 | Node 22.23.4，`GHP_BASE=/elsewise/ npm run pre-deploy` 通过。根目录 240 项、v2 171 项，构建 144 页。相同前缀下 `npm run test:e2e -- --timeout=120000` 通过 94 项，覆盖 Chromium 桌面和 Pixel 7 模拟，地址为 `http://127.0.0.1:4176/elsewise/` |

新增习语主示例中，TypeScript 4 项、Swift 3 项、Ruby 2 项、Go、Python 和 C++ 各 1 项在本机运行并核对预期输出，数组打印忽略空白差别。Rust 异步片段只做库编译检查。Java、C#、Kotlin 共 8 项未运行。Unicode 对照按文档核查，未运行这组代码。替代片段依赖上下文，未逐一执行。未做物理手机、打印机或生产站的第三轮验收。

### 内容依据

- [Unicode 章节与核查清单](../strings-source-coverage.json)和[双语示例](../../v2/src/data/strings.json)按语言记录来源。
- 异步边界参考 [MDN async function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)、[Rust Futures](https://doc.rust-lang.org/book/ch17-01-future.html) 和 [Kotlin Coroutines](https://kotlinlang.org/docs/coroutines-basics.html)。
- 过滤任务的返回类型和修改行为参考 [Python 内置函数](https://docs.python.org/3/library/functions.html#filter) 和 [Array.prototype.filter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)。
