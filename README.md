# Anchor Copy

[English](#english) · [中文](#中文)

> A tiny Obsidian plugin that copies the **link target** of a block or heading — not a whole link — so `Cmd+K` can be filled in with a single paste.
>
> 一个只做一件事的 Obsidian 插件：复制「块 / 标题」的**引用目标**，而不是完整链接，让 `Cmd+K` 一次粘贴就能填满。

---

## English

### 🤔 The problem

When you select a sentence and hit `Cmd+K`, Obsidian gives you `[your sentence]()`. Now you need to fill the parentheses with a target, e.g.

```
传播研究方法与论文写作——对180篇文章的观察.md#^3300039471-11-2289-2463
```

But every "copy block link" plugin — Copy Block Link, Block Link Plus, Fluent Block Link, Easy Copy — hands you a **complete link**: `[note](note.md#^id)` or `[[note#^id]]`. Paste that inside the parentheses and you get `[text]([note](note.md#^id))`, so you end up deleting brackets by hand every single time. 😩

Anchor Copy gives you exactly the part you need.

### 📦 Install

**Manual**

1. Download `main.js` and `manifest.json` from the [latest release](../../releases/latest);
2. Put them in `<your vault>/.obsidian/plugins/anchor-copy/` (on macOS `.obsidian` is hidden — press `Cmd+Shift+.` to reveal);
3. `Cmd+P` → `Reload app without saving`;
4. Settings → Community plugins → enable **Anchor Copy**.

**BRAT** — add this repository's URL in `BRAT` → `Add Beta plugin`.

### ✨ Usage

One command: **Copy link target (block / heading)**. It adapts to where your cursor is.

#### 📌 Cursor inside a paragraph → block anchor

```markdown
This paragraph has no block ID yet.
```

Run the command. If the block has no ID, one is generated first (a 6-character ID at the end of the block, same rule Obsidian uses):

```markdown
This paragraph has no block ID yet. ^qa8n8p
```

Clipboard: `some note.md#^qa8n8p`.

#### 🔖 Cursor on a heading → section anchor

```markdown
## Chapter 6 · Computational Methods
```

Clipboard: `some note.md#Chapter 6 · Computational Methods` — clicking it jumps to the section.

#### ⌨️ With `Cmd+K`

1. In note B, select the sentence you want to show → `Cmd+K` → `[your sentence]()`;
2. In note A, put the cursor on the paragraph you want to cite → run the command;
3. Back in note B → `Cmd+V`.

```markdown
[that one sentence](some note.md#^3300039471-11-2289-2463)
```

Two steps instead of six. 🎉

### ⚠️ Edge cases

| Situation | What happens |
|---|---|
| Cursor on an empty line | Asks you to click into a paragraph first |
| Cursor inside a code fence | Refuses — no block IDs in code |
| Cursor inside a table | Refuses — a table's `^id` must sit on its own line below the table (blank line above and below), so you add it manually |
| Block already has an ID | Copies it, never adds a duplicate |
| List item | Treats the whole item as the block, ID goes at the end of its last line |
| Multi-line paragraph | ID goes at the end of the last line only |

### ⌨️ Suggested hotkey

Settings → Hotkeys → search `Anchor Copy` → **Copy link target** → bind `Cmd+Shift+Q` (`Cmd+Q` is often taken by Copy Block Link).

### 🧩 Compatibility

- Obsidian **1.5.0** and above.
- Links are produced by Obsidian's own `generateMarkdownLink`, so they respect your settings (Markdown links / shortest path / URL encoding) and match the links already in your vault.
- Only stable APIs are used: `metadataCache`, `fileManager`, `editor`.
- Tested on desktop; mobile should work (`navigator.clipboard`) but is untested.

### 🛠 Development

No build step — `main.js` is the runnable source. Edit it, reload Obsidian, done.

```
manifest.json   # plugin metadata
main.js         # all the logic, under 200 lines
versions.json   # version map for BRAT
```

### 📄 License

[MIT](LICENSE)

---

## 中文

### 🤔 它解决什么问题

选中一句话按 `Cmd+K`，Obsidian 会包出 `[我的一小句话]()`。此时括号里需要填的是**目标**：

```
传播研究方法与论文写作——对180篇文章的观察.md#^3300039471-11-2289-2463
```

但所有"复制块链接"的插件（Copy Block Link、Block Link Plus、Fluent Block Link、Easy Copy……）给的都是**完整链接** `[笔记](笔记.md#^id)` 或 `[[笔记#^id]]`——它们的用途是直接粘进正文。粘进括号里就变成 `[文字]([笔记](笔记.md#^id))`，于是每次都要手删一遍括号。😩

Anchor Copy 只给你括号里那一截。

### 📦 安装

**手动**

1. 从 [最新 Release](../../releases/latest) 下载 `main.js` 和 `manifest.json`；
2. 放进 `<你的库>/.obsidian/plugins/anchor-copy/`（macOS 上 `.obsidian` 是隐藏目录，按 `Cmd+Shift+.` 可见）；
3. Obsidian 里 `Cmd+P` → `Reload app without saving`；
4. 设置 → 第三方插件 → 启用 **Anchor Copy**。

**BRAT** —— 添加本仓库地址即可（`BRAT` → `Add Beta plugin`）。

### ✨ 用法

只有一条命令：**复制引用目标（块 / 标题，不含括号）**。光标放哪儿，它就复制哪种目标。

#### 📌 光标在正文段落里 → 块的锚点

```markdown
这段文字原来没有块 ID。
```

执行命令。如果这段还没有 ID，插件会先在段末补一个 6 位 ID（规则和 Obsidian 原生一致），然后复制：

```markdown
这段文字原来没有块 ID。 ^qa8n8p
```

剪贴板：`某笔记.md#^qa8n8p`。

#### 🔖 光标在标题行上 → 整节的锚点

```markdown
## 第六章 计算机研究方法
```

剪贴板：`某笔记.md#第六章 计算机研究方法`，点过去直接跳到这一节。

#### ⌨️ 配合 `Cmd+K`

1. 在 B 笔记里选中想显示的那句话 → `Cmd+K` → `[我的一小句话]()`；
2. 到 A 笔记里把光标放到要引用的段落 → 执行命令；
3. 回到 B 笔记 → `Cmd+V`。

```markdown
[我的一小句话](传播研究方法与论文写作——对180篇文章的观察.md#^3300039471-11-2289-2463)
```

从六步变两步。🎉

### ⚠️ 边界行为

| 情况 | 行为 |
|---|---|
| 光标在空行上 | 提示先点到段落里，不复制 |
| 光标在代码块（``` 围栏内） | 拒绝，代码块里不加块 ID |
| 光标在表格里 | 拒绝，表格的 `^id` 必须单独一行写在表格下方（上下各留空行），请手动添加 |
| 块已经有 ID | 直接复制，不会重复加 |
| 列表项 | 按整个列表项计算，ID 加在列表项最后一行行末 |
| 多行段落 | ID 只加在最后一行行末 |

### ⌨️ 建议的快捷键

设置 → 快捷键 → 搜索 `Anchor Copy` → **复制引用目标** → 绑 `Cmd+Shift+Q`（`Cmd+Q` 常被 Copy Block Link 占用）。

### 🧩 兼容性

- Obsidian **1.5.0** 及以上。
- 链接由 Obsidian 自己的 `generateMarkdownLink` 生成，会遵循「使用 Markdown 链接 / 最短路径 / URL 编码」等设置，因此与库里已有链接风格一致。
- 只使用 `metadataCache`、`fileManager`、`editor` 等稳定 API。
- 桌面端验证过；移动端理论上可用（`navigator.clipboard`），未实测。

### 🛠 开发

没有构建步骤，`main.js` 就是可直接运行的源码，改完 reload 即可。

```
manifest.json   # 插件元信息
main.js         # 全部逻辑，不到 200 行
versions.json   # 供 BRAT 解析的版本映射
```

### 📄 许可

[MIT](LICENSE)