import { execSync } from 'child_process';

console.log('Syncing from Feishu...');
try {
  execSync('node scripts/sync-feishu-cli.js', { stdio: 'inherit' });
} catch {
  console.warn('\n[警告] 飞书文档同步失败，将使用本地已有内容启动开发服务器。\n');
}

console.log('Starting VuePress dev server...');
execSync('vuepress dev src --host localhost --clean-cache', { stdio: 'inherit' });