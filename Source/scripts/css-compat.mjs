// Mini "postcss" step: makes the CSS work on old Android System WebView (Chrome 64+):
// min() -> width + max-width, env() fallbacks, flex gap -> child margins, aspect-ratio -> padding hack.
import fs from 'fs';
export function compat(css) {
  css = css.replace(/(width|height):min\(([^,()]+),([^)]+)\)/g, (m, p, a, b) => p + ':' + a + ';max-' + p + ':' + b);
  css = css.replace(/([a-z-]+):calc\(([^;{}]*?)\s*\+\s*env\([^;{}]*?\)\)/g, (m, p, x) => p + ':' + x + ';' + m);
  const extra = [];
  css = css.replace(/([^{}@]+)\{([^{}]*)\}/g, (m, sel, body) => {
    sel = sel.trim();
    if (/aspect-ratio:1/.test(body)) { body = body.replace(/aspect-ratio:1;?/, ''); extra.push(sel + '::before{content:"";display:block;padding-top:100%}'); extra.push(sel + ' img{position:absolute;left:0;top:0}'); }
    if (/display:flex/.test(body) && /(^|;)gap:([^;]+)/.test(body)) {
      const g = /(^|;)gap:([^;]+)/.exec(body)[2].trim(); body = body.replace(/(^|;)gap:[^;]+/, '$1'); const v = /^([\d.]+)rem$/.exec(g); if (v) { const h = (parseFloat(v[1]) / 2).toFixed(3) + 'rem'; sel.split(',').forEach(s => extra.push(s.trim() + '>*{margin:' + h + '}')); }
    }
    return sel + '{' + body + '}';
  });
  return css + '\n/* compat */\n' + extra.join('\n') + '\n';
}
if (process.argv[2]) fs.writeFileSync(process.argv[3], compat(fs.readFileSync(process.argv[2], 'utf8')));
