// Creates a fresh, app-specific RELEASE keystore (JKS, RSA 4096, 30+ years). Never reuse another app's key, never use a debug key.
import { execFileSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const out = process.argv[2] || path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..', 'Keystore'); fs.mkdirSync(out, { recursive: true });
const ks = path.join(out, 'lastdrift-release.jks'); if (fs.existsSync(ks)) { console.error('Keystore already exists - refusing to overwrite:', ks); process.exit(1); }
const pw = crypto.randomBytes(18).toString('base64url'), alias = 'lastdrift';
execFileSync('keytool', ['-genkeypair', '-v', '-keystore', ks, '-storetype', 'JKS', '-alias', alias, '-keyalg', 'RSA', '-keysize', '4096', '-validity', '11000', '-storepass', pw, '-keypass', pw, '-dname', 'CN=Hamid Yarali, OU=Last Drift, O=Hamid Yarali'], { stdio: 'inherit' });
fs.writeFileSync(path.join(out, 'keystore.properties'), `storeFile=lastdrift-release.jks\nstorePassword=${pw}\nkeyAlias=${alias}\nkeyPassword=${pw}\n`);
console.log('created', ks);
