// Merge content/lessons/*.json into src/data/content.json (run automatically by build.mjs)
import fs from 'fs';
import path from 'path';
const root = path.resolve(import.meta.dirname, '..');
const dir = path.join(root, 'content/lessons');
const out = path.join(root, 'src/data/content.json');
const items = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) : [];
fs.writeFileSync(out, JSON.stringify(items));
console.log(`content: ${items.length} lessons`);
