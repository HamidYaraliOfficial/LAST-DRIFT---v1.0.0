// Bundles the web game into dist/www (ES2018 / Chrome 61 target) for the WebView shell.
import { build } from 'esbuild'; import fs from 'fs'; import path from 'path'; import { compat } from './css-compat.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), out = path.join(root, 'dist', 'www');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [path.join(root, 'src/main.js')], bundle: true, minify: !process.env.NOMIN, format: 'iife', target: ['chrome61'], outfile: path.join(out, 'game.js'), legalComments: 'none', logLevel: 'warning' });
const pub = path.join(root, 'public');
for (const f of fs.readdirSync(pub)) { const s = path.join(pub, f); if (fs.statSync(s).isDirectory()) fs.cpSync(s, path.join(out, f), { recursive: true }); else if (f === 'style.css') fs.writeFileSync(path.join(out, f), compat(fs.readFileSync(s, 'utf8'))); else fs.copyFileSync(s, path.join(out, f)); }
console.log('web built:', fs.readdirSync(out).join(', '), (fs.statSync(path.join(out, 'game.js')).size / 1024).toFixed(0) + ' KB');
