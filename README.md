# AlgoVault

> ACM 竞赛 C++ 算法模板库

## 项目简介

AlgoVault 是一个基于 VuePress 2 + `vuepress-theme-plume` 构建的 ACM 竞赛算法模板库网站，共收录 **13 篇**算法模板文档（编号 `00` ~ `12`），内容从飞书文档通过 `lark-cli` 自动同步并按标题拆分生成。

## 功能特性

- **算法模板库**：13 篇模板，覆盖编程技巧、基础/高级数据结构、字符串、数论、组合数学、搜索、动态规划、图论、计算几何、贪心构造、排序、博弈论
- **飞书同步**：`pnpm sync:feishu` 拉取飞书文档，按 `##` 二级标题自动拆分为独立 Markdown 文件并生成 Frontmatter
- **Markdown 增强**：代码高亮与代码树（codeTree）、代码块标注（annotation）、KaTeX 数学公式、Mermaid 图表
- **暗黑模式**：明暗主题切换
- **本地搜索**：基于 minisearch 的全文检索
- **评论系统**：Giscus（基于 GitHub Discussions）
- **热更新**：开发模式下修改内容实时预览

## 技术栈

| 类别 | 使用 |
| --- | --- |
| 文档框架 | VuePress `2.0.0-rc.30` |
| 主题 | `vuepress-theme-plume` `1.0.0-rc.202` |
| 前端 | Vue 3 |
| 构建 | Vite（`@vuepress/bundler-vite`） |
| 搜索 | `@vuepress/plugin-search`（local / minisearch） |
| 数学公式 | KaTeX（`markdown.math.type: 'katex'`） |
| 图表 | Mermaid |
| 评论 | Giscus |
| 环境变量 | `dotenv` |
| 内容同步 | `lark-cli docs +fetch` |

## 目录结构

```text
AlgoVault/
├─ package.json              # 依赖与 npm scripts
├─ pnpm-lock.yaml
├─ .npmrc                    # shamefully-hoist=true
├─ .env.example              # 环境变量模板（复制为 .env 使用）
├─ scripts/
│  ├─ dev.js                 # 先同步飞书内容，再启动 VuePress dev server
│  └─ sync-feishu-cli.js     # 飞书文档同步脚本
└─ src/
   ├─ home/
   │  └─ home.md             # 首页（permalink: /）
   ├─ assets/
   │  └─ bg.png              # 首页背景图
   ├─ docs/
   │  └─ Algorithm/          # 13 篇算法模板，按 00-12 编号
   │     ├─ 00-tricks.md
   │     ├─ 01-basic-data-structures.md
   │     ├─ 02-advanced-data-structures.md
   │     ├─ 03-string-algorithms.md
   │     ├─ 04-number-theory.md
   │     ├─ 05-combinatorics.md
   │     ├─ 06-search.md
   │     ├─ 07-动态规划-dp.md
   │     ├─ 08-graph-theory.md
   │     ├─ 09-computational-geometry.md
   │     ├─ 10-常用贪心--构造.md
   │     ├─ 11-sorting.md
   │     └─ 12-game-theory.md
   └─ .vuepress/
      ├─ config.ts           # 站点与主题配置（导航栏、侧边栏、Giscus 等）
      └─ client.ts           # 客户端增强配置
```

## 环境要求

- Node.js：需满足 VuePress 2 的版本要求（约 Node 18 以上）；`package.json` 未声明 `engines`，此处未逐版本验证
- pnpm：`package.json` 通过 `packageManager` 指定 `pnpm@10.11.1`，建议用 corepack 启用
- lark-cli：仅在需要从飞书同步内容时安装，且需要一个 profile 名称**固定为 `algovault`** 的授权配置（脚本中硬编码，见下文）

## 安装依赖

```bash
corepack enable
pnpm install
```

## 配置飞书同步（可选）

不使用飞书同步、只本地预览已有内容时，可跳过本节，直接使用 `pnpm dev:nosync`。

1. 复制环境变量模板：

   ```bash
   cp .env.example .env
   ```

   在 Windows PowerShell 中可改用 `Copy-Item .env.example .env`。

2. 编辑 `.env`，这里只放首页文档（可选，**多文档配置不在这里**）：

   ```env
   # 可选：首页文档 URL，配置后同步覆盖 src/home/home.md
   FEISHU_HOME_URL=https://your-domain.feishu.cn/wiki/yyyyyyyyyyyyyyyyyyyy
   ```

