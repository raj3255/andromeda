import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'dist-cg-upload');

if (!fs.existsSync(srcDir)) {
  console.error('Missing dist/. Run npm run build first.');
  process.exit(1);
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const TEXT_EXTS = new Set(['.html', '.js', '.css', '.json']);
let count = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      const dest = path.join(outDir, entry.name);
      if (TEXT_EXTS.has(ext)) {
        const raw = fs.readFileSync(full, 'utf8');
        const rewritten = raw.replace(/\.\/(?:assets|story|tour)\//g, './');
        fs.writeFileSync(dest, rewritten, 'utf8');
      } else {
        fs.copyFileSync(full, dest);
      }
      count++;
    }
  }
}

walk(srcDir);
console.log(`Built flat CrazyGames directory: ${outDir} (${count} files)`);
