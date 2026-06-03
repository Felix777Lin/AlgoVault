import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import { config } from 'dotenv';
config();

const DOCS_DIR = path.join(path.dirname(import.meta.url).replace('file:///', ''), '../src/docs/Algorithm');
const HOME_DIR = path.join(path.dirname(import.meta.url).replace('file:///', ''), '../src/home');

function executeCommand(cmd) {
    return new Promise((resolve, reject) => {
        exec(cmd, (error, stdout, stderr) => {
            if (error) {
                reject({ error, stderr });
            } else {
                resolve({ stdout, stderr });
            }
        });
    });
}

async function fetchFeishuDoc(url, profile = 'algovault') {
    console.log('SYNC: 从飞书获取文档:', url);

    try {
        const { stdout } = await executeCommand(
            `lark-cli docs +fetch --doc "${url}" --format json --profile ${profile}`
        );

        const result = JSON.parse(stdout);
        if (result.ok && result.data && result.data.markdown) {
            return result.data.markdown;
        } else {
            console.log('ERROR: 获取文档失败:', result.message || '未知错误');
            return null;
        }
    } catch (err) {
        console.log('ERROR: 执行命令失败:', err.stderr || err.error.message);
        return null;
    }
}

/**
 * 将完整的算法模板 Markdown 按 ## 标题拆分成多个文件
 * 规则：以 ## 开头的行作为分隔点，每个章节生成一个文件
 */
function splitByH2(content) {
    const now = new Date();
    const createTime = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;

    // 文件名映射表：中文章节名 → 英文文件名
    const fileNameMap = {
        '基础数据结构': '01-basic-data-structures',
        '高级数据结构': '02-advanced-data-structures',
        '字符串算法':   '03-string-algorithms',
        '数论':         '04-number-theory',
        '组合数学':     '05-combinatorics',
        '搜索':         '06-search',
        '动态规划':     '07-dynamic-programming',
        '图论':         '08-graph-theory',
        '计算几何':     '09-computational-geometry',
        '贪心':         '10-greedy',
        '排序':         '11-sorting',
    }

    const lines = content.split('\n');
    const sections = [];
    let currentTitle = null;
    let currentLines = [];

    for (const line of lines) {
        // 匹配 ## 一、xxx 或 ## 二、xxx 等格式
        if (line.startsWith('## ')) {
            // 保存上一个章节
            if (currentTitle !== null) {
                sections.push({ title: currentTitle, body: currentLines.join('\n') });
            }
            currentTitle = line.replace(/^##\s+/, '').trim();
            currentLines = [line];
        } else {
            if (currentTitle !== null) {
                currentLines.push(line);
            }
        }
    }
    // 保存最后一个章节
    if (currentTitle !== null) {
        sections.push({ title: currentTitle, body: currentLines.join('\n') });
    }

    // 生成文件列表
    return sections.map(({ title, body }) => {
        // 从标题中提取中文关键词（去掉 "一、" "二、" 等序号）
        const chineseKey = title.replace(/^[一二三四五六七八九十]+[、.．]?\s*/, '').trim();

        // 查找匹配的文件名（模糊匹配）
        let fileName = null;
        for (const [key, name] of Object.entries(fileNameMap)) {
            if (chineseKey.includes(key) || key.includes(chineseKey)) {
                fileName = name;
                break;
            }
        }
        // 如果没有匹配到，用标题直接生成
        if (!fileName) {
            fileName = chineseKey.replace(/\s+/g, '-').toLowerCase();
        }

        // 生成 Frontmatter
        const frontmatter = `---
title: ${chineseKey}
createTime: ${createTime}
permalink: /Algorithm/${fileName}/
---
`;
        return {
            fileName: `${fileName}.md`,
            content: frontmatter + body.trim() + '\n',
        };
    });
}

/**
 * 清空目录中旧的拆分文件（保留 algorithm-template.md 以外的清理）
 */
async function clearSplitFiles(dir) {
    const files = await fs.promises.readdir(dir);
    for (const file of files) {
        // 只删除拆分生成的文件（按编号开头的文件）
        if (/^\d{2}-/.test(file) && file.endsWith('.md')) {
            await fs.promises.unlink(path.join(dir, file));
            console.log('CLEAN: 删除旧文件:', file);
        }
    }
}

async function syncAlgorithmTemplate(url) {
    const content = await fetchFeishuDoc(url);
    if (!content) {
        console.log('WARN: 未能获取算法模板内容');
        return;
    }

    // 1. 清理旧的拆分文件
    await clearSplitFiles(DOCS_DIR);

    // 2. 拆分内容
    const sections = splitByH2(content);
    console.log(`📂 共拆分出 ${sections.length} 个章节`);

    // 3. 写入各个文件
    for (const { fileName, content: fileContent } of sections) {
        const targetPath = path.join(DOCS_DIR, fileName);
        await fs.promises.writeFile(targetPath, fileContent, 'utf-8');
        console.log('SUCCESS: 已保存:', fileName);
    }
}

async function syncHomeDoc(url) {
    const content = await fetchFeishuDoc(url);
    if (!content) {
        console.log('WARN: 未能获取首页内容');
        return;
    }

    const now = new Date();
    const createTime = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
    const frontmatter = `---
title: AlgoVault
createTime: ${createTime}
permalink: /
---\n`;

    const targetPath = path.join(HOME_DIR, 'home.md');
    await fs.promises.writeFile(targetPath, frontmatter + content, 'utf-8');
    console.log('SUCCESS: 首页已保存');
}

async function main() {
    console.log('FEISHU SYNC SCRIPT STARTED');
    console.log('==========================');

    const wikiUrl = process.env.FEISHU_WIKI_URL;
    const homeUrl = process.env.FEISHU_HOME_URL;

    if (!wikiUrl) {
        console.error('ERROR: 请配置 FEISHU_WIKI_URL');
        return;
    }

    // 同步并拆分算法模板
    console.log('📚 正在同步算法模板...');
    await syncAlgorithmTemplate(wikiUrl);

    // 同步首页（可选）
    if (homeUrl) {
        console.log('🏠 正在同步首页...');
        await syncHomeDoc(homeUrl);
    } else {
        console.log('⏭️  跳过首页同步（未配置 FEISHU_HOME_URL）');
    }

    console.log('==========================');
    console.log('FEISHU SYNC COMPLETED');
}

// 直接运行
if (import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'))) {
    main().catch(console.error);
}

export { syncAlgorithmTemplate, syncHomeDoc, DOCS_DIR, HOME_DIR };
