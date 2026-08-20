# 批量记录工具 (Batch Record Tool)

飞书多维表格（Lark Bitable）边栏插件 · Sidebar Plugin

[English](#english) | [中文](#中文)

## 中文

### 功能

- **批量添加记录**：一次添加 1~1000 条空记录，快速生成测试数据
- **批量删除选中记录**：删除当前视图中选中的记录
- **清空数据表**：一键清空当前数据表中的全部记录

### 适用场景

- 批量生成测试数据 / 演示数据
- 清空旧数据、快速初始化数据表
- 配合自动化流程做数据准备

### 技术栈

- TypeScript + Vite + jQuery
- 官方 SDK：[@lark-base-open/js-sdk](https://www.npmjs.com/package/@lark-base-open/js-sdk)

### 构建

```bash
npm install
npm run build   # 产物输出到 dist/
```

### 使用方式（多维表格「自定义插件」）

1. 将 `dist/` 部署到任意静态托管（如 GitHub Pages / Vercel / Cloudflare Pages）
2. 打开多维表格 → 右上角「插件」→「添加自定义插件」
3. 填入部署后的 URL 即可使用

## English

### Features

- **Batch add records**: Add 1–1000 blank records at once for test data
- **Batch delete selected records**: Remove selected records in current view
- **Clear table**: Remove all records in the current table with one click

### Stack

- TypeScript + Vite + jQuery
- Official SDK: [@lark-base-open/js-sdk](https://www.npmjs.com/package/@lark-base-open/js-sdk)

### Build

```bash
npm install
npm run build   # output to dist/
```

### Usage (Bitable "Custom Plugin")

1. Deploy `dist/` to any static hosting (GitHub Pages / Vercel / Cloudflare Pages)
2. Open a Bitable table → "Plugins" → "Add custom plugin"
3. Paste the deployed URL

---

Author: [bjaihunter](https://github.com/bjaihunter) · License: MIT
