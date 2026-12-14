// Downloads apktool + uber-apk-signer from GitHub Releases and verifies pinned SHA-256 hashes.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import https from 'https';
const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'tools-bin'); fs.mkdirSync(dir, { recursive: true });
export const TOOLS = [
  { file: 'apktool.jar', url: 'https://github.com/iBotPeaches/Apktool/releases/download/v2.11.1/apktool_2.11.1.jar', sha: '56d59c524fc764263ba8d345754d8daf55b1887818b15cd3b594f555d249e2db' },
  { file: 'uber-apk-signer.jar', url: 'https://github.com/patrickfav/uber-apk-signer/releases/download/v1.3.0/uber-apk-signer-1.3.0.jar', sha: 'e1299fd6fcf4da527dd53735b56127e8ea922a321128123b9c32d619bba1d835' }
];
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const get = (url, dest) => new Promise((res, rej) => https.get(url, r => { if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return get(r.headers.location, dest).then(res, rej); if (r.statusCode !== 200) return rej(new Error('HTTP ' + r.statusCode)); const w = fs.createWriteStream(dest); r.pipe(w); w.on('finish', () => w.close(res)); }).on('error', rej));
for (const t of TOOLS) { const f = path.join(dir, t.file); if (!fs.existsSync(f) || sha(f) !== t.sha) await get(t.url, f); if (sha(f) !== t.sha) { fs.unlinkSync(f); throw new Error('SHA-256 mismatch for ' + t.file); } console.log('ok', t.file, t.sha.slice(0, 12)); }
