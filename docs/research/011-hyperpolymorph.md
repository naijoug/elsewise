# 011 · Hyperpolymorph

[返回总览](README.md) · [betaveros/hyperpolymorph](https://github.com/betaveros/hyperpolymorph) · **22 Stars** · 直接样本 · 2026-12-12

**适合需要跨越默认语言分组的读者。** [作者说明](https://github.com/betaveros/hyperpolymorph/blob/9ff3575eb4194d86b1be95c9c5f9b8af99a4d81a/README.md)明确提出要将原先分散在不同速查表中的语言放在一起。它借用了 Hyperpolyglot 的内容并重做选列交互，作者也将项目标为仍在开发。

## 从查找到使用

1. 用复选框选择语言，将原本分表的语言放进同一张表。
2. [前端脚本](https://github.com/betaveros/hyperpolymorph/blob/9ff3575eb4194d86b1be95c9c5f9b8af99a4d81a/morph.js)按语言批量切换整列可见性，滚动时更新目录中的当前章节。
3. 同一组列可以贯穿很多操作。对于只想核对一段完整实现的读者，表格里仍会有不少无关行。

## 样例核查

[Python 数据](https://github.com/betaveros/hyperpolymorph/blob/9ff3575eb4194d86b1be95c9c5f9b8af99a4d81a/python.txt#L593-L596)与 [JavaScript 数据](https://github.com/betaveros/hyperpolymorph/blob/9ff3575eb4194d86b1be95c9c5f9b8af99a4d81a/javascript.txt#L271-L272)都用 `filter` 标识同一行。前者还并列推导式。两份文件开头列出的版本分别包括 Python 2.7、3.3 和 ECMAScript 5，使用时需要核对今天的运行环境。

## 与 Elsewise 及同类产品对照

[Hyperpolyglot](005-hyperpolyglot.md)先确定整张表的语言组，这里让读者自行选列。Elsewise 的[详情控制器](../../v2/src/components/DetailControls.tsx)已能保存语言偏好并根据当前主题裁剪选项，差别在于一次能看到多少个操作。

## 对 Elsewise 的启发

跨主题时，即使某个语言在下一题没有示例，也要让读者知道该列为何消失。可以显示“本题未收录”提示并保留偏好，返回有示例的题目时恢复原顺序。
