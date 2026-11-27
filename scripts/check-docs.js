// 文档站质量校验：配置、导航覆盖、permalink 一致性、站内死链
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readConfig, validateConfig } from './sync-feishu-cli.js';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.join(ROOT_DIR, '../src');
const NAV_FILE = path.join(SITE_ROOT, '.vuepress/docs-nav.ts');

let failed = 0;
const pass = (msg) => console.log(`  PASS  ${msg}`);
const fail = (msg) => {
  failed++;
  console.log(`  FAIL  ${msg}`);
};

function readNavGroups(raw) {
  const match = raw.match(/=\s*(\[[\s\S]*\])\s*$/);
  if (!match) throw new Error('无法解析 docs-nav.ts 中的 docsNav 数组');
  return JSON.parse(match[1]);
}

function extractInternalLinks(markdown) {
  return [...markdown.matchAll(/\]\((\/[^)\s]+)\)/g)]
    .map(m => m[1].split('#')[0].split('?')[0])
    .filter(Boolean);
}

async function main() {
  console.log('文档站质量校验');
  console.log('='.repeat(45));

  let cfg;
  try {
    cfg = await readConfig();
  } catch (err) {
    fail(`无法读取 scripts/sync.config.json: ${err.message}`);
    return finish();
  }

  const configErrors = validateConfig(cfg);
  if (configErrors.length > 0) {
    configErrors.forEach(e => fail(`配置: ${e}`));
    return finish();
  }
  pass(`同步配置合法（${cfg.docs.length} 篇文档）`);

  let groups;
  try {
    groups = readNavGroups(await fs.readFile(NAV_FILE, 'utf-8'));
  } catch (err) {
    fail(`导航文件不可用: ${err.message}`);
    return finish();
  }
  pass(`导航文件可解析（${groups.length} 个分组）`);

  if (groups.length !== cfg.docs.length) {
    fail(`导航分组数 ${groups.length} 与配置文档数 ${cfg.docs.length} 不一致，请重新执行 pnpm sync:feishu`);
  }

  const navLinks = new Set();
  for (const group of groups) {
    for (const item of group.items) navLinks.add(item.link);
  }

  const permalinks = new Map();
  const links = [];
  let pageCount = 0;

  for (const doc of cfg.docs) {
    const dir = path.join(SITE_ROOT, 'docs', doc.dir);
    let files;
    try {
      files = (await fs.readdir(dir)).filter(f => f.endsWith('.md'));
    } catch {
      fail(`目录不存在: src/docs/${doc.dir}`);
      continue;
    }

    const group = groups.find(g => g.base === doc.prefix);
    if (!group) {
      fail(`导航中缺少分组 base=${doc.prefix}，请重新执行 pnpm sync:feishu`);
    }

    const expected = new Set(files.map(f => `${doc.prefix}${f.replace(/\.md$/, '')}/`));
    const covered = files.filter(f => !navLinks.has(`${doc.prefix}${f.replace(/\.md$/, '')}/`));
    covered.forEach(f => fail(`页面未出现在导航中: src/docs/${doc.dir}/${f}`));
    [...navLinks]
      .filter(link => link.startsWith(doc.prefix) && !expected.has(link))
      .forEach(link => fail(`导航条目没有对应页面: ${link}`));

    for (const file of files) {
      pageCount++;
      const raw = await fs.readFile(path.join(dir, file), 'utf-8');
      const permalink = (raw.match(/^permalink:\s*(.+)$/m) || [])[1]?.trim();
      if (!permalink) {
        fail(`缺少 permalink: src/docs/${doc.dir}/${file}`);
      } else {
        const expectedLink = `${doc.prefix}${file.replace(/\.md$/, '')}/`;
        if (permalink !== expectedLink) {
          fail(`permalink 与文件名不一致: ${file} → ${permalink}（期望 ${expectedLink}）`);
        }
        if (permalinks.has(permalink)) {
          fail(`重复 permalink: ${permalink}（${permalinks.get(permalink)} 与 ${file}）`);
        } else {
          permalinks.set(permalink, file);
        }
      }
      for (const target of extractInternalLinks(raw)) links.push({ file, target });
    }
  }

  if (pageCount > 0) pass(`检查 ${pageCount} 个页面的 permalink`);

  let broken = 0;
  for (const { file, target } of links) {
    if (target === '/') continue;
    if (/\.(png|jpe?g|gif|svg|webp|pdf|zip)$/i.test(target)) continue;
    const normalized = target.endsWith('/') ? target : `${target}/`;
    if (!permalinks.has(normalized) && !navLinks.has(normalized)) {
      fail(`站内死链: ${file} → ${target}`);
      broken++;
    }
  }
  if (broken === 0) pass(`站内链接全部可达（共 ${links.length} 条）`);

  finish();
}

function finish() {
  console.log('='.repeat(45));
  if (failed === 0) {
    console.log('校验通过');
    process.exitCode = 0;
  } else {
    console.log(`校验失败：${failed} 项问题`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