3. 在 `scripts/sync.config.json` 中配置要同步的文档，可配置多篇，按数组顺序生成侧边栏分组：

   ```json
   {
     "docs": [
       {
         "dir": "Algorithm",
         "nav": "算法模板",
         "prefix": "/Algorithm/",
         "url": "https://your-domain.feishu.cn/wiki/xxxxxxxxxxxxxxxxxxxx"
       }
     ]
   }
   ```

   | 字段 | 说明 |
   |---|---|
   | `dir` | 输出目录，相对 `src/docs/`，同时作为状态对账的分组键，需唯一 |
   | `nav` | 侧边栏分组标题 |
   | `prefix` | 页面 URL 前缀，需以 `/` 开头和结尾，且全局唯一 |
   | `url` | 飞书文档地址 |

   新增一篇文档只需追加一个对象。每篇文档写入独立目录，删除保护与状态对账按文档隔离，互不影响。

4. 准备 lark-cli 授权（profile 名必须为 `algovault`，`--profile` 是 lark-cli 的全局参数）：

   ```bash
   lark-cli auth login --domain docs --profile algovault
   ```

   > 若文档位于飞书知识库（wiki），可能还需要追加 `--domain wiki`；该组合未在本项目中被验证。

   同步脚本实际执行的命令为：

   ```bash
   lark-cli docs +fetch --doc "<文档 url>" --format json --doc-format markdown --profile algovault
   ```

## 内容同步流程（lark-cli）

`pnpm sync:feishu` 执行 `scripts/sync-feishu-cli.js`，流程如下：

1. `dotenv` 从**项目根目录**读取 `.env`（仅首页 URL），并从 `scripts/sync.config.json` 读取多文档配置
2. 对每篇文档调用 `lark-cli docs +fetch` 拉取 Markdown（`--format json --doc-format markdown`，读取 `data.document.content`，并清除导出残留的 `<title>` / `<readonly-block>` 标签）
3. 按 `## ` 二级标题把整篇文档拆分为多个章节
4. 由章节标题生成文件名与永久链接，permalink 前缀来自配置中的 `prefix`：
   - 标题形如 `三、字符串算法` 时，中文序号转为两位数字，标题文本经 `SLUG_MAP` 映射为英文 slug，得到 `03-string-algorithms.md`
   - 未命中 `SLUG_MAP` 的标题直接由标题文本生成 slug，可能保留中文
5. 为每个文件生成 Frontmatter：

   ```markdown
   ---
   title: 三、字符串算法
   createTime: 2026/06/06
   permalink: /Algorithm/03-string-algorithms/
   comment: true
   ---
   ```

6. 与已有文件逐字节比较：内容相同的跳过，不同的原子写回；`createTime` 复用旧值
7. 本次未生成的文件移入 `.sync/trash/<dir>/<时间戳>/` 而不是直接删除；当章节数低于上次的 60% 时阻止删除，需显式加 `--allow-delete` 才会执行
8. 生成 `src/.vuepress/docs-nav.ts`，`config.ts` 据此自动注册侧边栏，新增章节无需手改导航
9. 若配置了 `FEISHU_HOME_URL`，则把该文档写入 `src/home/home.md`（Frontmatter 固定为 `title: AlgoVault`、`permalink: /`）

整体链路：

```text
飞书文档 → pnpm sync:feishu → 本地 Markdown → VuePress 热更新 → 浏览器刷新
```

## 质量校验

```bash
pnpm check
```

检查项：

- **配置合法性**：`dir` / `prefix` 唯一且格式正确，`url` 为 http(s) 地址；
- **导航覆盖**：每个页面都能在 `docs-nav.ts` 中找到，导航条目也都有对应页面；
- **permalink 一致性**：Frontmatter 的 permalink 必须等于「前缀 + 文件名」，且全局唯一；
- **站内死链**：Markdown 中以 `/` 开头的链接必须能匹配到已生成页面（图片、压缩包等静态资源除外）。

同步时另有两项强校验：配置不合法直接中止；同一文档内多个章节映射到同一文件名时报错并停止写入，避免相互覆盖。

## 本地开发

```bash
pnpm dev
```

该命令先执行一次飞书同步，再启动 VuePress 开发服务器（`vuepress dev src --host localhost --clean-cache`）。默认端口为 VuePress 的 8080，脚本未显式指定端口，访问 http://localhost:8080/AlgoVault/ 即可（`base` 为 `/AlgoVault/`）。

未配置 `scripts/sync.config.json` 或其中 `docs` 为空时，同步会输出 `ERROR: 同步配置中没有文档…`，随后开发服务器仍会正常启动。只想预览本地内容时可用：

```bash
pnpm dev:nosync
```

### npm scripts 一览

| 命令 | 实际执行 | 说明 |
| --- | --- | --- |
| `pnpm dev` | `node scripts/dev.js` | 同步飞书内容 + 启动 dev server |
| `pnpm dev:nosync` | `vuepress dev src --host localhost --clean-cache` | 跳过飞书同步，仅启动 dev server（仍会清理缓存） |
| `pnpm build` | `vuepress build src` | 生产构建 |
| `pnpm clean` | `vuepress clean src` | 清理 VuePress 缓存与临时文件 |
| `pnpm sync:feishu` | `node scripts/sync-feishu-cli.js` | 仅同步飞书内容 |
| `pnpm test` | `node --test` | 运行同步脚本的单元测试 |
| `pnpm check` | `node scripts/check-docs.js` | 质量校验：配置合法性、导航覆盖、permalink 一致性、站内死链 |

