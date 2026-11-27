import { exec } from 'child_process';
import { createHash } from 'node:crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { config } from 'dotenv';
config({ quiet: true });

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(ROOT_DIR, 'sync.config.json');
const HOME_DIR = path.join(ROOT_DIR, '../src/home');
const CACHE_DIR = path.join(ROOT_DIR, '../.cache');
const STATE_PATH = path.join(ROOT_DIR, '../.sync/state.json');
const TRASH_ROOT = path.join(ROOT_DIR, '../.sync/trash');
const NAV_FILE = path.join(ROOT_DIR, '../src/.vuepress/docs-nav.ts');
// 章节数骤降时整体阻止删除，避免一次不完整的拉取清空目录
const MIN_KEEP_RATIO = 0.6;

const SLUG_MAP = {
  '编程技巧相关操作': 'tricks',
  '基础数据结构': 'basic-data-structures',
  '高级数据结构': 'advanced-data-structures',
  '字符串算法': 'string-algorithms',
  '数论': 'number-theory',
  '组合数学': 'combinatorics',
  '搜索': 'search',
  '动态规划': 'dynamic-programming',
  '动态规划-dp': 'dynamic-programming',
  '图论': 'graph-theory',
  '计算几何': 'computational-geometry',
  '贪心': 'greedy',
  '常用贪心--构造': 'greedy',
  '排序': 'sorting',
  '排序专题': 'sorting',
  '博弈论': 'game-theory',
  '通用算法模板': 'general-templates',
  '位运算专题': 'bit-operations',
  '高精度专题': 'big-integer',
  '附录': 'appendix',
};

const CHINESE_NUM_MAP = { '零': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };

const execute = (cmd) => new Promise((resolve, reject) => {
  exec(cmd, { timeout: 30000 }, (error, stdout, stderr) =>
    error ? reject({ error, stderr }) : resolve({ stdout, stderr })
  );
});

function md5(str) {
  return createHash('md5').update(str, 'utf8').digest('hex');
}

async function ensureCacheDir() {
  try { await fs.access(CACHE_DIR); }
  catch { await fs.mkdir(CACHE_DIR, { recursive: true }); }
}

async function getCacheKey(url) {
  return md5(url);
}

async function readCache(url) {
  try {
    const key = await getCacheKey(url);
    const cachePath = path.join(CACHE_DIR, `${key}.json`);
    const data = await fs.readFile(cachePath, 'utf-8');
    const cache = JSON.parse(data);
    if (cache.expire > Date.now()) {
      return cache.content;
    }
  } catch {}
  return null;
}

async function writeCache(url, content) {
  try {
    await ensureCacheDir();
    const key = await getCacheKey(url);
    const cachePath = path.join(CACHE_DIR, `${key}.json`);
    await fs.writeFile(cachePath, JSON.stringify({
      content,
      expire: Date.now() + 300000
    }), 'utf-8');
  } catch {}
}

// 去掉 lark-cli 导出内容中的文档级残留标签
function cleanMarkdown(content) {
  return content
    .replace(/<title>[\s\S]*?<\/title>\s*/g, '')
    .replace(/<readonly-block[^>]*><\/readonly-block>\s*/g, '');
}

async function fetchDoc(url, profile = 'algovault', options = {}) {
  if (options.useCache) {
    const cached = await readCache(url);
    if (cached) {
      console.log('  (使用缓存)');
      return cached;
    }
  }

  try {
    const { stdout } = await execute(`lark-cli docs +fetch --doc "${url}" --format json --doc-format markdown --profile ${profile}`);
    const result = JSON.parse(stdout);
    const raw = result.ok ? (result.data?.markdown ?? result.data?.document?.content) : null;
    const content = raw ? cleanMarkdown(raw) : null;
    if (content && options.useCache) await writeCache(url, content);
    return content;
  } catch (err) {
    console.error('ERROR: 获取文档失败:', err.stderr || err.error?.message);
    return null;
  }
}

