import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, format: 'iife', outdir: 'dist', write: false, minify: true, loader: { '.png': 'dataurl' }, logLevel: 'warning' });
const js = r.outputFiles.find((f) => f.path.endsWith('.js')).text;
const css = r.outputFiles.find((f) => f.path.endsWith('.css')).text;
let t = readFileSync('src/index.html', 'utf8');
t = t.replace('/*CSS*/', () => css).replace('/*JS*/', () => js.replace(/<\/script/g, '<\\/script'));
mkdirSync('dist', { recursive: true });
writeFileSync('dist/artifact.html', t); // fragment for the Artifact wrapper
const full = `<!doctype html>\n<html lang="kk">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">\n<meta name="theme-color" content="#0057ff">\n${t.replace('<div id="app">', '</head>\n<body>\n<div id="app">')}\n</body>\n</html>`;
writeFileSync('dist/index.html', full);
// public Supabase settings for static hosting (anon key is public by design)
if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) writeFileSync('dist/config.json', JSON.stringify({ url: process.env.SUPABASE_URL, anonKey: process.env.SUPABASE_ANON_KEY }));
console.log('built', (t.length / 1024).toFixed(0) + ' KB');
