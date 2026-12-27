/* 从 game.js 提取所有需要配音的角色台词，生成 voiceplan.json 与 manifest 草案 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'game.js'), 'utf8');

function extractObjectLiteral(decl){
  const at = src.indexOf(decl);
  if(at < 0) throw new Error('not found: ' + decl);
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

const CHARS = eval('(' + extractObjectLiteral('const CHARS = {') + ')');
const STAGES = eval('(' + extractObjectLiteral('const STAGES = [') + ')');

/* 角色音色与演出设定：用于生成 TTS 指令 */
const VOICE_CAST = {
  harune:    { name:'星野晴音', desc:'16岁元气偶像少女，清澈明亮的少女高音，语调上扬带笑，活力满格，句尾轻快上扬' },
  rin:       { name:'绫濑凛',   desc:'18岁剑道部王牌女声，清冷利落的中低音，字字干脆不拖尾，冷静克制、有短促的呼吸重心' },
  satsuki:   { name:'白鸟纱月', desc:'17岁月华魔法少女，柔暖软糯的女声，语气温soft慢，尾音轻落，像贴近耳边安抚' },
  yuto:      { name:'神城悠斗', desc:'18岁篮球部热血少年，明亮有力的少年音，重音扎实、起势上扬，喊话时带爽朗笑声' },
  ritsu:     { name:'冰室律',   desc:'19岁街舞青年，中低慵懒的松弛男声，语速带节奏感、句子有轻微拖拍，随性自信' },
  shuya:     { name:'九条朔夜', desc:'哥特贝斯手男性，极低沉的暗黑戏剧嗓音，语速缓慢、留白刻意，尾音压低下沉' },
  mia:       { name:'鸣海米亚', desc:'赛博电竞少女，高频快切的清脆女声，顿挫分明、带一点电子感与俏皮' },
  shenyan:   { name:'沈砚',     desc:'国风太极少年，清朗沉稳的少年音，字正腔圆、气息绵长、收势从容' },
  louis:     { name:'御影路易', desc:'贵族击剑王子，中高音从容优雅的男声，抑扬有礼、尾音轻扬、带贵族腔调' },
  lilith:    { name:'黑濑莉莉丝', desc:'血族大小姐，低缓慵懒的魅惑女声，气声黏腻拖尾，柔中带锋、居高临下的从容' },
  misa:      { name:'宵宫弥撒', desc:'暗黑修女审判官，低平克制的女声，匀速庄重、不扬不坠，带肃穆的仪式感' },
  yura:      { name:'神乐幽罗', desc:'和风暗黑巫女，清亮利落的少女音，咒文式顿挫、尾音带锋利的爆发' },
  elicia:    { name:'艾莉西娅', desc:'星辉舞会公主，中高音优雅矜贵的女声，语速舒缓、尾音轻扬、带宫廷礼仪感' },
  freya:     { name:'芙蕾雅',   desc:'蔷薇童话公主，甜美明亮的少女声，带笑意与轻快的起伏，软糯亲和' },
  cecil:     { name:'塞西尔',   desc:'月影冰晶王子，清冷克制的男中音，冷静平稳、字正腔圆、干脆收尾' },
  aris:      { name:'阿瑞斯',   desc:'日轮王储，明亮热血的青年男声，气势外放、重音有力、尾音上扬' },
  seraphina: { name:'塞拉菲娜', desc:'星穹圣歌女神，空灵舒展的女声，气息轻飘、尾音上托，像吟唱般柔亮' },
  kuroha:    { name:'黑羽',     desc:'赛博夜刃女声，冷调锐利的中低女声，语速偏快、顿挫干净、带机械电子质感' },
  kaede:     { name:'枫斗',     desc:'炎武剑士，偏低沉的粗粝热血男声，气势汹汹、断句有力、尾音下沉' },
  yukina:    { name:'雪奈',     desc:'月镜巫女，清柔安静的女声，语速缓慢、气息轻盈，尾音像雪一样轻落' },
  boss:      { name:'惰性魔王', desc:'惰性魔王，极低沉缓慢的威压男声，字字碾压、尾音下坠，带压迫性的呼吸与回声感' }
};

const MOOD_DESC = {
  quote: '角色初遇台词，按角色标志性口吻自然说出，语速中等，情绪到位',
  cheer: '训练应援台词，有感染力地喊出来，短促有力、有现场指导的临场感',
  ult:   '必杀技释放台词，爆发力强、气势拉满、尾音上扬，像战斗中的呐喊',
  win:   '训练胜利台词，松弛下来、带笑意与成就感，收尾温暖',
  story: '剧情对白，自然的叙述性台词，情绪沉稳、有画面感'
};

const stripOuter = t => String(t || '').replace(/^[「『"']+|[」』"']+$/g, '').trim();

function planFor(id, name, entries){
  const cast = VOICE_CAST[id] || { name, desc:'二次元游戏角色，自然中文配音，情绪到位' };
  return { id, name, voice: cast.desc, lines: entries.map((e, i) => ({
    key: e.key, file: id + '_' + e.key + '.wav', text: stripOuter(e.text),
    say: stripOuter(e.text).replace(/[「」『』]/g, ''),
    mood: e.mood, moodDesc: MOOD_DESC[e.mood]
  })) };
}

const plan = [];

Object.keys(CHARS).forEach(id => {
  const c = CHARS[id];
  const entries = [];
  if(c.quote) entries.push({ key:'quote', text:c.quote, mood:'quote' });
  (c.lines || []).forEach((t, i) => entries.push({ key:'line' + (i + 1), text:t, mood:'cheer' }));
  if(c.ultName) entries.push({ key:'ult', text:c.ultName, mood:'ult' });
  if(c.win) entries.push({ key:'win', text:c.win, mood:'win' });
  plan.push(planFor(id, c.name, entries));
});

/* 剧情台词：who 为角色名时归到对应角色，系统旁白不配音 */
const nameToId = {};
Object.keys(CHARS).forEach(id => { nameToId[CHARS[id].name] = id; });
const storyCounters = {};
STAGES.forEach(st => {
  (st.story || []).forEach(line => {
    const who = String(line.who || '');
    if(who === '系统') return;
    const id = who === '惰性魔王' ? 'boss' : nameToId[who];
    if(!id) return;
    storyCounters[id] = (storyCounters[id] || 0) + 1;
    const key = 'story' + storyCounters[id];
    const target = plan.find(p => p.id === id) || (plan.push(planFor(id, who, [])), plan[plan.length - 1]);
    target.lines.push({ key, file: id + '_' + key + '.wav', text: stripOuter(line.text),
      say: stripOuter(line.text).replace(/[「」『』]/g, ''), mood:'story', moodDesc: MOOD_DESC.story, stage: st.id });
  });
});

fs.writeFileSync(path.join(ROOT, 'tools', 'voiceplan.json'), JSON.stringify(plan, null, 2), 'utf8');
const total = plan.reduce((s, p) => s + p.lines.length, 0);
console.log('characters:', plan.length, 'lines:', total);
plan.forEach(p => console.log(p.id, p.name, p.lines.map(l => l.key).join(',')));
