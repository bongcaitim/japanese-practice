// Syntax-checks the inline <script> blocks of every HTML page in the site.
// Usage: node tools/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let failed = false;

for (const file of readdirSync(root).filter(f => f.endsWith('.html'))) {
  const html = readFileSync(join(root, file), 'utf8');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  scripts.forEach((code, i) => {
    try {
      new Function(code); // parses without running
    } catch (e) {
      failed = true;
      console.error(`✗ ${file} script ${i + 1}: ${e.message}`);
    }
  });
  const links = [...html.matchAll(/href="([^"#:?]+\.html)(?:\?[^"]*)?"/g)].map(m => m[1]);
  for (const l of links) {
    try { readFileSync(join(root, l)); } catch { failed = true; console.error(`✗ ${file} links to missing ${l}`); }
  }
  if (!failed) console.log(`✓ ${file} (${scripts.length} script${scripts.length === 1 ? '' : 's'}, ${links.length} links)`);
}
process.exit(failed ? 1 : 0);
