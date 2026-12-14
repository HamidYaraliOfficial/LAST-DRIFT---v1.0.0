/* ES5 boot: polyfills + load diagnostics (shown if the game fails to start) */
(function () {
  var w = window, stage = 'boot', errs = [];
  function def(o, n, f) { if (!o[n]) { try { Object.defineProperty(o, n, { value: f, writable: true, configurable: true }); } catch (e) { o[n] = f; } } }
  try {
    if (typeof w.globalThis === 'undefined') w.globalThis = w;
    if (!w.WeakRef) w.WeakRef = function (t) { this._t = t; }, w.WeakRef.prototype.deref = function () { return this._t; };
    if (!w.FinalizationRegistry) w.FinalizationRegistry = function () { }, w.FinalizationRegistry.prototype.register = function () { }, w.FinalizationRegistry.prototype.unregister = function () { };
    def(Element.prototype, 'replaceChildren', function () { while (this.firstChild) this.removeChild(this.firstChild); for (var i = 0; i < arguments.length; i++) { var a = arguments[i]; this.appendChild(typeof a === 'string' ? document.createTextNode(a) : a); } });
    def(Array.prototype, 'flat', function (d) { d = d === undefined ? 1 : d; var r = []; (function f(a, k) { for (var i = 0; i < a.length; i++) { if (Array.isArray(a[i]) && k > 0) f(a[i], k - 1); else r.push(a[i]); } })(this, d); return r; });
    def(Array.prototype, 'flatMap', function (fn, t) { return Array.prototype.map.call(this, fn, t).flat(1); });
    def(Array.prototype, 'at', function (i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return this[i]; });
    def(String.prototype, 'at', function (i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return this.charAt(i); });
    def(Object, 'fromEntries', function (it) { var o = {}; Array.prototype.forEach.call(Array.from(it), function (e) { o[e[0]] = e[1]; }); return o; });
    def(String.prototype, 'replaceAll', function (a, b) { if (a instanceof RegExp) return this.replace(a, b); return this.split(a).join(b); });
    if (!Promise.allSettled) Promise.allSettled = function (ps) { return Promise.all(Array.from(ps).map(function (p) { return Promise.resolve(p).then(function (v) { return { status: 'fulfilled', value: v }; }, function (r) { return { status: 'rejected', reason: r }; }); })); };
    def(Math, 'trunc', function (v) { return v < 0 ? Math.ceil(v) : Math.floor(v); });
  } catch (e) { errs.push('polyfill: ' + e); }
  w.__stage = function (s) { stage = s; var e = document.getElementById('loadTxt'); if (e) e.textContent = s; };
  function chromeVer() { var m = /Chrome\/(\d+)/.exec(navigator.userAgent); return m ? m[1] : '?'; }
  function webgl2() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
  function show(reason) {
    var d = document.getElementById('bootdiag'); if (!d) { d = document.createElement('pre'); d.id = 'bootdiag'; document.body.appendChild(d); }
    d.textContent = 'Last Drift - startup problem\n' + reason + '\nstage: ' + stage + '\nerrors: ' + errs.join(' | ') + '\nChrome/WebView: ' + chromeVer() + '\nWebGL2: ' + webgl2() + '\nscreen: ' + window.innerWidth + 'x' + window.innerHeight + ' dpr ' + (window.devicePixelRatio || 1) + '\nUA: ' + navigator.userAgent;
  }
  w.addEventListener('error', function (e) { errs.push((e.message || 'error') + (e.filename ? ' @' + e.filename.split('/').pop() + ':' + e.lineno : '')); show('JavaScript error'); });
  w.addEventListener('unhandledrejection', function (e) { errs.push('promise: ' + (e.reason && e.reason.message || e.reason)); });
  w.__bootDone = function () { w.__booted = true; var d = document.getElementById('bootdiag'); if (d && !errs.length) d.parentNode.removeChild(d); };
  setTimeout(function () { if (!w.__booted) show('Still loading after 12 s'); }, 12000);
  w.__stage('loading');
})();
