# 001 · Awesome Cheatsheets

[返回总览](README.md) · [LeCoupa/awesome-cheatsheets](https://github.com/LeCoupa/awesome-cheatsheets) · **46,764 Stars** · 相邻样本 · 2026-12-12

**适合知道目标 API、只想确认调用形式的开发者。** [项目目录](https://github.com/LeCoupa/awesome-cheatsheets/blob/77e897d8d48c3eb087c91ec59ba1fa578fb1b907/README.md)把语言、前后端、数据库和开发工具放在一起。一个文件承载一门技术的大量常用操作，读者可以直接在仓库中查阅。

## 从查找到使用

1. 从 Languages 找到 JavaScript，或从框架分类进入对应技术。入口依据用户使用的技术划分。
2. 在单文件里按对象和方法查找。签名旁有简短注释，部分章节还附外部参考。
3. 切换到另一门语言时，需要重新选择文件并定位相近概念。例如 [Python 文件](https://github.com/LeCoupa/awesome-cheatsheets/blob/77e897d8d48c3eb087c91ec59ba1fa578fb1b907/languages/python.md)以 Markdown 整理关键字和容器，[JavaScript 文件](https://github.com/LeCoupa/awesome-cheatsheets/blob/77e897d8d48c3eb087c91ec59ba1fa578fb1b907/languages/javascript.js)采用带注释的代码。

## 样例核查

[数组方法一节](https://github.com/LeCoupa/awesome-cheatsheets/blob/77e897d8d48c3eb087c91ec59ba1fa578fb1b907/languages/javascript.js#L82-L95)列出 `arr.filter` 的回调参数和可选参数。它回答了“方法怎么写”。其中的方括号表示可选参数，直接把整行当程序复制可能出错。读者若想验证筛选偶数后的结果，还需要补充输入和回调。

## 与 Elsewise 及同类产品对照

三者都强调快速查阅。[Quick Reference](002-quick-reference.md)把内容组织成中文单页，方便扫读。Elsewise 的[数组过滤](../../src/data/idioms.json)则在一个任务下展示多种语言、输入和预期输出，少了一次跨文件匹配，但查完整 API 时需要转向语言文档。

## 对 Elsewise 的启发

若为代码卡片增加一行速查签名，应把它标成“调用形式”，保留完整示例的复制按钮。验收时检查复制内容是否含有只用于说明的占位符。
