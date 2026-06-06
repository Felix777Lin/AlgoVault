import { exec } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { config } from 'dotenv';
config();

const DOCS_DIR = path.join(path.dirname(import.meta.url).replace('file:///', ''), '../src/docs/Algorithm');
const HOME_DIR = path.join(path.dirname(import.meta.url).replace('file:///', ''), '../src/home');

const executeCommand = (cmd) => new Promise((resolve, reject) => {
    exec(cmd, (error, stdout, stderr) => error ? reject({ error, stderr }) : resolve({ stdout, stderr }));
});

async function fetchFeishuDoc(url, profile = 'algovault') {
    try {
        const { stdout } = await executeCommand(`lark-cli docs +fetch --doc "${url}" --format json --profile ${profile}`);
        const result = JSON.parse(stdout);
        return result.ok && result.data?.markdown ? result.data.markdown : null;
    } catch (err) {
        console.error('ERROR: Failed to fetch document:', err.stderr || err.error?.message);
        return null;
    }
}

function splitByH2(content) {
    const now = new Date();
    const createTime = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;

    const fileNameMap = {
        '编程技巧': '00-tricks',
        '基础数据结构': '01-basic-data-structures',
        '高级数据结构': '02-advanced-data-structures',
        '字符串算法': '03-string-algorithms',
        '数论': '04-number-theory',
        '组合数学': '05-combinatorics',
        '搜索': '06-search',
        '动态规划': '07-dynamic-programming',
        '图论': '08-graph-theory',
        '计算几何': '09-computational-geometry',
        '贪心': '10-greedy',
        '排序': '11-sorting',
        '博弈论': '12-game-theory',
    };

    const lines = content.split('\n');
    const sections = [];
    let currentTitle = null;
    let currentLines = [];

    for (const line of lines) {
        if (line.startsWith('## ')) {
            if (currentTitle !== null) {
                sections.push({ title: currentTitle, body: currentLines.join('\n') });
            }
            currentTitle = line.replace(/^##\s+/, '').trim();
            currentLines = [line];
        } else if (currentTitle !== null) {
            currentLines.push(line);
        }
    }
    if (currentTitle !== null) {
        sections.push({ title: currentTitle, body: currentLines.join('\n') });
    }

    return sections.map(({ title, body }) => {
        const chineseKey = title.replace(/^[一二三四五六七八九十]+[、.．]?\s*/, '').trim();
        let fileName = Object.entries(fileNameMap).find(([key]) => 
            chineseKey.includes(key) || key.includes(chineseKey)
        )?.[1] || chineseKey.replace(/\s+/g, '-').toLowerCase();

        const frontmatter = `---\ntitle: ${chineseKey}\ncreateTime: ${createTime}\npermalink: /Algorithm/${fileName}/\n---\n`;
        return { fileName: `${fileName}.md`, content: frontmatter + body.trim() + '\n' };
    });
}

async function clearSplitFiles(dir) {
    const files = await fs.readdir(dir);
    await Promise.all(
        files
            .filter(file => /^\d{2}-/.test(file) && file.endsWith('.md'))
            .map(file => fs.unlink(path.join(dir, file)))
    );
}

async function syncAlgorithmTemplate(url) {
    const content = await fetchFeishuDoc(url);
    if (!content) return console.error('WARN: Failed to fetch algorithm template');

    await clearSplitFiles(DOCS_DIR);
    const sections = splitByH2(content);
    console.log(`Split into ${sections.length} sections`);

    await Promise.all(
        sections.map(({ fileName, content: fileContent }) =>
            fs.writeFile(path.join(DOCS_DIR, fileName), fileContent, 'utf-8')
        )
    );
    console.log('Algorithm template synced');
}

async function syncHomeDoc(url) {
    const content = await fetchFeishuDoc(url);
    if (!content) return console.error('WARN: Failed to fetch home page');

    const now = new Date();
    const createTime = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
    const frontmatter = `---\ntitle: AlgoVault\ncreateTime: ${createTime}\npermalink: /\n---\n`;

    await fs.writeFile(path.join(HOME_DIR, 'home.md'), frontmatter + content, 'utf-8');
    console.log('Home page synced');
}

async function main() {
    console.log('Feishu Sync Started');
    console.log('='.repeat(50));

    const wikiUrl = process.env.FEISHU_WIKI_URL;
    const homeUrl = process.env.FEISHU_HOME_URL;

    if (!wikiUrl) return console.error('ERROR: FEISHU_WIKI_URL not configured');

    console.log('Syncing algorithm template...');
    await syncAlgorithmTemplate(wikiUrl);

    if (homeUrl) {
        console.log('Syncing home page...');
        await syncHomeDoc(homeUrl);
    }

    console.log('='.repeat(50));
    console.log('Feishu Sync Completed');
}

if (import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'))) {
    main().catch(console.error);
}

export { syncAlgorithmTemplate, syncHomeDoc, DOCS_DIR, HOME_DIR };
