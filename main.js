'use strict';

const { Plugin, Notice } = require('obsidian');

const ID_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789';

/**
 * Anchor Copy —— 只做一件事：
 * 把光标所在「块」或「标题」的引用目标复制到剪贴板，形如
 *   a.md#^3300039471-11-2289-2463      （块）
 *   a.md#第六章 计算机研究方法          （标题）
 * 块没有 ID 时会自动补一个。
 *
 * 配合 Cmd+K（选中文字 → [文字]() → Cmd+V）使用。
 */
module.exports = class AnchorCopyPlugin extends Plugin {
    onload() {
        this.addCommand({
            id: 'copy-block-target',
            name: '复制引用目标（块 / 标题，不含括号）',
            editorCallback: (editor, view) => this.copyTarget(editor, view),
        });
    }

    async copyTarget(editor, view) {
        try {
            const file = view && view.file;
            if (!file) {
                new Notice('没有打开的笔记。');
                return;
            }
            const cache = this.app.metadataCache.getFileCache(file) || {};

            let subpath = '';
            const heading = this.headingAtCursor(editor, cache);
            if (heading) {
                subpath = '#' + heading;
            } else {
                let id = this.blockIdAtCursor(editor, cache);
                if (!id) {
                    id = this.ensureBlockId(editor, cache);
                    if (!id) return; // 已经提示过原因
                }
                subpath = '#^' + id;
            }

            // 不能传 view.file.path：Obsidian 认为「从自己链接到自己」时只会
            // 输出锚点，文件名会被省掉。传一个别的路径当语境，才会带文件名。
            const full = this.fullLink(file, '__anchor_copy__.md', subpath, 'x');
            const target = this.extractTarget(full);
            await navigator.clipboard.writeText(target);
            new Notice('已复制目标：' + target);
        } catch (e) {
            new Notice('复制失败：' + (e && e.message ? e.message : e));
        }
    }

    /** 光标停在标题行上时，返回标题文字 */
    headingAtCursor(editor, cache) {
        const line = editor.getCursor().line;
        for (const h of cache.headings || []) {
            if (h.position && h.position.start.line === line) return h.heading;
        }
        return null;
    }

    /** 光标落在哪个块里（取包含光标且范围最小的那个） */
    blockIdAtCursor(editor, cache) {
        let offset;
        try {
            offset = editor.posToOffset(editor.getCursor());
        } catch (e) {
            return null;
        }
        let best = null;
        let bestSpan = Infinity;
        const blocks = cache.blocks || {};
        for (const id of Object.keys(blocks)) {
            const pos = blocks[id].position || {};
            const s = (pos.start && pos.start.offset) || 0;
            const e = (pos.end && pos.end.offset) || 0;
            if (offset >= s && offset <= e && e - s < bestSpan) {
                best = id;
                bestSpan = e - s;
            }
        }
        return best;
    }

    /** 光标所在块的起止行；空行、代码块返回 null */
    blockRangeAtCursor(editor, cache) {
        const cur = editor.getCursor();
        if (!editor.getLine(cur.line).trim()) {
            new Notice('光标在空行上，先点到要引用的段落里。');
            return null;
        }
        if (this.inFence(editor, cur.line)) {
            new Notice('代码块里不添加块 ID。');
            return null;
        }

        // 1) 列表项：取包含光标、范围最小的那条（最内层）
        let best = null;
        for (const item of cache.listItems || []) {
            const pos = item.position;
            if (!pos) continue;
            const s = pos.start.line;
            const e = pos.end.line;
            if (cur.line >= s && cur.line <= e && (!best || e - s < best.end - best.start)) {
                best = { start: s, end: e };
            }
        }
        if (best) return best;

        // 2) 普通段落 / 引用块 / 表格：向上下扩展到空行为止
        let s = cur.line;
        let e = cur.line;
        const n = editor.lineCount();
        while (s > 0 && editor.getLine(s - 1).trim() !== '') s--;
        while (e < n - 1 && editor.getLine(e + 1).trim() !== '') e++;

        // 表格不能把 ^id 加在行末，会破坏表格结构
        for (let i = s; i <= e; i++) {
            if (editor.getLine(i).trim().startsWith('|')) {
                new Notice('这是表格，^id 要单独放一行写在表格下方（上下各留一个空行），请手动添加。');
                return null;
            }
        }
        return { start: s, end: e };
    }

    /** 光标是否在代码围栏里 */
    inFence(editor, line) {
        let inside = false;
        for (let i = 0; i <= line; i++) {
            if (/^\s*(```|~~~)/.test(editor.getLine(i))) inside = !inside;
        }
        return inside;
    }

    /** 给当前块补一个块 ID，返回这个 ID（失败返回 null） */
    ensureBlockId(editor, cache) {
        const range = this.blockRangeAtCursor(editor, cache);
        if (!range) return null;

        const last = editor.getLine(range.end);
        const existing = last.match(/\s\^([A-Za-z0-9-]+)\s*$/);
        if (existing) return existing[1]; // 缓存还没刷新的情况下别重复加

        const id = this.newBlockId(cache);
        const ch = last.replace(/\s+$/, '').length;
        editor.replaceRange(' ^' + id, { line: range.end, ch });
        new Notice('已为该块生成 ID：^' + id);
        return id;
    }

    newBlockId(cache) {
        const used = new Set(Object.keys(cache.blocks || {}));
        for (let i = 0; i < 50; i++) {
            let id = '';
            for (let j = 0; j < 6; j++) id += ID_CHARS[Math.floor(Math.random() * ID_CHARS.length)];
            if (!used.has(id)) return id;
        }
        return 'b' + Date.now().toString(36).slice(-5);
    }

    /** 从完整链接里取出「目标」部分： [x](a.md#^id) → a.md#^id */
    extractTarget(linkText) {
        if (!linkText) return '';
        let m = linkText.match(/\]\(([^)]*)\)\s*$/);
        if (m) return m[1];
        m = linkText.match(/^\[\[([^\]|]+)(?:\|[^\]]*)?\]\]$/);
        if (m) return m[1];
        m = linkText.match(/^\(([^()]*)\)$/);
        if (m) return m[1];
        return linkText;
    }

    /** 交给 Obsidian 生成链接，尊重「Markdown 链接 / 最短路径 / URL 编码」等设置 */
    fullLink(file, sourcePath, subpath, alias) {
        try {
            const link = this.app.fileManager.generateMarkdownLink(
                file,
                sourcePath,
                subpath || undefined,
                alias || undefined
            );
            if (link) return link;
        } catch (e) {
            /* 老版本 API 没有 alias 参数，走下面的兜底 */
        }
        const base = file.path.replace(/\.md$/i, '');
        const target = encodeURI(base) + '.md' + (subpath || '');
        return alias ? '[' + alias + '](' + target + ')' : target;
    }
};