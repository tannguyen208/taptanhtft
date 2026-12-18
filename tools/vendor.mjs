// Chép thư viện AON từ node_modules vào vendor/ (trình duyệt dùng bản này): npm run vendor
// Chạy sau khi đổi phiên bản @aon-format/aon trong package.json và npm install.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from './db.mjs';

const dir = path.dirname(createRequire(import.meta.url).resolve('@aon-format/aon/package.json'));
const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
const src = fs.readFileSync(path.join(dir, 'dist', 'index.js'), 'utf8');
const head = `/* ${pkg.name} ${pkg.version} (${pkg.license}), https://github.com/tannguyen208/aon — bản dựng ESM không phụ thuộc. Cập nhật: npm run vendor */\n`;
fs.writeFileSync(path.join(ROOT, 'vendor', 'aon.js'), head + src);
fs.copyFileSync(path.join(dir, 'LICENSE'), path.join(ROOT, 'vendor', 'aon.LICENSE.txt'));
console.log(`vendor/aon.js ← ${pkg.name}@${pkg.version}`);