function parseChineseNumber(chineseNum) {
  if (chineseNum === '零') return 0;
  if (chineseNum === '十') return 10;
  if (chineseNum.length === 1) return CHINESE_NUM_MAP[chineseNum] || 0;
  if (chineseNum.startsWith('十')) {
    const second = chineseNum.slice(1);
    return 10 + (second ? CHINESE_NUM_MAP[second] || 0 : 0);
  }
  return 0;
}

function parseSectionNumber(title) {
  const match = title.match(/^([零一二三四五六七八九十]+)[、.．]/);
  return match ? parseChineseNumber(match[1]) : null;
}

function titleToSlug(title) {
  const cleanTitle = title
    .replace(/^[零一二三四五六七八九十]+[、.．]\s*/, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\u4e00-\u9fa5a-zA-Z0-9-]/g, '')
    .toLowerCase();

  return SLUG_MAP[cleanTitle] || (cleanTitle || 'untitled');
}

function todayString() {
  const now = new Date();
  return `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
}

function splitByH2(content) {
  const lines = content.split('\n');
  const sections = [];
  let currentTitle = null, currentLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('## ')) {
      if (currentTitle) sections.push({ title: currentTitle, body: currentLines.join('\n') });
      currentTitle = line.replace(/^##\s+/, '').trim();
      currentLines = [line];
    } else if (currentTitle) {
      currentLines.push(line);
    }
  }
  if (currentTitle) sections.push({ title: currentTitle, body: currentLines.join('\n') });

  return sections.map(({ title, body }) => {
    const num = parseSectionNumber(title);
    const slug = titleToSlug(title);
    const baseName = num !== null ? `${String(num).padStart(2, '0')}-${slug}` : slug;
    return { title, baseName, body: body.trim() };
  });
}

// 读取已有页面的 createTime，保证同步时不会把创建时间改成当天
async function readCreateTime(filePath) {
  try {
    const existing = await fs.readFile(filePath, 'utf-8');
    const match = existing.match(/^---\n[\s\S]*?^createTime:\s*(.+?)\s*$/m);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

// 原子写入：先写临时文件再重命名，避免中断留下半截文件
async function writeFileAtomic(filePath, content) {
  const tmpPath = `${filePath}.tmp`;
  await fs.writeFile(tmpPath, content, 'utf-8');
  await fs.rename(tmpPath, filePath);
}

function buildPageContent(section, createTime, prefix) {
  const frontmatter = `---\ntitle: ${section.title}\ncreateTime: ${createTime}\npermalink: ${prefix}${section.baseName}/\ncomment: true\n---\n`;
  return frontmatter + section.body + '\n';
}

async function getExistingFiles(docsDir) {
  try {
    const files = await fs.readdir(docsDir);
    return new Set(files.filter(f => f.endsWith('.md')));
  } catch {
    return new Set();
  }
}

async function fileContentEquals(filePath, content) {
  try {
    const existing = await fs.readFile(filePath, 'utf-8');
    return existing === content;
  } catch {
    return false;
  }
}

async function readState() {
  try {
    return JSON.parse(await fs.readFile(STATE_PATH, 'utf-8'));
  } catch {
    return { docs: {} };
  }
}

async function writeState(state) {
  await fs.mkdir(path.dirname(STATE_PATH), { recursive: true });
  await writeFileAtomic(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`);
}

// 兼容旧版单文档状态：首次读取时迁移到 docs.<dir> 下
function getDocState(state, dir) {
  if (!state.docs) {
    state.docs = {};
    if (state.pages || state.lastSectionCount) {
      state.docs[dir] = {
        lastSectionCount: state.lastSectionCount || 0,
        lastSyncedAt: state.lastSyncedAt,
        pages: state.pages || {},
      };
      delete state.pages;
      delete state.lastSectionCount;
      delete state.lastSyncedAt;
    }
  }
  if (!state.docs[dir]) state.docs[dir] = { lastSectionCount: 0, pages: {} };
  return state.docs[dir];
}

