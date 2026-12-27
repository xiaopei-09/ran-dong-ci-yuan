/* 生成配音试听页：按角色列出全部台词与音频播放器 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'voiceplan.json'), 'utf8'));
const src = fs.readFileSync(path.join(ROOT, 'game.js'), 'utf8');

/* 取角色立绘做头像 */
const imgs = {};
plan.forEach(p => {
  const re = new RegExp('img:\\s*[\'"]assets/' + p.id + '\\.png[\'"]');
  imgs[p.id] = p.id === 'boss' ? '' : (re.test(src) ? 'assets/' + p.id + '.png' : '');
});

const MOOD_LABEL = { quote:'初遇', cheer:'训练应援', ult:'必杀', win:'胜利', story:'剧情' };

const cards = plan.map(p => {
  const rows = p.lines.map((l, i) => `
      <div class="row">
        <div class="meta"><b>${MOOD_LABEL[l.mood] || l.mood}</b><span>${l.key}</span></div>
        <div class="txt">${escapeHtml(l.text)}</div>
        <audio controls preload="none" src="assets/voice/${p.id}/${l.file}"></audio>
      </div>`).join('');
  const avatar = imgs[p.id]
    ? `<img src="${imgs[p.id]}" alt="${p.name}">`
    : `<span class="noavatar">👹</span>`;
  return `
    <section class="char">
      <header>
        ${avatar}
        <div><h2>${p.name}</h2><small>${p.voice}</small></div>
        <span class="count">${p.lines.length} 句</span>
      </header>
      ${rows}
    </section>`;
}).join('');

function escapeHtml(s){
  return String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
}

const total = plan.reduce((s, p) => s + p.lines.length, 0);

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>燃动次元 · 角色配音试听</title>
<style>
  :root{ color-scheme:dark; }
  *{ box-sizing:border-box; }
  body{ margin:0; padding:28px 20px 60px; background:radial-gradient(1200px 600px at 20% -10%, #2a1b3d 0%, #120c1c 55%, #0a0710 100%);
    color:#ece9f5; font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif; }
  .wrap{ max-width:1080px; margin:0 auto; }
  h1{ font-size:26px; margin:0 0 6px; letter-spacing:.5px; }
  h1 span{ color:#ff5fa2; }
  .lead{ color:#a8a4cc; font-size:13px; line-height:1.8; margin:0 0 22px; }
  .lead b{ color:#7ef5d0; }
  .char{ background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); border-radius:16px; padding:16px 18px; margin:0 0 14px; }
  .char header{ display:flex; align-items:center; gap:14px; margin-bottom:10px; }
  .char header img{ width:48px; height:48px; object-fit:cover; border-radius:12px; border:1px solid rgba(255,255,255,.14); }
  .noavatar{ width:48px; height:48px; display:grid; place-items:center; font-size:24px; border-radius:12px; background:rgba(255,95,162,.14); }
  .char h2{ font-size:16px; margin:0 0 2px; }
  .char small{ color:#9a95bd; font-size:12px; display:block; max-width:760px; line-height:1.6; }
  .count{ margin-left:auto; font-size:12px; color:#7ef5d0; border:1px solid rgba(126,245,208,.35); padding:3px 9px; border-radius:99px; white-space:nowrap; }
  .row{ display:grid; grid-template-columns:96px 1fr 260px; gap:12px; align-items:center; padding:9px 0; border-top:1px dashed rgba(255,255,255,.08); }
  .meta b{ display:block; font-size:12px; color:#ffd166; }
  .meta span{ font-size:11px; color:#77729a; }
  .txt{ font-size:13.5px; line-height:1.65; color:#ded9f0; }
  audio{ width:100%; height:32px; }
  .tip{ margin-top:26px; font-size:12px; color:#8d88b0; line-height:1.9; }
  @media (max-width:720px){ .row{ grid-template-columns:1fr; } .count{ display:none; } }
</style>
</head>
<body>
<div class="wrap">
  <h1>燃动次元 · <span>角色配音试听</span></h1>
  <p class="lead">共 <b>${plan.length}</b> 个声部、<b>${total}</b> 句台词，全部为独立配音音频，已接入游戏内语音系统。<br>
  试听时请留意角色音色是否符合人设；确认无误后直接打开 index.html 即可在游戏里听到同一套配音。</p>
  ${cards}
  <p class="tip">说明：音频按「角色 + 台词」一一对应存放于 assets/voice/角色名/ 下，游戏内播放时优先使用配音；若音频缺失会自动回退浏览器语音合成。音量、语速等微调只作用于回退合成，不影响配音本身。</p>
</div>
</body>
</html>`;

fs.writeFileSync(path.join(ROOT, 'voice-preview.html'), html, 'utf8');
console.log('written voice-preview.html', html.length, 'bytes, chars:', plan.length, 'lines:', total);
