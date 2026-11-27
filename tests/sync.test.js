import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { titleToSlug, splitByH2, computeToDelete, readCreateTime, buildPageContent, getDocState, validateConfig, findDuplicateFiles } from '../scripts/sync-feishu-cli.js';

test('titleToSlug 命中 SLUG_MAP 生成稳定英文 slug', () => {
  assert.equal(titleToSlug('七、动态规划 DP'), 'dynamic-programming');
  assert.equal(titleToSlug('十、常用贪心 & 构造'), 'greedy');
  assert.equal(titleToSlug('三、字符串算法'), 'string-algorithms');
  assert.equal(titleToSlug('零、编程技巧相关操作'), 'tricks');
});

test('titleToSlug 未登记标题保留中文，不抛异常', () => {
  assert.equal(titleToSlug('十三、未登记章节'), '未登记章节');
});

test('splitByH2 空文档与无二级标题时返回空数组', () => {
  assert.deepEqual(splitByH2(''), []);
  assert.deepEqual(splitByH2('没有任何二级标题'), []);
});

test('splitByH2 按 ## 拆分并生成序号前缀', () => {
  const sections = splitByH2('## 一、基础\n内容1\n## 二、高级\n内容2\n');
  assert.equal(sections.length, 2);
  assert.equal(sections[0].baseName, '01-基础');
  assert.equal(sections[1].baseName, '02-高级');
  assert.equal(sections[0].body, '## 一、基础\n内容1');
});

test('computeToDelete 章节数骤降时整体阻止删除', () => {
  const result = computeToDelete(new Set(['a.md', 'b.md', 'c.md']), new Set(['a.md']), 13, 2);
  assert.deepEqual(result.deletable, []);
  assert.deepEqual(result.blocked, ['b.md', 'c.md']);
});

test('computeToDelete 章节数量正常时允许删除', () => {
  const result = computeToDelete(new Set(['a.md', 'b.md']), new Set(['a.md']), 13, 13);
  assert.deepEqual(result.deletable, ['b.md']);
  assert.deepEqual(result.blocked, []);
});

test('computeToDelete 的 allowDelete 可覆盖比例保护', () => {
  const result = computeToDelete(new Set(['a.md', 'b.md']), new Set(['a.md']), 13, 2, true);
  assert.deepEqual(result.deletable, ['b.md']);
  assert.deepEqual(result.blocked, []);
});

test('readCreateTime 复用已有创建时间，缺失时返回 null', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'algovault-'));
  const file = path.join(dir, 'x.md');
  await fs.writeFile(file, '---\ntitle: X\ncreateTime: 2026/06/06\n---\nbody\n', 'utf-8');
  assert.equal(await readCreateTime(file), '2026/06/06');
  assert.equal(await readCreateTime(path.join(dir, 'missing.md')), null);
  await fs.rm(dir, { recursive: true, force: true });
});

test('buildPageContent 使用文档自己的 permalink 前缀', () => {
  const section = { title: '一、示例', baseName: '01-demo', body: '## 一、示例\n内容' };
  const content = buildPageContent(section, '2026/06/06', '/Notes/');
  assert.match(content, /permalink: \/Notes\/01-demo\//);
  assert.match(content, /createTime: 2026\/06\/06/);
});

test('getDocState 将旧版单文档状态迁移到 docs.<dir>', () => {
  const legacy = { lastSectionCount: 17, lastSyncedAt: 'x', pages: { 'a.md': {} } };
  const docState = getDocState(legacy, 'Algorithm');
  assert.equal(docState.lastSectionCount, 17);
  assert.deepEqual(Object.keys(docState.pages), ['a.md']);
  assert.equal(legacy.pages, undefined);
  assert.equal(legacy.lastSectionCount, undefined);
  assert.ok(legacy.docs.Algorithm);
});

test('validateConfig 接受合法配置，并发现重复 dir 与 prefix', () => {
  const ok = validateConfig({
    docs: [{ dir: 'Algorithm', nav: '算法模板', prefix: '/Algorithm/', url: 'https://x.feishu.cn/wiki/y' }],
  });
  assert.deepEqual(ok, []);

  const errs = validateConfig({
    docs: [
      { dir: 'Algorithm', nav: 'A', prefix: '/Algorithm/', url: 'https://x' },
      { dir: 'Algorithm', nav: 'B', prefix: '/Algorithm/', url: 'https://x' },
    ],
  });
  assert.ok(errs.some(e => e.includes('dir') && e.includes('重复')));
  assert.ok(errs.some(e => e.includes('prefix') && e.includes('重复')));
});

test('validateConfig 报告目录、前缀与 URL 格式错误', () => {
  const errs = validateConfig({
    docs: [{ dir: '../escape', nav: '', prefix: 'Algorithm', url: 'ftp://x' }],
  });
  assert.ok(errs.some(e => e.includes('dir')));
  assert.ok(errs.some(e => e.includes('prefix')));
  assert.ok(errs.some(e => e.includes('url')));
  assert.ok(errs.some(e => e.includes('nav')));
});

test('findDuplicateFiles 发现同文档内文件名冲突', () => {
  const sections = [
    { title: '附录', baseName: 'appendix' },
    { title: '七、排序', baseName: '07-sorting' },
    { title: '附录', baseName: 'appendix' },
  ];
  const dup = findDuplicateFiles(sections);
  assert.equal(dup.length, 1);
  assert.equal(dup[0].file, 'appendix.md');
  assert.equal(dup[0].titles.length, 2);
});