// 纯函数：章节数骤降时阻止删除，只有数量合理或显式 --allow-delete 才允许
function computeToDelete(existingFiles, newFiles, lastSectionCount, currentSectionCount, allowDelete = false) {
  const candidates = [...existingFiles].filter(f => !newFiles.has(f));
  if (candidates.length === 0) return { deletable: [], blocked: [] };
  const threshold = Math.floor((lastSectionCount || 0) * MIN_KEEP_RATIO);
  const safe = allowDelete || currentSectionCount >= threshold;
  return safe ? { deletable: candidates, blocked: [] } : { deletable: [], blocked: candidates };
}

// 配置校验：目录与 URL 前缀必须唯一且格式合法，错误一次性列出
function validateConfig(cfg) {
  if (!cfg || !Array.isArray(cfg.docs) || cfg.docs.length === 0) {
    return ['docs 必须是非空数组'];
  }

  const errors = [];
  const seenDir = new Map();
  const seenPrefix = new Map();

  cfg.docs.forEach((doc, i) => {
    const at = `docs[${i}]`;
    if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
      errors.push(`${at} 必须是对象`);
      return;
    }

    for (const key of ['dir', 'nav', 'prefix', 'url']) {
      if (typeof doc[key] !== 'string' || doc[key].trim() === '') {
        errors.push(`${at}.${key} 缺失或不是非空字符串`);
      }
    }

    if (typeof doc.dir === 'string' && doc.dir) {
      if (!/^[A-Za-z0-9_-]+$/.test(doc.dir)) {
        errors.push(`${at}.dir "${doc.dir}" 只能包含字母、数字、下划线和连字符`);
      }
      if (seenDir.has(doc.dir)) errors.push(`${at}.dir 与 docs[${seenDir.get(doc.dir)}].dir 重复: ${doc.dir}`);
      else seenDir.set(doc.dir, i);
    }

    if (typeof doc.prefix === 'string' && doc.prefix) {
      if (!doc.prefix.startsWith('/') || !doc.prefix.endsWith('/')) {
        errors.push(`${at}.prefix "${doc.prefix}" 必须以 / 开头和结尾`);
      }
      if (/\s/.test(doc.prefix)) errors.push(`${at}.prefix 不能包含空白字符`);
      if (seenPrefix.has(doc.prefix)) errors.push(`${at}.prefix 与 docs[${seenPrefix.get(doc.prefix)}].prefix 重复: ${doc.prefix}`);
      else seenPrefix.set(doc.prefix, i);
    }

    if (typeof doc.url === 'string' && doc.url && !/^https?:\/\//.test(doc.url)) {
      errors.push(`${at}.url "${doc.url}" 必须是 http(s) 地址`);
    }
  });

  return errors;
}

// 同一文档内不同章节映射到同一文件名会相互覆盖，必须提前发现
function findDuplicateFiles(sections) {
  const byFile = new Map();
  for (const section of sections) {
    const file = `${section.baseName}.md`;
    if (!byFile.has(file)) byFile.set(file, []);
    byFile.get(file).push(section.title);
  }
  return [...byFile.entries()]
    .filter(([, titles]) => titles.length > 1)
    .map(([file, titles]) => ({ file, titles }));
}

async function moveToTrash(docsDir, fileNames, namespace) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dir = path.join(TRASH_ROOT, namespace, stamp);
  await fs.mkdir(dir, { recursive: true });
  for (const name of fileNames) {
    await fs.rename(path.join(docsDir, name), path.join(dir, name));
  }
  return dir;
}

function buildNavGroup(doc, sections) {
  return {
    base: doc.prefix,
    text: doc.nav,
    items: sections.map(({ title, baseName }) => ({ text: title, link: `${doc.prefix}${baseName}/` })),
  };
}

async function writeNav(groups) {
  const content = `// 由 scripts/sync-feishu-cli.js 自动生成，请勿手动修改\nexport interface DocsNavItem {\n  text: string\n  link: string\n}\n\nexport interface DocsNavGroup {\n  base: string\n  text: string\n  items: DocsNavItem[]\n}\n\nexport const docsNav: DocsNavGroup[] = ${JSON.stringify(groups, null, 2)}\n`;
  if (await fileContentEquals(NAV_FILE, content)) return false;
  await writeFileAtomic(NAV_FILE, content);
  return true;
}

