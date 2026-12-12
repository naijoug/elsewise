# 009 · Programming-Idioms

[返回总览](README.md) · [Deleplace/programming-idioms](https://github.com/Deleplace/programming-idioms) · **130 Stars** · 直接样本 · 2026-12-12

**最接近 Elsewise 习语库，尤其适合查“如何完成一件事”。** [站点](https://programming-idioms.org/)从关键词和习语目录进入，[GitHub 仓库](https://github.com/Deleplace/programming-idioms/blob/02230d262cdf112b3c9f4fb5d2db67fdb34fb8b5/README.md)提供内容管理系统。站内内容与仓库里的程序代码应分开理解。

## 从查找到使用

1. 从关键词定位编号习语，按感兴趣的语言查看实现。特定语言的实现有自己的链接。
2. [多语言速查表逻辑](https://github.com/Deleplace/programming-idioms/blob/02230d262cdf112b3c9f4fb5d2db67fdb34fb8b5/web/appengine/cheatsheetmulti.go)按习语归组，同一门语言可以有多个候选实现，表格按候选数量调整行数。
3. [语言待补清单](https://github.com/Deleplace/programming-idioms/blob/02230d262cdf112b3c9f4fb5d2db67fdb34fb8b5/web/appengine/backlog.go)分别处理缺实现、缺文档、缺演示和待整理内容。它把阅读时发现的空缺转化成具体贡献任务。

## 样例核查

[#57 返回新列表](https://programming-idioms.org/idiom/57/filter-list/362/js)要求保持顺序且不原地修改。[#247 原地筛选](https://programming-idioms.org/idiom/247/filter-list-in-place)要求在原列表上删除不合条件的元素。两个任务都能被“过滤”搜到，但调用者对原数据的预期相反。

## 与 Elsewise 及同类产品对照

它与 Elsewise 都从任务映射到多语言实现。[RosettaGit](008-rosettagit.md)把原地修改作为同题变体。Elsewise 的旧习语已有预期输出和取舍说明，适合在同一主题保留主解，并给语义不同的变体明确链接。

## 对 Elsewise 的启发

先在数组过滤的说明里明确“返回新集合”，把“原地筛选”列为相关需求。审查补充内容时分别统计缺语言、缺来源和缺示例结果，避免把已有代码的条目一律算成完整。
