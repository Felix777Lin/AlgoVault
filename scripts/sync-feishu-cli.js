import { exec } from 'child_process';
import { createHash } from 'node:crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { config } from 'dotenv';
config({ quiet: true });

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = path.join(ROOT_DIR, '../src/docs/Algorithm');
const HOME_DIR = path.join(ROOT_DIR, '../src/home');
const CACHE_DIR = path.join(ROOT_DIR, '../.cache');
const STATE_PATH = path.join(ROOT_DIR, '../.sync/state.json');
const TRASH_ROOT = path.join(ROOT_DIR, '../.sync/trash');
const NAV_FILE = path.join(ROOT_DIR, '../src/.vuepress/algorithm-nav.ts');
// 章节数骤降时整体阻止删除，避免一次不完整的拉取清空目录
const MIN_KEEP_RATIO = 0.6;

const CHINESE_NUMBERS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const CHINESE_NUM_MAP = { '零': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };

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

function buildPageContent(section, createTime) {
  const frontmatter = `---\ntitle: ${section.title}\ncreateTime: ${createTime}\npermalink: /Algorithm/${section.baseName}/\ncomment: true\n---\n`;
  return frontmatter + section.body + '\n';
}

async function getExistingFiles() {
  try {
    const files = await fs.readdir(DOCS_DIR);
    return new Set(files.filter(f => /^\d{2}-.+\.md$/.test(f)));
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
    return { lastSectionCount: 0, pages: {} };
  }
}

async function writeState(state) {
  await fs.mkdir(path.dirname(STATE_PATH), { recursive: true });
  await writeFileAtomic(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`);
}

// 纯函数：章节数骤降时阻止删除，只有数量合理或显式 --allow-delete 才允许
function computeToDelete(existingFiles, newFiles, lastSectionCount, currentSectionCount, allowDelete = false) {
  const candidates = [...existingFiles].filter(f => !newFiles.has(f));
  if (candidates.length === 0) return { deletable: [], blocked: [] };
  const threshold = Math.floor((lastSectionCount || 0) * MIN_KEEP_RATIO);
  const safe = allowDelete || currentSectionCount >= threshold;
  return safe ? { deletable: candidates, blocked: [] } : { deletable: [], blocked: candidates };
}

async function moveToTrash(fileNames) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dir = path.join(TRASH_ROOT, stamp);
  await fs.mkdir(dir, { recursive: true });
  for (const name of fileNames) {
    await fs.rename(path.join(DOCS_DIR, name), path.join(dir, name));
  }
  return dir;
}

function buildNav(sections) {
  return sections.map(({ title, baseName }) => ({ text: title, link: `/Algorithm/${baseName}/` }));
}

async function writeNav(nav) {
  const content = `// 由 scripts/sync-feishu-cli.js 自动生成，请勿手动修改\nexport interface AlgorithmNavItem {\n  text: string\n  link: string\n}\n\nexport const algorithmNav: AlgorithmNavItem[] = ${JSON.stringify(nav, null, 2)}\n`;
  if (await fileContentEquals(NAV_FILE, content)) return false;
  await writeFileAtomic(NAV_FILE, content);
  return true;
}

async function syncAlgorithm(url, options = {}) {
  console.time('同步耗时');
  const content = options.content !== undefined ? options.content : await fetchDoc(url, 'algovault', { useCache: options.useCache });
  if (!content) {
    console.timeEnd('同步耗时');
    console.error('ERROR: 无法获取算法模板，未写入任何文件');
    return false;
  }

  const sections = splitByH2(content);
  if (sections.length === 0) {
    console.timeEnd('同步耗时');
    console.error('ERROR: 文档中未解析到任何 ## 章节，已跳过写入以避免误删');
    return false;
  }

  const existingFiles = await getExistingFiles();
  const state = await readState();
  const newFiles = new Set(sections.map(s => `${s.baseName}.md`));
  const { deletable, blocked } = computeToDelete(
    existingFiles,
    newFiles,
    state.lastSectionCount,
    sections.length,
    options.allowDelete === true,
  );

  const toWrite = [];
  const skipped = [];
  const today = todayString();

  for (const section of sections) {
    const fileName = `${section.baseName}.md`;
    const filePath = path.join(DOCS_DIR, fileName);
    const createTime = (await readCreateTime(filePath)) || today;
    const newContent = buildPageContent(section, createTime);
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
    const trashDir = await moveToTrash(deletable);
    console.log(`\n移入回收目录 ${path.relative(ROOT_DIR, trashDir)} (${deletable.length}个):`);
    deletable.forEach(f => console.log(`  - ${f}`));
  }

  if (skipped.length > 0) {
    console.log(`\n跳过未修改的文件 (${skipped.length}个)`);
  }

  if (toWrite.length > 0) {
    console.log(`\n写入更新的文件 (${toWrite.length}个):`);
    for (const file of toWrite) {
      await writeFileAtomic(path.join(DOCS_DIR, file.fileName), file.content);
      console.log(`  ✓ ${file.fileName}`);
    }
  }

  const navChanged = await writeNav(buildNav(sections));

  // 只有成功写入后才更新状态，失败不会污染对账数据
  const nowIso = new Date().toISOString();
  const pages = {};
  for (const section of sections) {
    const fileName = `${section.baseName}.md`;
    pages[fileName] = {
      title: section.title,
      hash: md5(section.body),
      firstSeenAt: state.pages?.[fileName]?.firstSeenAt || today,
      lastSyncedAt: nowIso,
    };
  }
  await writeState({ lastSectionCount: sections.length, lastSyncedAt: nowIso, pages });

  console.log(`\n共处理 ${sections.length} 个章节`);
  if (toWrite.length === 0 && deletable.length === 0 && blocked.length === 0 && !navChanged) {
    console.log('✓ 无任何变更');
  } else {
    console.log('✓ 算法模板同步完成');
  }
  console.timeEnd('同步耗时');
  return true;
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
  console.log('飞书文档同步工具 v2.0');
  console.log('='.repeat(45));

  const wikiUrl = process.env.FEISHU_WIKI_URL;
  const homeUrl = process.env.FEISHU_HOME_URL;
  const useCache = process.argv.includes('--cache');
  const allowDelete = process.argv.includes('--allow-delete');

  if (!wikiUrl) {
    console.error('ERROR: 请配置 FEISHU_WIKI_URL 环境变量');
    process.exitCode = 1;
    return;
  }

  console.log('同步算法模板...');
  const ok = await syncAlgorithm(wikiUrl, { useCache, allowDelete });
  if (!ok) process.exitCode = 1;

  if (homeUrl) {
    console.log('\n同步首页...');
    const homeOk = await syncHome(homeUrl, { useCache });
    if (!homeOk) process.exitCode = 1;
  }

  console.log('\n' + '='.repeat(45));
  console.log(ok ? '同步完成！' : '同步未完成，请查看上方错误信息');
}

if (process.argv[1] && import.meta.url.toLowerCase() === pathToFileURL(process.argv[1]).href.toLowerCase()) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}

export { syncAlgorithm, syncHome, titleToSlug, splitByH2, computeToDelete, readCreateTime };