async function readConfig() {
  return JSON.parse(await fs.readFile(CONFIG_PATH, 'utf-8'));
}

async function syncDoc(doc, options = {}) {
  const docsDir = path.join(ROOT_DIR, '..', 'src', 'docs', doc.dir);
  const label = `同步耗时(${doc.dir})`;
  console.time(label);

  const content = options.content !== undefined ? options.content : await fetchDoc(doc.url, 'algovault', { useCache: options.useCache });
  if (!content) {
    console.timeEnd(label);
    console.error(`ERROR: 无法获取文档 ${doc.dir}，未写入任何文件`);
    return { ok: false };
  }

  const sections = splitByH2(content);
  if (sections.length === 0) {
    console.timeEnd(label);
    console.error(`ERROR: 文档 ${doc.dir} 中未解析到任何 ## 章节，已跳过写入以避免误删`);
    return { ok: false };
  }

  const duplicates = findDuplicateFiles(sections);
  if (duplicates.length > 0) {
    console.timeEnd(label);
    console.error(`ERROR: 文档 ${doc.dir} 中存在章节映射到同一文件，已中止以避免相互覆盖：`);
    duplicates.forEach(({ file, titles }) => console.error(`  - ${file} ← ${titles.join(' / ')}`));
    console.error('  请在 SLUG_MAP 中为其中有冲突的标题补充不同的英文映射后重试');
    return { ok: false };
  }

  const existingFiles = await getExistingFiles(docsDir);
  const state = await readState();
  const docState = getDocState(state, doc.dir);
  const newFiles = new Set(sections.map(s => `${s.baseName}.md`));
  const { deletable, blocked } = computeToDelete(
    existingFiles,
    newFiles,
    docState.lastSectionCount,
    sections.length,
    options.allowDelete === true,
  );

  const toWrite = [];
  const skipped = [];
  const today = todayString();
  await fs.mkdir(docsDir, { recursive: true });

  for (const section of sections) {
    const fileName = `${section.baseName}.md`;
    const filePath = path.join(docsDir, fileName);
    const createTime = (await readCreateTime(filePath)) || today;
    const newContent = buildPageContent(section, createTime, doc.prefix);
    if (await fileContentEquals(filePath, newContent)) {
      skipped.push(fileName);
    } else {
      toWrite.push({ fileName, content: newContent });
    }
  }

  if (blocked.length > 0) {
    console.log(`\n已阻止删除 ${blocked.length} 个文件：本次只解析到 ${sections.length} 个章节，低于上次的 ${Math.round(MIN_KEEP_RATIO * 100)}%`);
    blocked.forEach(f => console.log(`  ⚠ ${f}`));
    console.log('  确认文档确实删除了这些章节后，可加 --allow-delete 重新执行');
  }

  if (deletable.length > 0) {
    const trashDir = await moveToTrash(docsDir, deletable, doc.dir);
    console.log(`\n移入回收目录 ${path.relative(ROOT_DIR, trashDir)} (${deletable.length}个):`);
    deletable.forEach(f => console.log(`  - ${f}`));
  }

  if (skipped.length > 0) {
    console.log(`\n跳过未修改的文件 (${skipped.length}个)`);
  }

  if (toWrite.length > 0) {
    console.log(`\n写入更新的文件 (${toWrite.length}个):`);
    for (const file of toWrite) {
      await writeFileAtomic(path.join(docsDir, file.fileName), file.content);
      console.log(`  ✓ ${file.fileName}`);
    }
  }

  // 只有成功写入后才更新状态，失败不会污染对账数据
  const nowIso = new Date().toISOString();
  const pages = {};
  for (const section of sections) {
    const fileName = `${section.baseName}.md`;
    pages[fileName] = {
      title: section.title,
      hash: md5(section.body),
      firstSeenAt: docState.pages?.[fileName]?.firstSeenAt || today,
      lastSyncedAt: nowIso,
    };
  }
  docState.lastSectionCount = sections.length;
  docState.lastSyncedAt = nowIso;
  docState.pages = pages;
  await writeState(state);

  console.log(`\n共处理 ${sections.length} 个章节`);
  if (toWrite.length === 0 && deletable.length === 0 && blocked.length === 0) {
    console.log('✓ 无任何变更');
  } else {
    console.log('✓ 文档同步完成');
  }
  console.timeEnd(label);
  return { ok: true, group: buildNavGroup(doc, sections) };
}

