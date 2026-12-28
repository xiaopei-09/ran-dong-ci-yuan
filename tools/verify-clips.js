/* 校验：代码里所有会播放的台词，都能在 voice-manifest.js 中找到对应配音文件 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'game.js'), 'utf8');

const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'voice-manifest.js'), 'utf8'), sandbox);
const clips = sandbox.window.VOICE_CLIPS;

function extractLiteral(decl){
  const at = src.indexOf(decl);
  const objAt = src.indexOf('{', at), arrAt = src.indexOf('[', at);
  const open = (arrAt >= 0 && (objAt < 0 || arrAt < objAt)) ? arrAt : objAt;
  let depth = 0, inStr = null, inLine = false, inBlock = false, j = open;
  for(; j < src.length; j++){
    const ch = src[j], next = src[j+1], prev = src[j-1];
    if(inLine){ if(ch === '\n') inLine = false; continue; }
    if(inBlock){ if(ch === '*' && next === '/'){ inBlock = false; j++; } continue; }
    if(inStr){ if(ch === inStr && prev !== '\\') inStr = null; continue; }
    if(ch === '/' && next === '/'){ inLine = true; j++; continue; }
    if(ch === '/' && next === '*'){ inBlock = true; j++; continue; }
    if(ch === '"' || ch === "'" || ch === '`'){ inStr = ch; continue; }
    if(ch === '{' || ch === '[') depth++;
    else if(ch === '}' || ch === ']'){ depth--; if(depth === 0) break; }
  }
  return src.slice(open, j + 1);
}
const CHARS = eval('(' + extractLiteral('const CHARS = {') + ')');
const STAGES = eval('(' + extractLiteral('const STAGES = [') + ')');
const clean = t => String(t || '').replace(/^[「『"']+|[」』"']+$/g, '').trim().slice(0, 120).trim();

const nameToId = {};
Object.keys(CHARS).forEach(id => { nameToId[CHARS[id].name] = id; });

const checks = [];
Object.keys(CHARS).forEach(id => {
  const c = CHARS[id];
  checks.push([id, c.quote], [id, c.win]);
  (c.lines || []).forEach(t => checks.push([id, t]));
  if(c.ultName) checks.push([id, c.ultName]);
});
STAGES.forEach(st => (st.story || []).forEach(line => {
  if(line.who === '系统') return;
  checks.push([line.who === '惰性魔王' ? 'boss' : nameToId[line.who], line.text]);
}));

let ok = 0; const bad = [];
checks.forEach(([id, text]) => {
  const key = id + '|' + clean(text);
  const file = clips[key];
  const exists = file && fs.existsSync(path.join(ROOT, file.split('?')[0]));
  if(exists) ok++; else bad.push({ id, text: clean(text), file: file || '(no key)' });
});

console.log('checks:', checks.length, 'hit:', ok, 'miss:', bad.length);
bad.slice(0, 30).forEach(b => console.log('MISS', b.id, '|', b.text, '|', b.file));
const unused = Object.keys(clips).filter(k => !checks.some(([id, t]) => id + '|' + clean(t) === k));
console.log('manifest entries:', Object.keys(clips).length, 'unused:', unused.length);