## 构建与部署

```bash
pnpm build
```

构建产物输出到 `src/.vuepress/dist`（已被 `.gitignore` 忽略），可直接部署到任意静态托管。

注意事项：

- `src/.vuepress/config.ts` 中 `base: '/AlgoVault/'`，对应 GitHub Pages 项目站点地址 `https://felix777lin.github.io/AlgoVault/`；若改为自定义域名或部署到根路径，需同步把 `base` 改回 `/`
- 部署走 GitHub Pages：推送到 `master` 后由 [deploy.yml](.github/workflows/deploy.yml) 自动执行 `pnpm test` → `pnpm check` → `pnpm build` 并发布 `src/.vuepress/dist`
- 首次使用需在仓库 Settings → Pages 中把 Source 设为 **GitHub Actions**；私有仓库使用 Pages 需要 GitHub Pro，免费账号需将仓库设为公开
- 仓库内的 `vercel.json` 保留为备用的静态托管配置，未接入自动化流程

## 如何新增或修改算法模板

1. 在飞书文档中编辑内容，使用 `##` 标题新增章节
2. 运行 `pnpm sync:feishu` 生成对应 Markdown，侧边栏与导航会自动更新，无需手改 `config.ts`
3. 新增章节若希望得到英文文件名，需要在 `scripts/sync-feishu-cli.js` 的 `SLUG_MAP` 中补充映射
4. 若要新增一整篇文档（而不是章节），在 `scripts/sync.config.json` 的 `docs` 中追加一条 `{ dir, nav, prefix, url }` 即可，脚本会写入独立目录并生成新的侧边栏分组

## 常见问题

### Q: 为什么需要 lark-cli？

A: 同步脚本通过 `lark-cli docs +fetch` 导出飞书文档内容。不使用飞书同步功能时可以不安装。

### Q: 同步时报 `ERROR: 同步配置中没有文档` 或无法读取配置？

A: 检查 `scripts/sync.config.json` 是否存在、JSON 是否合法、`docs` 数组是否至少有一条。`.env` 现在只用于可选的 `FEISHU_HOME_URL`，`FEISHU_APP_ID`、`FEISHU_APP_SECRET`、`FEISHU_WIKI_TOKEN` 等名字在代码中**没有**任何引用。

### Q: 同步没有任何输出/内容未更新？

A: 优先检查 lark-cli 是否已用 `--profile algovault` 完成授权；其次确认飞书文档中确实存在 `##` 二级标题——没有二级标题时脚本不会生成任何内容。

### Q: 构建失败怎么办？

A: 先确认 Node.js 版本满足 VuePress 2 要求，再执行 `pnpm clean` 清理缓存后重试。

## 已知限制

- **同步缓存默认关闭**：`pnpm sync:feishu` 每次都会真实调用 lark-cli，避免改完飞书后读到旧内容；如需 5 分钟缓存（写入项目根目录 `.cache/`），执行 `node scripts/sync-feishu-cli.js --cache`
- **同步失败会返回非 0 退出码**：`pnpm dev` 捕获失败后会打印警告并使用本地已有内容继续启动
- **`createTime` 只在首次生成时写入**：后续同步沿用已有文件的创建时间，不会随同步日期变化
- **lark-cli profile 硬编码**为 `algovault`，无法通过环境变量修改
- **侧边栏自动生成**：同步时生成 `src/.vuepress/docs-nav.ts`（包含全部分组），由 `config.ts` 引入，新增章节或新增文档都会自动出现在侧边栏
- **删除有保护**：每篇文档自己目录下本次未生成的 `.md` 会移入 `.sync/trash/<dir>/<时间戳>/`；当本次解析到的章节数低于该文档上次的 60% 时会阻止删除，确认无误后可加 `--allow-delete` 强制执行
- **同步状态记录在 `.sync/state.json`**：按文档分组记录章节数、每页内容 hash 与首次同步时间；从配置中移除的文档会清理其状态，但本地目录只提示不自动删除
- **文件名与永久链接可能包含中文**：未在 `SLUG_MAP` 中登记的标题会生成中文 slug，需要在 `SLUG_MAP` 补一条映射
- **评论依赖 Giscus 外部服务**：`config.ts` 中固定仓库 `Felix777Lin/AlgoVault`，需仓库公开并安装 giscus App 才能正常加载
- **`base` 固定为 `/AlgoVault/`**：对应 GitHub Pages 项目站点；改用自定义域名或根路径部署时需同步修改
- `package.json` 未声明 `engines`，Node 版本要求以 VuePress 2 官方文档为准

## 许可证

MIT License

---

**Built with ❤️ for ACMers**
