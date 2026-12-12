# 007 · Code Thesaurus

[返回总览](README.md) · [codethesaurus/codethesaur.us](https://github.com/codethesaurus/codethesaur.us) · **296 Stars** · 直接样本 · 2026-12-12

**最值得参考的是对照前的选择过程。** [首页](https://codethesaur.us/)把“我熟悉什么”和“我想学什么”分开询问，也保留单门语言速查入口。已有明确目标的读者在看到代码之前就能表达需求。

## 从查找到使用

1. 选概念，指定已知语言和目标语言。只想查一门时，走 Reference Sheet。
2. [结果模板](https://github.com/codethesaurus/codethesaur.us/blob/8a0d7acc41d698254bf994006a31aca8cdce2c77/web/templates/concepts.html)在标题列出语言与版本，按类别展开概念行，用同一行对照各侧代码和备注。
3. 缺失条目会触发补充提示。[公共概念定义](https://github.com/codethesaurus/codethesaur.us/blob/8a0d7acc41d698254bf994006a31aca8cdce2c77/web/thesauruses/_meta/lists.json#L125-L138)让贡献者知道应该补充哪个操作。

## 样例核查

列表的 `filter` 在 [Python 3](https://github.com/codethesaurus/codethesaur.us/blob/8a0d7acc41d698254bf994006a31aca8cdce2c77/web/thesauruses/langs/python/3/lists.json#L376-L380) 中以函数形式出现，在 [ECMAScript 2023](https://github.com/codethesaurus/codethesaur.us/blob/8a0d7acc41d698254bf994006a31aca8cdce2c77/web/thesauruses/langs/javascript/ECMAScript%202023/lists.json#L435-L439) 中以数组方法出现。样本对齐的是 API 形态，具体谓词由用户补充。Elsewise 的同题代码进一步给出数字和筛选结果。

## 与 Elsewise 及同类产品对照

和 [Hyperpolyglot](005-hyperpolyglot.md) 一样，它把多个子操作排成行，语言组合更灵活。Elsewise 允许在详情选择多门语言，但首页只有一项语言筛选。进入语言详情再选第二门可得到交集，进入主题后列选择仍由本地偏好决定。

## 对 Elsewise 的启发

先复用语言详情的交集结果，在入口明确显示“JavaScript → Python · 32 个共同主题”。从结果进入主题后让两列顺序与入口一致，再允许追加语言。验证分享链接在无本地偏好的浏览器里能否还原这两列。
