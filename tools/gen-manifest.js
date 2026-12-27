/* 根据 voiceplan.json 生成 window.VOICE_CLIPS 映射（台词文本 → 配音文件） */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'voiceplan.json'), 'utf8'));

const map = {};
plan.forEach(p => {
  p.lines.forEach(l => {
    map[p.id + '|' + l.text] = 'assets/voice/' + p.id + '/' + l.file;
  });
});

const body = '/* 角色配音清单：由 assets/voice 下的真人感 AI 配音文件索引而成 */\n'
  + 'window.VOICE_CLIPS = ' + JSON.stringify(map, null, 1) + ';\n';
fs.writeFileSync(path.join(ROOT, 'voice-manifest.js'), body, 'utf8');
console.log('manifest entries:', Object.keys(map).length, 'bytes:', body.length);
