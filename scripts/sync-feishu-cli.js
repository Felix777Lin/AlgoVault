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

async function fetchDoc(url, profile = 'algovault', options = {}) {
  if (options.useCache) {
    const cached = await readCache(url);
    if (cached) {
      console.log('  (使用缓存)');
      return cached;
    }
  }

  try {
    const { stdout } = await execute(`lark-cli docs +fetch --doc "${url}" --format json --profile ${profile}`);
    const result = JSON.parse(stdout);
    const content = result.ok && result.data?.markdown ? result.data.markdown : null;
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
  const newFiles = new Set(sections.map(s => `${s.baseName}.md`));

  const toDelete = [...existingFiles].filter(f => !newFiles.has(f));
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

  if (toDelete.length > 0) {
    console.log(`\n删除已移除的文件 (${toDelete.length}个):`);
    await Promise.all(toDelete.map(f => fs.unlink(path.join(DOCS_DIR, f)).then(() => console.log(`  - ${f}`))));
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

  console.log(`\n共处理 ${sections.length} 个章节`);
  if (toWrite.length === 0 && toDelete.length === 0) {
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

  if (!wikiUrl) {
    console.error('ERROR: 请配置 FEISHU_WIKI_URL 环境变量');
    process.exitCode = 1;
    return;
  }

  console.log('同步算法模板...');
  const ok = await syncAlgorithm(wikiUrl, { useCache });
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

export { syncAlgorithm, syncHome };