async function syncHome(url, options = {}) {
  const content = await fetchDoc(url, 'algovault', { useCache: options.useCache });
  if (!content) {
    console.error('ERROR: 无法获取首页内容');
    return false;
  }

  const filePath = path.join(HOME_DIR, 'home.md');
  const createTime = (await readCreateTime(filePath)) || todayString();
  const frontmatter = `---\ntitle: AlgoVault\ncreateTime: ${createTime}\npermalink: /\n---\n`;
  const newContent = frontmatter + content;

  if (await fileContentEquals(filePath, newContent)) {
    console.log('✓ 首页无变更');
  } else {
    await writeFileAtomic(filePath, newContent);
    console.log('✓ 首页同步完成');
  }
  return true;
}

async function main() {
  console.log('飞书文档同步工具 v2.1');
  console.log('='.repeat(45));

  let cfg;
  try {
    cfg = await readConfig();
  } catch (err) {
    console.error(`ERROR: 无法读取同步配置 ${path.relative(ROOT_DIR, CONFIG_PATH)}: ${err.message}`);
    process.exitCode = 1;
    return;
  }

  if (!Array.isArray(cfg.docs) || cfg.docs.length === 0) {
    console.error('ERROR: 同步配置中没有文档，请在 scripts/sync.config.json 的 docs 中至少配置一条');
    process.exitCode = 1;
    return;
  }

  const configErrors = validateConfig(cfg);
  if (configErrors.length > 0) {
    console.error('ERROR: 同步配置校验失败：');
    configErrors.forEach(e => console.error(`  - ${e}`));
    process.exitCode = 1;
    return;
  }

  const useCache = process.argv.includes('--cache');
  const allowDelete = process.argv.includes('--allow-delete');
  const results = [];

  for (const doc of cfg.docs) {
    console.log(`\n同步文档 ${doc.dir}（${doc.nav}）...`);
    results.push(await syncDoc(doc, { useCache, allowDelete }));
  }

  // 配置中已移除的文档：清掉状态，并提示残留目录
  const state = await readState();
  const validDirs = new Set(cfg.docs.map(d => d.dir));
  let pruned = false;
  for (const key of Object.keys(state.docs || {})) {
    if (!validDirs.has(key)) {
      delete state.docs[key];
      pruned = true;
    }
  }
  if (pruned) await writeState(state);

  try {
    const entries = await fs.readdir(path.join(ROOT_DIR, '../src/docs'), { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && !validDirs.has(entry.name)) {
        console.warn(`WARN: src/docs/${entry.name} 不在同步配置中，页面仍会被构建，如需移除请手动删除`);
      }
    }
  } catch {}

  const allOk = results.every(r => r.ok);
  if (allOk) {
    const navChanged = await writeNav(results.map(r => r.group));
    console.log(navChanged ? '\n✓ 导航已更新' : '\n✓ 导航无变化');
  } else {
    console.error('\nERROR: 有文档同步失败，导航未更新');
    process.exitCode = 1;
  }

  const homeUrl = process.env.FEISHU_HOME_URL;
  if (homeUrl) {
    console.log('\n同步首页...');
    const homeOk = await syncHome(homeUrl, { useCache });
    if (!homeOk) process.exitCode = 1;
  }

  console.log('\n' + '='.repeat(45));
  console.log(allOk ? '同步完成！' : '同步未完成，请查看上方错误信息');
}

if (process.argv[1] && import.meta.url.toLowerCase() === pathToFileURL(process.argv[1]).href.toLowerCase()) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}

export { syncDoc, syncHome, titleToSlug, splitByH2, computeToDelete, readCreateTime, buildPageContent, getDocState, validateConfig, findDuplicateFiles, readConfig };
