# 005 · Hyperpolyglot

[返回总览](README.md) · [clarkgrubb/hyperpolyglot](https://github.com/clarkgrubb/hyperpolyglot) · **486 Stars** · 直接样本 · 2026-12-12

**最适合围绕固定语言组合连续扫读。** [站点首页](https://hyperpolyglot.org/)按语言组分表，例如 Node.js、PHP、Python 和 Ruby 共用一张表。行代表操作，列代表语言。

## 从查找到使用

1. 选择包含目标语言的表格，沿页内目录跳到集合、字符串等分组。
2. 横向比较一项操作，纵向查看邻近操作。每次换任务时列的位置保持一致。
3. 通过操作名链接进入补充说明。短表达式留在表格里，解释放到后面，便于连续扫读。

## 样例核查

[脚本语言表的过滤行](https://github.com/clarkgrubb/hyperpolyglot/blob/eac5b8c2e5d29b7a108fc64555e28e91ac892dff/markup/scripting#L1206-L1212)将数组方法、Python 的两种写法、PHP 的数组过滤和 Ruby 的选择操作排在一起。相邻的映射与归约操作沿用相同的列，方便把多个操作连起来查。

## 与 Elsewise 及同类产品对照

与 Elsewise 都能在同一视野中比较多种语言。这里优先保证多行可见，长解释需要跳转。Elsewise 的详情为版本说明、代码和来源留出更多空间。[Hyperpolymorph](011-hyperpolymorph.md)针对跨表选语言的限制改造了选列方式。

## 对 Elsewise 的启发

先为“集合与迭代”做紧凑预览，仅展示两至三门已选语言和几个操作的短写法。详细解释仍链接到原页面。若窄屏隐藏了部分列，应让读者始终知道当前代码属于哪一门语言。
