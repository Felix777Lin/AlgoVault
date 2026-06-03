# AlgoVault

> ACM 竞赛 C++ 算法模板库

## 项目简介

AlgoVault 是一个基于 VuePress 2.x 构建的 ACM 竞赛算法模板库网站，提供完整的算法模板文档，支持从飞书文档自动同步内容。

## 功能特性

- **算法模板库**：11 大类算法模板，包含数据结构、图论、动态规划、字符串、数学等
- **飞书同步**：支持从飞书文档自动同步并拆分为多个文件
- **Markdown 增强**：代码高亮、数学公式（KaTeX）、Mermaid 图表
- **暗黑模式**：支持明暗主题切换
- **本地搜索**：基于 minisearch 的全文检索
- **热更新**：开发模式下支持实时预览

## 快速开始

### 环境要求

- Node.js >= 20.x
- pnpm >= 10.x
- lark-cli（用于飞书文档同步）

### 安装依赖

```bash
corepack enable
pnpm install
```

### 配置飞书同步（可选）

如需使用飞书同步功能，请配置环境变量：

1. 复制环境变量模板：
```bash
cp .env.example .env
```

2. 编辑 `.env` 文件，填入你的飞书配置：
```env
FEISHU_APP_ID=your_app_id_here
FEISHU_APP_SECRET=your_app_secret_here
FEISHU_WIKI_TOKEN=your_wiki_token_here
FEISHU_WIKI_URL=https://your_feishu_wiki_url_here
```

### 启动开发服务器

```bash
pnpm dev
```

访问 http://localhost:8080 查看网站

### 同步飞书文档
```bash
pnpm sync:feishu
```


### 清理缓存

```bash
pnpm clean
```

## 开发工作流

### 标准开发流程

1. **启动开发服务器**（终端 1，保持运行）：
   ```bash
   pnpm dev
   ```

2. **在飞书中编辑算法模板文档**

3. **同步飞书内容**（终端 2）：
   ```bash
   pnpm sync:feishu
   ```

4. **浏览器自动刷新显示更新内容** ✅

### 飞书同步工作原理

```
飞书文档 → sync:feishu → 本地 Markdown → VuePress 热更新 → 浏览器刷新
```

- 脚本从飞书获取完整文档
- 按 `##` 一级标题自动拆分为独立文件
- 每个文件自动生成 Frontmatter（标题、时间、链接）
- VuePress 检测文件变化，触发热更新
## 技术栈

- **VuePress 2** - 静态网站生成器
- **vuepress-theme-plume** - 文档主题
- **KaTeX** - 数学公式渲染
- **Mermaid** - 图表渲染
- **Vue 3** - 前端框架
- **Vite** - 构建工具
- **lark-cli** - 飞书文档 CLI 工具


## 常见问题

### Q: 为什么需要 lark-cli？
A: lark-cli 是飞书官方提供的命令行工具，用于从飞书文档导出内容。如果不使用飞书同步功能，可以不安装。

### Q: 如何添加新的算法模板？
A: 直接在飞书文档中编辑，使用 `##` 标题创建新章节，然后运行 `pnpm sync:feishu` 同步。

### Q: 构建失败怎么办？
A: 检查 Node.js 版本是否 >= 20.x，运行 `pnpm clean` 清理缓存后重试。

## 许可证

MIT License

---

**Built with ❤️ for ACMers**
