/* 盘点配音文件缺失情况 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'voiceplan.json'), 'utf8'));

const missing = [], done = [];
plan.forEach(p => {
  p.lines.forEach(l => {
    const f = path.join(ROOT, 'assets', 'voice', p.id, l.file);
    let ok = false;
    try { ok = fs.statSync(f).size > 20000; } catch (e) { ok = false; }
    (ok ? done : missing).push({ id: p.id, name: p.name, key: l.key, file: l.file, text: l.say });
  });
});
console.log('total:', done.length + missing.length, 'done:', done.length, 'missing:', missing.length);
missing.forEach(m => console.log(m.id, m.key, m.file, '|', m.text));
