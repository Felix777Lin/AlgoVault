import { execSync } from 'child_process';

console.log('🔄 Syncing from Feishu...');
execSync('node scripts/sync-feishu-cli.js', { stdio: 'inherit' });

console.log('🚀 Starting VuePress dev server...');
execSync('vuepress dev src --host localhost --clean-cache', { stdio: 'inherit' });