// Builds a self-contained web preview of Niksy that runs from any folder
// (for example a hosted page), not only from the site root.
//   node scripts/build-web-preview.js [outDir]
// - exports the web app with preview purchases on (no payment, unlocks locally)
// - makes every file path relative and pins them to the page's folder with <base>
// - falls back to in-memory storage where the browser blocks localStorage
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, 'web-preview'));
fs.rmSync(out, { recursive: true, force: true });
execSync(`npx expo export -p web --output-dir "${out}"`, {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, EXPO_PUBLIC_PREVIEW_PURCHASES: '1' },
});
fs.copyFileSync(path.join(root, 'public', 'canvaskit.wasm'), path.join(out, 'canvaskit.wasm'));

// Only the font weights the app uses.
const KEEP = ['400Regular/', '600SemiBold/', '700Bold/', '800ExtraBold/', '900Black/'];
const fontDir = path.join(out, 'assets/node_modules/@expo-google-fonts/nunito');
for (const d of fs.readdirSync(fontDir)) {
  if (!KEEP.includes(d + '/')) fs.rmSync(path.join(fontDir, d), { recursive: true });
}
for (const f of ['metadata.json']) fs.rmSync(path.join(out, f), { force: true });

// Hosts may reserve names starting with "_", so the code folder is renamed.
fs.renameSync(path.join(out, '_expo'), path.join(out, 'code'));
const jsDir = path.join(out, 'code/static/js/web');
for (const f of fs.readdirSync(jsDir)) {
  const p = path.join(jsDir, f);
  // Route chunks need full URLs (the loader resolves bare paths against the
  // site root), so they are built from the page's folder at runtime.
  const s = fs
    .readFileSync(p, 'utf8')
    .split(':"/_expo/static/').join(':__nkB+"code/static/')
    .split('"/assets/').join('"assets/');
  fs.writeFileSync(p, s);
}

const boot = `<script>
(function () {
  var dir = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
  window.__nkB = dir;
  document.write('<base href="' + dir + '">');
  try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); } catch (e) {
    var m = {};
    var mem = { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); },
      removeItem: function (k) { delete m[k]; }, clear: function () { m = {}; }, key: function (i) { return Object.keys(m)[i] || null; },
      get length() { return Object.keys(m).length; } };
    try { Object.defineProperty(window, 'localStorage', { value: mem, configurable: true }); } catch (e2) {}
  }
  try { if (location.pathname !== '/') history.replaceState(null, '', '/' + location.hash); } catch (e) {}
})();
</script>`;
let html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');

// Same for file names: drop leading underscores and update every reference.
const renames = fs.readdirSync(jsDir).filter((f) => f.startsWith('_')).map((f) => [f, f.replace(/^_+/, '')]);
const swap = (text) => renames.reduce((t, [a, b]) => t.split('/web/' + a).join('/web/' + b), text);
for (const [a, b] of renames) fs.renameSync(path.join(jsDir, a), path.join(jsDir, b));
for (const f of fs.readdirSync(jsDir)) {
  const p = path.join(jsDir, f);
  fs.writeFileSync(p, swap(fs.readFileSync(p, 'utf8')));
}
html = swap(html);
html = html
  .replace('<meta charset="utf-8" />', '<meta charset="utf-8" />\n    ' + boot)
  .replace(/(src|href)="\//g, '$1="')
  .split('"_expo/static/').join('"code/static/')
  .replace('<title>Niksy</title>', '<title>Niksy</title>\n    <meta name="claude:search" content="Niksy is a quit-nicotine app preview with a cloud buddy called Nimbi. You track nicotine-free time and money saved, beat cravings with breathing and mini games, and do daily check-ins. Soft sky colours with glass and clay-style cards, like a friendly habit tracker." />');
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('Web preview ready in', out);
