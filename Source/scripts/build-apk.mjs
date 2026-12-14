// Offline APK build (no Android SDK): web payload -> apktool WebView shell template -> pack -> sign with the RELEASE key.
// Usage: node scripts/build-apk.mjs [--keystore-dir ../Keystore] [--out ../APK]
import { execFileSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'); const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ksDir = path.resolve(arg('--keystore-dir', process.env.KEYSTORE_DIR || path.join(root, '..', 'Keystore'))), outDir = path.resolve(arg('--out', path.join(root, '..', 'APK')));
const run = (cmd, args, o) => execFileSync(cmd, args, Object.assign({ stdio: 'pipe', encoding: 'utf8', maxBuffer: 1 << 26 }, o));
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')); const [ma, mi, pa] = pkg.version.split('.').map(Number); const versionCode = ma * 10000 + mi * 100 + pa;
// 1 tools (hash-pinned) + web bundle
run('node', [path.join(root, 'scripts/download-tools.mjs')]); run('node', [path.join(root, 'scripts/build-web.mjs')]);
// 2 keystore (release only)
const props = {}; const pf = path.join(ksDir, 'keystore.properties'); if (!fs.existsSync(pf)) throw new Error('No keystore.properties in ' + ksDir + ' - run: node scripts/make-keystore.mjs'); fs.readFileSync(pf, 'utf8').split('\n').forEach(l => { const m = /^(\w+)=(.*)$/.exec(l.trim()); if (m) props[m[1]] = m[2]; });
const ks = path.join(ksDir, props.storeFile); const keytool = run('keytool', ['-list', '-v', '-keystore', ks, '-storepass', props.storePassword, '-alias', props.keyAlias]);
if (/Android Debug/i.test(keytool)) throw new Error('Refusing to sign with a debug certificate'); const sha256 = /SHA256:\s*([0-9A-F:]+)/i.exec(keytool)[1].replace(/:/g, '').toLowerCase();
// 3 assemble
const work = fs.mkdtempSync('/tmp/ld-apk-'); const pk = path.join(work, 'pkg'); fs.cpSync(path.join(root, 'android/apktool-template'), pk, { recursive: true });
fs.rmSync(path.join(pk, 'build'), { recursive: true, force: true }); fs.rmSync(path.join(pk, 'dist'), { recursive: true, force: true }); fs.rmSync(path.join(pk, 'assets'), { recursive: true, force: true }); fs.mkdirSync(path.join(pk, 'assets'), { recursive: true }); fs.cpSync(path.join(root, 'dist/www'), path.join(pk, 'assets/www'), { recursive: true });
let yml = fs.readFileSync(path.join(pk, 'apktool.yml'), 'utf8').replace(/versionCode: '\d+'/, `versionCode: '${versionCode}'`).replace(/versionName: .*/, `versionName: ${pkg.version}`); fs.writeFileSync(path.join(pk, 'apktool.yml'), yml);
const tb = path.join(root, 'tools-bin'), unsigned = path.join(work, 'unsigned.apk'); run('java', ['-jar', path.join(tb, 'apktool.jar'), 'b', '-f', pk, '-o', unsigned]);
// 4 sign (v1+v2+v3, zipaligned) with the release key
const sdir = path.join(work, 'signed'); fs.mkdirSync(sdir); const so = run('java', ['-jar', path.join(tb, 'uber-apk-signer.jar'), '-a', unsigned, '--ks', ks, '--ksAlias', props.keyAlias, '--ksPass', props.storePassword, '--ksKeyPass', props.keyPassword, '--verifySha256', sha256, '--out', sdir, '--allowResign']);
const signed = fs.readdirSync(sdir).find(f => f.endsWith('.apk')); fs.mkdirSync(outDir, { recursive: true });
const name = `lastdrift-${pkg.version}-release.apk`, dest = path.join(outDir, name); fs.copyFileSync(path.join(sdir, signed), dest);
// 5 verify
const ver = run('java', ['-jar', path.join(tb, 'uber-apk-signer.jar'), '--onlyVerify', '-a', dest]); const cert = run('keytool', ['-printcert', '-jarfile', dest]);
const owner = /Owner: (.*)/.exec(cert)[1]; if (/Android Debug/i.test(owner)) throw new Error('FAILED: APK signed with debug cert'); if (!/v2\s*\|?.*true|v2.*true/i.test(ver) && !/v2/i.test(ver)) console.warn('warning: could not confirm v2 in verifier output');
const sum = crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex'); fs.writeFileSync(dest + '.sha256', `${sum}  ${name}\n`);
fs.writeFileSync(path.join(outDir, 'CERTIFICATE.txt'), `Signing certificate of ${name}\n\n${cert}\nVerifier output:\n${ver}\n`);
console.log(JSON.stringify({ apk: dest, versionName: pkg.version, versionCode, owner, apkSha256: sum, certSha256: sha256 }, null, 1));
fs.rmSync(work, { recursive: true, force: true });
