/* ============================================================
   燃动次元 · SWEAT HEROES  —  运动锻炼 × 二次元体感 RPG
   纯前端实现：摄像头运动能量检测 / 节奏按键 / 自由计数
   ============================================================ */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const SAVE_KEY = 'sweat_heroes_save_v1';

/* ---------------- 数据设定 ---------------- */
const CHARS = {
  harune: {
    id:'harune', name:'星野晴音', title:'元气应援偶像', color:'#ff5fa2', glow:'rgba(255,95,162,.42)',
    img:'assets/harune.png', bonus:'cardio', hair:'twin',
    skill:'星光节拍 · STARLIGHT BEAT', skillDesc:'8 秒内所有判定得分 ×2，星光连击爆发',
    ultName:'星光节拍！！', ultEn:'STARLIGHT BEAT', ultType:'score2x',
    quote:'「一起把汗水变成光芒吧！」',
    win:'「今天的我们，闪闪发光！下次也要一起动起来哦～」',
    lines:['「节奏跟上啦！再跳出一点气势！」','「哇，这个动作超标准！」','「心率上升了～感觉能飞起来！」','「别停下，应援声援你！」']
  },
  rin: {
    id:'rin', name:'绫濑凛', title:'剑道部王牌', color:'#4da3ff', glow:'rgba(77,163,255,.38)',
    img:'assets/rin.png', bonus:'power', hair:'pony',
    skill:'一闪·汗刃 · FLASH SLASH', skillDesc:'立即获得 1500 分，8 秒内得分 ×1.8',
    ultName:'一闪·汗刃！！', ultEn:'FLASH SLASH', ultType:'slash',
    quote:'「流下的每一滴汗，都是变强的证明。」',
    win:'「毫无松懈的一战。明日也继续磨炼吧。」',
    lines:['「核心收紧，不要借力。」','「不错，姿态很稳。」','「再坚持一拍，斩断惰性。」','「呼吸乱了就放慢，别硬撑。」']
  },
  satsuki: {
    id:'satsuki', name:'白鸟纱月', title:'月华魔法少女', color:'#b892ff', glow:'rgba(184,146,255,.4)',
    img:'assets/satsuki.png', bonus:'flex', hair:'long',
    skill:'月华治愈阵 · LUNAR HEAL', skillDesc:'体力全满，8 秒内判定更宽容且得分 ×1.5',
    ultName:'月华治愈阵！！', ultEn:'LUNAR HEAL', ultType:'heal',
    quote:'「慢慢来也没关系，我会一直陪着你。」',
    win:'「辛苦了～好好补水，温柔地对待自己哦。」',
    lines:['「很好哦，按自己的节奏来就好。」','「月光照着你呢，再坚持一下～」','「累了就深呼吸，我在这儿。」','「身体暖起来了，真棒。」']
  },
  yuto: {
    id:'yuto', name:'神城悠斗', title:'篮球部热血王牌', color:'#ff8a5b', glow:'rgba(255,138,91,.42)',
    img:'assets/yuto.png', bonus:'power', hair:'spiky', male:true, band:'#ffd166',
    skill:'炎之灌篮 · BLAZE DUNK', skillDesc:'立即获得 1500 分，8 秒内得分 ×1.8',
    ultName:'炎之灌篮！！', ultEn:'BLAZE DUNK', ultType:'slash',
    quote:'「把汗水砸进地板，下一球一定进！」',
    win:'「痛快！这一身汗就是今天最好的战绩，再来一场吧！」',
    lines:['「核心别松，最后三拍冲上去！」','「哈哈，这动作有气势！」','「心跳上来了，这才叫训练！」','「喘得过气就别停，跟我顶住！」']
  },
  ritsu: {
    id:'ritsu', name:'冰室律', title:'街舞节奏掌控者', color:'#4de2ff', glow:'rgba(77,226,255,.4)',
    img:'assets/ritsu.png', bonus:'cardio', hair:'layer', streak:'#7ee8ff', male:true, band:'#b892ff',
    skill:'零度节拍 · ZERO BEAT', skillDesc:'8 秒内所有判定得分 ×2，节拍判定更精准',
    ultName:'零度节拍！！', ultEn:'ZERO BEAT', ultType:'score2x',
    quote:'「跟着拍子走，身体会自己找到答案。」',
    win:'「节奏稳住了。下次也一起把心率拉满吧。」',
    lines:['「别抢拍，踩在鼓点上。」','「不错，频率对上了。」','「呼吸放进节拍里，动作会变轻。」','「再稳一拍，完美就是你的。」']
  },
  shuya: {
    id:'shuya', name:'九条朔夜', title:'哥特暗黑贝斯手', color:'#c84bff', glow:'rgba(200,75,255,.42)', dark:true,
    img:'assets/shuya.png', bonus:'flex', hair:'goth', streak:'#6b2fbf', clip:'#e6d2ff',
    skill:'夜幕安魂曲 · NOCTURNE REQUIEM', skillDesc:'立即获得 1500 分，8 秒内得分 ×1.8，暗紫音浪席卷全场',
    ultName:'夜幕安魂曲！！', ultEn:'NOCTURNE REQUIEM', ultType:'slash',
    quote:'「汗水与琴弦一样，越绷紧，越能奏出回响。」',
    win:'「这一曲收尾得不错。下次，把节拍再压低一点吧。」',
    lines:['「别急着收势，把这一拍弹满。」','「姿态很美，再沉一点更稳。」','「呼吸沉进腹腔，别让肩膀替你发力。」','「再坚持一小节，终章快到了。」']
  },
  mia: {
    id:'mia', name:'鸣海米亚', title:'赛博机能电竞少女', color:'#8cff6b', glow:'rgba(140,255,107,.4)',
    img:'assets/mia.png', bonus:'cardio', hair:'bob', streak:'#7dffb2', visor:'#8affd6', band:'#8cff6b',
    skill:'超频脉冲 · OVERCLOCK PULSE', skillDesc:'8 秒内所有判定得分 ×2，全速刷新个人纪录',
    ultName:'超频脉冲！！', ultEn:'OVERCLOCK PULSE', ultType:'score2x',
    quote:'「系统已就绪，来刷新今天的最高连击吧！」',
    win:'「纪录更新～这波操作，稳稳拿下！」',
    lines:['「帧率稳住，节奏别掉线！」','「漂亮，这波连击能上排行榜！」','「心率拉满，但动作别变形哦～」','「最后两拍，给我一个完美收尾！」']
  },
  shenyan: {
    id:'shenyan', name:'沈砚', title:'国风太极武道少年', color:'#3fd6a8', glow:'rgba(63,214,168,.4)',
    img:'assets/shenyan.png', bonus:'flex', hair:'topknot', pin:'#7fe8b8', male:true,
    skill:'青鸾破空 · AZURE PHOENIX', skillDesc:'立即获得 1500 分，8 秒内得分 ×1.8，以柔化刚',
    ultName:'青鸾破空！！', ultEn:'AZURE PHOENIX', ultType:'slash',
    quote:'「以柔化刚，呼吸顺了，动作自然就稳。」',
    win:'「气顺体舒，今日一练恰到好处。」',
    lines:['「松肩沉肘，力自脚底生。」','「动作缓些无妨，气不能断。」','「意到身随，不必急于求快。」','「收势时缓缓吐气，让身体归于平静。」']
  },
  louis: {
    id:'louis', name:'御影路易', title:'贵族击剑王子', color:'#ffd36b', glow:'rgba(255,211,107,.42)',
    img:'assets/louis.png', bonus:'cardio', hair:'wave', brooch:'#ff4d6d', band:'#fff2c9', male:true, royal:true,
    skill:'玫瑰圆舞曲 · ROSE WALTZ', skillDesc:'体力全满，8 秒内判定更宽容且得分 ×1.5，优雅化解疲惫',
    ultName:'玫瑰圆舞曲！！', ultEn:'ROSE WALTZ', ultType:'heal',
    quote:'「请允许我为你领舞——把每一次挥汗，都跳成礼赞。」',
    win:'「完美的一支舞。下一次，也请与我共赴汗水之约。」',
    lines:['「步法轻一点，姿态便更从容。」','「精彩，这一式很有骑士风范。」','「呼吸与节拍相和，疲惫自会退散。」','「最后一拍，请容许我为你喝彩。」']
  },
  lilith: {
    id:'lilith', name:'黑濑莉莉丝', title:'暗夜血族大小姐', color:'#ff4d7a', glow:'rgba(255,77,122,.42)',
    img:'assets/lilith.png', bonus:'power', hair:'dark_curl', streak:'#b81d46', clip:'#ff6b9d', noBand:true, dark:true,
    skill:'血月玫瑰 · BLOOD ROSE', skillDesc:'立即获得 1500 分，8 秒内得分 ×1.8，血色玫瑰席卷赛场',
    ultName:'血月玫瑰！！', ultEn:'BLOOD ROSE', ultType:'slash',
    quote:'「把心跳交给我吧……这场训练，会让你彻底醒来。」',
    win:'「这一身汗，倒配得上我的玫瑰。下次也别让我久等。」',
    lines:['「再深一点，让血脉都热起来。」','「嗯……这姿态，勉强配得上我的玫瑰。」','「别移开视线，盯住节拍。」','「最后一拍，把气力全交出来吧。」']
  },
  misa: {
    id:'misa', name:'宵宫弥撒', title:'暗黑修女审判官', color:'#c8d2ff', glow:'rgba(200,210,255,.4)',
    img:'assets/misa.png', bonus:'flex', hair:'veil', noBand:true, dark:true,
    skill:'圣罪赦免 · ABSOLUTION', skillDesc:'体力全满，8 秒内判定更宽容且得分 ×1.5，以肃穆净化疲惫',
    ultName:'圣罪赦免！！', ultEn:'ABSOLUTION', ultType:'heal',
    quote:'「不必畏惧汗水，自律本身就是最纯粹的祷告。」',
    win:'「今日的试炼已通过。带着这份节律，继续前行吧。」',
    lines:['「挺直脊背，动作不可散漫。」','「呼吸平稳，心便不会乱。」','「再坚持一拍，这便是你的忏悔与证言。」','「不必勉强自己，按正道完成即可。」']
  },
  yura: {
    id:'yura', name:'神乐幽罗', title:'和风暗黑巫女', color:'#ff5b4d', glow:'rgba(255,91,77,.42)',
    img:'assets/yura.png', bonus:'cardio', hair:'miko', clip:'#ff5b4d', noBand:true, dark:true,
    skill:'百鬼夜行阵 · HYAKKI PARADE', skillDesc:'8 秒内所有判定得分 ×2，狐火与符咒加护连击',
    ultName:'百鬼夜行阵！！', ultEn:'HYAKKI PARADE', ultType:'score2x',
    quote:'「符咒已燃，惰性退散——跟我踏完这一拍。」',
    win:'「驱散了今天的怠惰，干得不错。」',
    lines:['「狐火已起，别让节奏断了。」','「符咒生效，这动作很干净。」','「心神守住，百鬼便无处可乘。」','「最后一式，随我一同收势！」']
  },
  elicia: {
    id:'elicia', name:'艾莉西娅', title:'星辉舞会公主', color:'#7ec8ff', glow:'rgba(126,200,255,.44)',
    img:'assets/elicia.png', bonus:'flex', hair:'princess_braid', clip:'#ffd166', noBand:true, royal:true,
    skill:'星冠圆舞 · STARLIGHT WALTZ', skillDesc:'8 秒内所有判定得分 ×2，星辉随舞步洒满全场',
    ultName:'星冠圆舞！！', ultEn:'STARLIGHT WALTZ', ultType:'score2x',
    quote:'「请握住我的手，让今夜的星光为每一次舒展作证。」',
    win:'「这一支舞真美。下次的舞会，也请与我最先相约。」',
    lines:['「把肩线拉长，像星光落下的弧度。」','「慢一点，让呼吸跟上乐句。」','「很好，这一拍轻盈得如同旋转。」','「收尾时别忘了回以最从容的一笑。」']
  },
  freya: {
    id:'freya', name:'芙蕾雅', title:'蔷薇童话公主', color:'#ff8ab5', glow:'rgba(255,138,181,.44)',
    img:'assets/freya.png', bonus:'cardio', hair:'princess_rose', clip:'#ff5d8f', noBand:true, royal:true,
    skill:'蔷薇祝福 · ROSE BLESSING', skillDesc:'体力全满，8 秒内判定更宽容且得分 ×1.5，花瓣拂去疲惫',
    ultName:'蔷薇祝福！！', ultEn:'ROSE BLESSING', ultType:'heal',
    quote:'「带着笑意动起来吧！每一滴汗，都会开成一朵蔷薇～」',
    win:'「今天的花园因你而盛放，辛苦啦！」',
    lines:['「跟上轻快的步子，别憋着气哦～」','「好棒！脸颊都染上玫瑰色了。」','「再跳一拍，花瓣正为你打着节拍呢。」','「累了就深呼吸，我陪你慢慢收尾。」']
  },
  cecil: {
    id:'cecil', name:'塞西尔', title:'月影冰晶王子', color:'#a8e4ff', glow:'rgba(168,228,255,.44)',
    img:'assets/cecil.png', bonus:'power', hair:'prince_ice', clip:'#d8f4ff', noBand:true, male:true, royal:true,
    skill:'月霜裁决 · LUNAR FROST', skillDesc:'立即获得 1500 分，8 秒内得分 ×1.8，冰晶划破惰性',
    ultName:'月霜裁决！！', ultEn:'LUNAR FROST', ultType:'slash',
    quote:'「静心，凝神。以最克制的力量，完成最干脆的一击。」',
    win:'「姿态无可挑剔。这份自律，配得上王冠。」',
    lines:['「收束核心，力量自会凝于一点。」','「不必急躁，稳住这一拍便足够。」','「很好，冰面般的沉静与锐利。」','「最后一式，干脆地收势。」']
  },
  aris: {
    id:'aris', name:'阿瑞斯', title:'日轮王储', color:'#ffc857', glow:'rgba(255,200,87,.44)',
    img:'assets/aris.png', bonus:'cardio', hair:'prince_sun', clip:'#ffb830', noBand:true, male:true, royal:true,
    skill:'日轮加冕 · SOLAR CORONATION', skillDesc:'8 秒内所有判定得分 ×2，把全场的活力点燃至顶点',
    ultName:'日轮加冕！！', ultEn:'SOLAR CORONATION', ultType:'score2x',
    quote:'「把心率拉起来！今天这轮训练，由我们加冕夺冠！」',
    win:'「漂亮！这份气势，就是王储该有的燃法！」',
    lines:['「别收着，把这一拍打到最亮！」','「节奏正好，继续保持冲锋！」','「汗水就是最耀眼的勋章。」','「最后一拍，全力和我一起冲过去！」']
  },
  seraphina: {
    id:'seraphina', name:'塞拉菲娜', title:'星穹圣歌女神', color:'#ffd766', glow:'rgba(255,215,102,.46)',
    img:'assets/seraphina.png', bonus:'flex', hair:'long', clip:'#ffe89a', noBand:true, royal:true, gacha:true, ssr:true,
    skill:'天穹圣咏 · CELESTIAL HYMN', skillDesc:'8 秒内判定得分 ×2，星穹圣歌令全场动作轻盈如羽',
    ultName:'天穹圣咏！！', ultEn:'CELESTIAL HYMN', ultType:'score2x',
    quote:'「让心跳与星光同频，今天也要唱到最亮的一拍！」',
    win:'「听见了吗？这份自律，正化作最动听的圣咏。」',
    lines:['「抬起手臂，像星光划过天穹。」','「呼吸放轻，旋律自会带你向前。」','「太棒了，翅膀也忍不住为你喝彩！」','「最后一拍，把光芒留在心口吧。」']
  },
  kuroha: {
    id:'kuroha', name:'黑羽', title:'赛博夜刃', color:'#d688ff', glow:'rgba(214,136,255,.44)',
    img:'assets/kuroha.png', bonus:'power', hair:'goth', streak:'#5fe8ff', visor:'#ff4d6d', noBand:true, dark:true, gacha:true,
    skill:'霓虹断空 · NEON SLASH', skillDesc:'立即获得 1500 分，8 秒内得分 ×1.8，切碎所有惰性程序',
    ultName:'霓虹断空！！', ultEn:'NEON SLASH', ultType:'slash',
    quote:'「系统已锁定。接下来，用汗水把怠惰一刀两断。」',
    win:'「任务完成。你的心率曲线，漂亮得无可挑剔。」',
    lines:['「核心收紧，别给惰性留空隙。」','「节拍校准完毕，跟上我。」','「这一击很干净，继续压住节奏。」','「收尾利落一点，这才是夜刃的风格。」']
  },
  kaede: {
    id:'kaede', name:'枫斗', title:'炎武剑士', color:'#ff8a4c', glow:'rgba(255,138,76,.44)',
    img:'assets/kaede.png', bonus:'power', hair:'spiky', band:'#ff6b3d', male:true, gacha:true,
    skill:'烈焰连斩 · BLAZE COMBO', skillDesc:'8 秒内判定得分 ×2，连击越高燃焰越旺',
    ultName:'烈焰连斩！！', ultEn:'BLAZE COMBO', ultType:'score2x',
    quote:'「热身结束！把这一场训练，烧成我们的胜仗！」',
    win:'「痛快！这股气势，连火焰都追不上你！」',
    lines:['「腰背挺直，力量从脚下燃起来！」','「别停，连击一断火就熄了！」','「就是这一拍，给我全力打出去！」','「最后一下，燃到最尽兴！」']
  },
  yukina: {
    id:'yukina', name:'雪奈', title:'月镜巫女', color:'#a8e4ff', glow:'rgba(168,228,255,.44)',
    img:'assets/yukina.png', bonus:'cardio', hair:'long', clip:'#d8f6ff', noBand:true, gacha:true,
    skill:'镜月净化 · LUNAR PURIFY', skillDesc:'体力全满，8 秒内判定更宽容且得分 ×1.5，冰镜拂去疲惫',
    ultName:'镜月净化！！', ultEn:'LUNAR PURIFY', ultType:'heal',
    quote:'「月色澄明，愿每一次舒展都映出更轻盈的自己。」',
    win:'「心身皆已澄净，今天的努力会被月光温柔记住。」',
    lines:['「肩放松，让呼吸像雪一样安静落下。」','「不必急，镜月会替你数着节拍。」','「很好，这一式清透又端正。」','「慢慢收势，把余韵留给今晚的月。」']
  }
};
const BASE_CHAR_IDS = Object.keys(CHARS).filter(id=>!CHARS[id].gacha);
const GACHA_CHAR_IDS = Object.keys(CHARS).filter(id=>!!CHARS[id].gacha);

/* ---------------- 角色专属台词语音 · 二次元声优系别 2.0 ---------------- */
/* 参照当代二次元游戏的「配音系别」设计：元气偶像系／冰山冷冽系／治愈系／热血少年系／暗黑戏剧系／优雅宫廷系等。
   声学指纹 = 音色类别 + 声优系别 + 音高 + 语速 + 音量 + 情绪曲线 + 演出停顿；原立绘与 Q 版素材保持不变。
   说明：纯前端离线使用浏览器语音合成，非真人声优录音，通过系别标定 + 分段语气演出贴近二次元游戏听觉气质。 */
const VOICE_ARCHETYPES = {
  genki:   { label:'元气偶像系', desc:'高亮上扬、句尾带笑，节拍轻快',      pause:65,  arc:1.10, tail:'up' },
  cool:    { label:'冰山冷冽系', desc:'低平干净、收字利落，不做多余起伏',  pause:145, arc:0.98, tail:'flat' },
  yuru:    { label:'柔暖治愈系', desc:'放慢语速、轻落尾音，像贴耳安抚',    pause:125, arc:1.02, tail:'soft' },
  shounen: { label:'热血少年系', desc:'起势明亮、重音扎实，冲刺感强',      pause:75,  arc:1.13, tail:'burst' },
  dandy:   { label:'松弛律动系', desc:'中低慵懒、带拍点拖尾',              pause:115, arc:1.03, tail:'soft' },
  goth:    { label:'暗黑戏剧系', desc:'极低沉缓、刻意留白，尾音压暗',      pause:185, arc:0.96, tail:'dark' },
  cyber:   { label:'电波机敏系', desc:'高频快切、顿挫分明，电子感强',      pause:55,  arc:1.14, tail:'up' },
  wuxia:   { label:'温润国风系', desc:'字正腔圆、气息绵长，收势沉稳',      pause:135, arc:1.00, tail:'flat' },
  noble:   { label:'优雅宫廷系', desc:'中高从容、抑扬有礼，尾音轻扬',      pause:105, arc:1.05, tail:'up' },
  femme:   { label:'魅惑御姐系', desc:'低缓黏腻、气声拖尾，柔中带锋',      pause:165, arc:1.00, tail:'soft' },
  nun:     { label:'肃穆圣洁系', desc:'低平克制、匀速庄重，不扬不坠',      pause:155, arc:0.97, tail:'flat' },
  miko:    { label:'灵厉巫祝系', desc:'清亮利落、咒文式顿挫',              pause:105, arc:1.08, tail:'burst' },
  diva:    { label:'空灵歌姬系', desc:'柔亮舒展、气息轻飘，尾音上托',      pause:135, arc:1.06, tail:'soft' },
  demon:   { label:'魔王威压系', desc:'极低速沉、字字碾压，尾音下坠',      pause:215, arc:0.94, tail:'dark' }
};
const VOICE_PROFILES = {
  harune:    { label:'元气偶像系 · 少女高音', tone:'元气偶像', arch:'genki',   slot:'xiaoxiao', gender:'female', pitch:1.56, rate:1.24, volume:1.00, hint:['xiaoxiao','xiaoyi','yaoyao','female','女'] },
  rin:       { label:'冰山冷冽系 · 剑道女声', tone:'冰山冷冽', arch:'cool',    slot:'huihui',   gender:'female', pitch:0.90, rate:1.06, volume:0.96, hint:['huihui','xiaoxiao','female','女'] },
  satsuki:   { label:'柔暖治愈系 · 月华女声', tone:'柔暖治愈', arch:'yuru',    slot:'yaoyao',   gender:'female', pitch:1.26, rate:0.86, volume:0.92, hint:['yaoyao','xiaoxiao','female','女'] },
  yuto:      { label:'热血少年系 · 篮球王牌', tone:'热血少年', arch:'shounen', slot:'yunxi',    gender:'male',   pitch:0.84, rate:1.24, volume:1.00, hint:['yunxi','kangkang','male','男'] },
  ritsu:     { label:'松弛律动系 · 街舞青年', tone:'松弛律动', arch:'dandy',   slot:'yunjian',  gender:'male',   pitch:0.92, rate:1.06, volume:0.94, hint:['yunjian','yunxi','male','男'] },
  shuya:     { label:'暗黑戏剧系 · 哥特贝斯', tone:'暗黑戏剧', arch:'goth',    slot:'huihui',   gender:'female', pitch:0.74, rate:0.82, volume:0.90, hint:['huihui','xiaoxiao','female','女'] },
  mia:       { label:'电波机敏系 · 赛博少女', tone:'电波机敏', arch:'cyber',   slot:'xiaoyi',   gender:'female', pitch:1.44, rate:1.30, volume:0.98, hint:['xiaoyi','xiaoxiao','female','女'] },
  shenyan:   { label:'温润国风系 · 太极少年', tone:'温润国风', arch:'wuxia',   slot:'yunxi',    gender:'male',   pitch:0.86, rate:0.84, volume:0.94, hint:['yunxi','yunjian','male','男'] },
  louis:     { label:'优雅宫廷系 · 贵族王子', tone:'优雅宫廷', arch:'noble',   slot:'yunxi',    gender:'male',   pitch:1.06, rate:0.90, volume:0.96, hint:['yunxi','male','男'] },
  lilith:    { label:'魅惑御姐系 · 血族大小姐', tone:'魅惑御姐', arch:'femme', slot:'huihui',   gender:'female', pitch:0.76, rate:0.78, volume:0.92, hint:['huihui','xiaoxiao','female','女'] },
  misa:      { label:'肃穆圣洁系 · 审判修女', tone:'肃穆圣洁', arch:'nun',     slot:'huihui',   gender:'female', pitch:0.72, rate:0.78, volume:0.90, hint:['huihui','female','女'] },
  yura:      { label:'灵厉巫祝系 · 和风巫女', tone:'灵厉巫祝', arch:'miko',    slot:'xiaoxiao', gender:'female', pitch:1.10, rate:1.10, volume:0.98, hint:['xiaoxiao','huihui','female','女'] },
  elicia:    { label:'优雅宫廷系 · 星辉公主', tone:'优雅宫廷', arch:'noble',   slot:'yaoyao',   gender:'female', pitch:1.20, rate:0.92, volume:0.95, hint:['yaoyao','xiaoxiao','female','女'] },
  freya:     { label:'元气偶像系 · 蔷薇公主', tone:'元气偶像', arch:'genki',   slot:'xiaoyi',   gender:'female', pitch:1.52, rate:1.12, volume:1.00, hint:['xiaoyi','xiaoxiao','female','女'] },
  cecil:     { label:'冰山冷冽系 · 冰晶王子', tone:'冰山冷冽', arch:'cool',    slot:'yunjian',  gender:'male',   pitch:0.80, rate:0.82, volume:0.92, hint:['yunjian','yunxi','male','男'] },
  aris:      { label:'热血少年系 · 日轮王储', tone:'热血少年', arch:'shounen', slot:'kangkang', gender:'male',   pitch:0.98, rate:1.14, volume:1.00, hint:['kangkang','yunxi','male','男'] },
  seraphina: { label:'空灵歌姬系 · 星穹女神', tone:'空灵歌姬', arch:'diva',    slot:'yaoyao',   gender:'female', pitch:1.32, rate:0.88, volume:0.96, hint:['yaoyao','xiaoxiao','female','女'] },
  kuroha:    { label:'冰山冷冽系 · 赛博夜刃', tone:'冰山冷冽', arch:'cool',    slot:'huihui',   gender:'female', pitch:0.84, rate:1.18, volume:0.96, hint:['huihui','xiaoyi','female','女'] },
  kaede:     { label:'热血少年系 · 炎武剑士', tone:'热血少年', arch:'shounen', slot:'kangkang', gender:'male',   pitch:0.74, rate:1.20, volume:1.00, hint:['kangkang','yunxi','male','男'] },
  yukina:    { label:'柔暖治愈系 · 月镜巫女', tone:'柔暖治愈', arch:'yuru',    slot:'xiaoxiao', gender:'female', pitch:1.16, rate:0.84, volume:0.92, hint:['xiaoxiao','yaoyao','female','女'] },
  boss:      { label:'魔王威压系 · 惰性魔王', tone:'魔王威压', arch:'demon',   slot:'yunjian',  gender:'male',   pitch:0.50, rate:0.76, volume:0.95, hint:['yunjian','dali','male','男'] }
};
/* 场景情绪：叠加在角色声优系别上，并驱动句尾语气弧线（初遇 / 应援 / 必杀 / 胜利 / 剧情 / 邂逅） */
const VOICE_MOODS = {
  quote: { label:'初遇', pitch:1.00, rate:1.00, volume:1.00, lift:1.00, tail:'soft' },
  cheer: { label:'应援', pitch:1.05, rate:1.08, volume:1.01, lift:1.06, tail:'up' },
  ult:   { label:'必杀', pitch:1.08, rate:1.12, volume:1.03, lift:1.16, tail:'burst' },
  win:   { label:'胜利', pitch:1.03, rate:0.96, volume:0.98, lift:1.04, tail:'smile' },
  story: { label:'剧情', pitch:0.96, rate:0.92, volume:0.95, lift:0.98, tail:'calm' },
  gacha: { label:'邂逅', pitch:1.06, rate:1.02, volume:1.00, lift:1.08, tail:'up' }
};
/* 系统中文音色天然声线差异补偿：换音色后仍维持角色系别，不因音色过尖／过闷而跑调 */
const VOICE_TIMBRE_BIAS = [
  { re:/xiaoxiao|晓晓/i,      pitch:0.94, rate:0.98, color:'明亮少女' },
  { re:/xiaoyi|晓伊/i,        pitch:0.86, rate:1.02, color:'纤细清亮' },
  { re:/yaoyao|瑶瑶/i,        pitch:0.92, rate:0.96, color:'柔暖女声' },
  { re:/huihui|辉辉/i,        pitch:1.08, rate:0.98, color:'成熟女声' },
  { re:/lili|莉莉|tingting|婷婷/i, pitch:0.98, rate:0.98, color:'温软女声' },
  { re:/yunxi|云希/i,         pitch:0.96, rate:1.00, color:'清朗少年' },
  { re:/yunjian|云健/i,       pitch:1.06, rate:0.98, color:'沉稳男声' },
  { re:/kangkang|康康/i,      pitch:1.04, rate:0.96, color:'浑厚男声' },
  { re:/yunyang|云扬/i,       pitch:1.00, rate:0.96, color:'稳重男声' },
  { re:/xiaochen|晓辰/i,      pitch:0.98, rate:1.00, color:'少年中音' }
];
/* 逐句词法子情绪：同角色的每句应援／剧情台词也能有强化的呐喊、柔化的安抚、迟疑的气声等差别 */
const VOICE_SUBMOODS = [
  { re:/……|\.\.\./,          label:'气声', pitch:0.95, rate:0.84, volume:0.90 },
  { re:/[！!]{2,}|！！/,      label:'爆发', pitch:1.05, rate:1.06, volume:1.03 },
  { re:/[！!]/,               label:'强调', pitch:1.03, rate:1.04, volume:1.01 },
  { re:/[？?]/,               label:'上扬', pitch:1.03, rate:0.98, volume:1.00 },
  { re:/请|允许|愿|温柔|慢慢|深呼吸|陪|别勉强|辛苦/, label:'柔化', pitch:0.99, rate:0.94, volume:0.94 },
  { re:/冲|斩|破|燃|全力|别停|拉满|加冕|冲过去|收势/, label:'强化', pitch:1.04, rate:1.06, volume:1.02 }
];
/* 14 系别专属演出脚本：起势／推进／尾音／停顿走向各不相同，让系别差异从数值变成「语气走势」 */
const VOICE_ACT_SCRIPTS = {
  genki:   { intro:1.02, mid:1.06, tailPitch:1.13, tailRate:1.06, gapMul:0.70, stage:'上扬' },
  cool:    { intro:0.99, mid:0.97, tailPitch:0.95, tailRate:0.92, gapMul:1.10, stage:'收束' },
  yuru:    { intro:0.98, mid:1.00, tailPitch:0.97, tailRate:0.88, gapMul:1.00, stage:'轻落' },
  shounen: { intro:0.98, mid:1.03, tailPitch:1.15, tailRate:1.10, gapMul:0.80, stage:'冲刺' },
  dandy:   { intro:0.97, mid:1.00, tailPitch:0.96, tailRate:0.90, gapMul:1.00, stage:'拖拍' },
  goth:    { intro:0.96, mid:0.94, tailPitch:0.90, tailRate:0.84, gapMul:1.25, stage:'压暗' },
  cyber:   { intro:1.03, mid:1.07, tailPitch:1.12, tailRate:1.10, gapMul:0.60, stage:'切拍' },
  wuxia:   { intro:0.99, mid:1.00, tailPitch:0.96, tailRate:0.94, gapMul:1.05, stage:'收势' },
  noble:   { intro:1.00, mid:1.03, tailPitch:1.06, tailRate:0.94, gapMul:0.95, stage:'扬礼' },
  femme:   { intro:0.98, mid:0.97, tailPitch:0.94, tailRate:0.86, gapMul:1.15, stage:'低语' },
  nun:     { intro:0.98, mid:0.98, tailPitch:0.97, tailRate:0.94, gapMul:1.10, stage:'肃收' },
  miko:    { intro:1.00, mid:1.04, tailPitch:1.09, tailRate:1.04, gapMul:0.90, stage:'断咒' },
  diva:    { intro:0.99, mid:1.03, tailPitch:1.09, tailRate:0.90, gapMul:1.05, stage:'上托' },
  demon:   { intro:0.96, mid:0.93, tailPitch:0.87, tailRate:0.82, gapMul:1.30, stage:'碾压' }
};

Object.values(CHARS).forEach(c=>{
  c.chibi = 'assets/chibi/'+c.id+'_s.png';
  /* 轻量优化图（由 tools/make_opt_images.py 生成；原始 PNG 立绘与 Q 版原图保持不变，加载失败自动回退） */
  c.imgOpt = 'assets/opt/'+c.id+'.webp';        // 960px 立绘：标题页 / 角色页 / 训练台 / 剧情
  c.avatarOpt = 'assets/opt/av_'+c.id+'.webp';  // 128px 头像：列表 / 联机 / 语音气泡 / 图鉴
  c.qOpt = 'assets/opt/q_'+c.id+'.webp';        // 560px Q 版：Q 版模式展示
});
/* 给已有 <img> 设置轻量图，失败时自动回退原图 */
function setCharImg(el, c, kind){
  if(!el || !c) return;
  const k = kind || 'full';
  const opt = k==='chibi' ? (c.qOpt || c.chibi) : k==='avatar' ? (c.avatarOpt || c.chibi) : (c.imgOpt || c.img);
  const orig = k==='full' ? c.img : c.chibi;
  el.onerror = ()=>{ el.onerror = null; if(orig && opt !== orig) el.src = orig; };
  el.src = opt;
}
/* 生成带回退的 <img> 标签 */
function charImgTag(c, kind, style, alt){
  const k = kind || 'full';
  const opt = k==='chibi' ? (c.qOpt || c.chibi) : k==='avatar' ? (c.avatarOpt || c.chibi) : (c.imgOpt || c.img);
  const orig = k==='full' ? c.img : c.chibi;
  return `<img src="${opt}" alt="${alt || c.name}"${orig ? ` onerror="this.onerror=null;this.src='${orig}'"` : ''}${style ? ` style="${style}"` : ''}>`;
}

/* Q 版形象为好感度奖励：好感达标免费解锁，也可用金币提前解锁；未解锁仍可预览，原高清立绘始终保持不变 */
const CHIBI_AFF_REQUIRE = 25;
const CHIBI_EARLY_COST = 150;
/* 金币为充值购买的游戏道具：演示档位仅模拟到账，不接入真实支付 */
const SHOP_PACKS = [
  { id:'starter', name:'体验补给', price:6, coins:60, bonus:'', tag:'' },
  { id:'energy',  name:'活力充能', price:30, coins:320, bonus:'含赠 20', tag:'热销', hot:true },
  { id:'sparkle', name:'闪耀礼盒', price:68, coins:760, bonus:'含赠 60', tag:'超值', hot:true },
  { id:'star',    name:'星耀典藏', price:128, coins:1500, bonus:'含赠 220', tag:'推荐', hot:true }
];
/* 幸运转盘：积分可免费训练获得，金币为充值道具 */
const ROLL_POINTS_COST = 100;
const ROLL_COIN_COST = 120;
const ROLL_FIVE_COST = 500;
const GACHA_POOL = [
  { id:'seraphina', type:'char', weight:3, rarity:'SSR', label:'塞拉菲娜', icon:'👑' },
  { id:'kuroha',    type:'char', weight:7, rarity:'SR',  label:'黑羽',     icon:'🗡' },
  { id:'kaede',     type:'char', weight:7, rarity:'SR',  label:'枫斗',     icon:'🔥' },
  { id:'yukina',    type:'char', weight:7, rarity:'SR',  label:'雪奈',     icon:'❄️' },
  { id:'points60',  type:'points', weight:16, amount:60, rarity:'R', label:'积分 +60', icon:'⭐' },
  { id:'coins80',   type:'coins', weight:18, amount:80, rarity:'R', label:'金币 +80', icon:'🪙' },
  { id:'stats',     type:'stats', weight:14, rarity:'R', label:'属性 +1',  icon:'💪' },
  { id:'chibi',     type:'chibi', weight:28, rarity:'N', label:'Q版解锁券', icon:'🧸' }
];
const GACHA_TOTAL_WEIGHT = GACHA_POOL.reduce((s,p)=>s+p.weight,0);
let wheelAngle = 0, wheelSpinning = false;
function charOwned(id){ return (S.ownedChars||[]).includes(id); }
function chibiAff(id){ return S.affinities[id] || 0; }
function chibiUnlocked(id){ return chibiAff(id) >= CHIBI_AFF_REQUIRE || (S.chibiEarly||[]).includes(id); }
function avatarHTML(c, style){
  /* 头像统一走 128px 轻量 WebP，失败回退 320px Q 版 PNG；灰度锁仍显示 Q 版预览 */
  const fb = c.chibi ? ` onerror="this.onerror=null;this.src='${c.chibi}'"` : '';
  if(chibiUnlocked(c.id)) return `<img src="${(c.avatarOpt||c.chibi)}" alt="${c.name}"${fb}${style?' style="'+style+'"':''}>`;
  return `<div class="chibi-lock"${style?' style="'+style+'"':''}><img src="${(c.avatarOpt||c.chibi)}" alt="${c.name} Q版预览"${fb}><span class="lock-badge">🔒</span><small>${chibiAff(c.id)}/${CHIBI_AFF_REQUIRE}</small></div>`;
}
function earlyUnlockChibi(id){
  const c = CHARS[id]; if(!c || chibiUnlocked(id)) return false;
  if(S.coins < CHIBI_EARLY_COST){
    SFX.MISS(); toast(`🪙 金币不足：提前解锁 ${c.name} 需 ${CHIBI_EARLY_COST} 金币（当前 ${S.coins}），可在右上角 🛒 充值中心购买`);
    return false;
  }
  S.coins -= CHIBI_EARLY_COST;
  S.chibiEarly = S.chibiEarly || [];
  if(!S.chibiEarly.includes(id)) S.chibiEarly.push(id);
  save(); updateHUD(); SFX.PERFECT();
  toast(`🧸 提前解锁成功：${c.name} 的专属 Q 版形象！`);
  renderChars();
  if($('chibi-wall')) renderCodex();
  return true;
}

/* ---------------- 金币充值商店（演示模拟，不接真实支付） ---------------- */
function openShop(){ renderShop(); $('overlay-shop').classList.add('show'); SFX.click(); }
function closeShop(){ $('overlay-shop').classList.remove('show'); SFX.click(); }
function renderShop(){
  $('shop-coins').textContent = S.coins;
  const packs = $('shop-packs'); packs.innerHTML='';
  SHOP_PACKS.forEach(p=>{
    const card = document.createElement('div');
    card.className = 'shop-pack' + (p.hot?' hot':'');
    card.innerHTML = `${p.tag?`<span class="pk-tag">${p.tag}</span>`:''}
      <div class="pk-name">${p.name}</div>
      <div class="pk-coin">🪙 ${p.coins}</div>
      <div class="pk-price">演示价 ¥${p.price}${p.bonus?' · '+p.bonus:''}</div>
      <button class="btn sm" data-pack="${p.id}">模拟充值</button>`;
    card.querySelector('button').onclick = ()=> buyPack(p.id);
    packs.appendChild(card);
  });
  const log = $('shop-log'); log.innerHTML='';
  if(!S.rechargeLog.length){ log.innerHTML='<div class="shop-log-row">暂无充值记录</div>'; return; }
  S.rechargeLog.slice(-8).reverse().forEach(r=>{
    const row = document.createElement('div'); row.className='shop-log-row';
    row.innerHTML=`<span>${r.time} · ${r.name}（演示 ¥${r.price}）</span><b>🪙 +${r.coins}</b>`;
    log.appendChild(row);
  });
}
function buyPack(id){
  const p = SHOP_PACKS.find(x=>x.id===id); if(!p) return;
  S.coins += p.coins;
  S.rechargeLog.push({
    time:new Date().toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}),
    name:p.name, price:p.price, coins:p.coins
  });
  if(S.rechargeLog.length > 20) S.rechargeLog = S.rechargeLog.slice(-20);
  save(); updateHUD(); SFX.PERFECT();
  toast(`🛒 模拟充值到账：${p.name} 🪙 +${p.coins}（无真实扣款）`);
  renderShop(); renderChars();
  if($('chibi-wall')) renderCodex();
}
$('btn-shop').onclick = openShop;
$('hud-coins-chip').onclick = openShop;
$('btn-shop-close').onclick = closeShop;
$('overlay-shop').onclick = e=>{ if(e.target===$('overlay-shop')) closeShop(); };

const EXERCISES = {
  jumping_jack:{ id:'jumping_jack', name:'开合跳', en:'JUMPING JACK', met:8.0, reps:20, tempo:104, group:'心肺',
    tips:['双脚同时向外跳开，双臂从身侧举过头顶','落地时屈膝缓冲，保持核心收紧','跟随节拍连续开合，呼吸均匀'] },
  squat:{ id:'squat', name:'深蹲', en:'SQUAT', met:5.0, reps:16, tempo:72, group:'力量',
    tips:['双脚与肩同宽，脚尖微微外展','臀部向后坐，膝盖方向与脚尖一致','下蹲吸气、起身呼气，腰背挺直'] },
  high_knees:{ id:'high_knees', name:'高抬腿', en:'HIGH KNEES', met:8.0, reps:24, tempo:124, group:'心肺',
    tips:['左右腿交替抬至髋部高度','双臂自然前后摆动，上身保持直立','前脚掌落地，轻快有弹性'] },
  pushup:{ id:'pushup', name:'俯卧撑', en:'PUSH-UP', met:8.0, reps:12, tempo:60, group:'力量',
    tips:['双手略宽于肩，身体从头到脚成一条直线','屈肘下放至胸口接近地面，大臂约 45°','推起时呼气；可改跪姿降低难度'] },
  plank:{ id:'plank', name:'平板支撑', en:'PLANK', met:3.8, reps:20, tempo:50, group:'核心', hold:true,
    tips:['前臂撑地，肘部位于肩正下方','收紧腹部与臀部，不塌腰不翘臀','每拍保持住姿势，平稳呼吸'] },
  crunch:{ id:'crunch', name:'卷腹', en:'CRUNCH', met:5.0, reps:18, tempo:76, group:'核心',
    tips:['仰卧屈膝，双手轻扶耳侧不抱头','用腹部力量卷起肩胛骨，下背贴地','起时呼气、落时吸气，动作缓慢可控'] }
};

const STAGES = [
  { id:1, act:'ACT 01', name:'晨光田径场', sub:'唤醒被夺走的活力', icon:'🌅', c1:'#ff8a5b', c2:'#ff5fa2',
    rest:6, list:[{id:'jumping_jack',reps:18},{id:'squat',reps:14}], rounds:2,
    story:[{who:'星野晴音',text:'「惰性魔王『沙发黛蕾拉』把学院的活力全吸走啦！那种瘫在沙发上不想动的诅咒……」'},
           {who:'绫濑凛',text:'「与其发愁，不如先让身体热起来。开合跳 + 深蹲，两轮，现在开始。」'},
           {who:'系统',text:'训练开始！跟着动作示范挥汗，攒满必杀能量后按 F 或点击释放。'}] },
  { id:2, act:'ACT 02', name:'放学后社团楼', sub:'打破诅咒的第一道结界', icon:'🏫', c1:'#4de2ff', c2:'#5c8dff',
    rest:6, list:[{id:'squat',reps:16},{id:'high_knees',reps:20},{id:'crunch',reps:16}], rounds:2,
    story:[{who:'白鸟纱月',text:'「社团楼的门窗都被惰性藤蔓缠住了……需要更有节奏感的训练才能解开。」'},
           {who:'星野晴音',text:'「那就把心跳当成鼓点！深蹲、高抬腿、卷腹，一起来破结界～」'}] },
  { id:3, act:'ACT 03', name:'夏日祭广场', sub:'重燃熄灭的灯笼', icon:'🎆', c1:'#ff5fa2', c2:'#b892ff',
    rest:7, list:[{id:'jumping_jack',reps:20},{id:'high_knees',reps:24},{id:'plank',reps:20},{id:'squat',reps:16}], rounds:1,
    story:[{who:'绫濑凛',text:'「祭典的灯笼全灭了。气息紊乱的人，撑不过核心考验。」'},
           {who:'白鸟纱月',text:'「别紧张，平板支撑时看着我的示范，稳稳呼吸就好。」'}] },
  { id:4, act:'ACT 04', name:'月光天台', sub:'与惰性魔王正面对峙', icon:'🌙', c1:'#b892ff', c2:'#4de2ff',
    rest:7, list:[{id:'high_knees',reps:24},{id:'pushup',reps:12},{id:'squat',reps:18},{id:'crunch',reps:18},{id:'plank',reps:22}], rounds:1,
    story:[{who:'惰性魔王',text:'「呼……人类，躺平吧，沙发才是最终的归宿……」'},
           {who:'绫濑凛',text:'「正合我意。全套训练，一气呵成。」'}] },
  { id:5, act:'FINAL', name:'次元演唱会 · 最终战', sub:'把全场的活力唱回来', icon:'🎤', c1:'#ffd166', c2:'#ff5fa2',
    rest:8, list:[{id:'jumping_jack',reps:22},{id:'squat',reps:18},{id:'high_knees',reps:26},
                  {id:'pushup',reps:12},{id:'crunch',reps:18},{id:'plank',reps:24}], rounds:1, boss:true,
    story:[{who:'惰性魔王',text:'「不可能……你们竟然靠流汗撑到了这里……！」'},
           {who:'星野晴音',text:'「最后一支舞！把全场的灯光、心跳和汗水，全部点燃吧——！！」'}] },

  /* ---- 挑战副本：多类型玩法 ---- */
  { id:6, act:'DUNGEON · 限时', type:'timed', cat:'timed', name:'60秒极限冲刺', sub:'倒计时内狂刷得分，冲击 3500 分',
    icon:'⏱', c1:'#ff9f43', c2:'#ff5fa2', req:1, rest:0, loopQueue:true,
    list:[{id:'high_knees',reps:24},{id:'jumping_jack',reps:20}], rounds:1,
    rule:{duration:60, targetScore:3500}, goalText:'60 秒内拿到 3500 分',
    story:[{who:'神城悠斗',text:'「只有一分钟！别数拍子，把心率直接拉到红线！」'},
           {who:'系统',text:'限时规则：60 秒倒计时结束即结算；得分达到 3500 分判定通关，动作队列自动循环。'}] },
  { id:7, act:'DUNGEON · 生存', type:'survival', cat:'survival', name:'惰性潮涌 · 耐力生存', sub:'Miss 重扣体力，撑到最后一拍',
    icon:'🛡', c1:'#6c7bff', c2:'#4de2ff', req:1, rest:4,
    list:[{id:'jumping_jack',reps:18},{id:'squat',reps:16},{id:'plank',reps:20},{id:'high_knees',reps:20}], rounds:2,
    rule:{missDrain:4.5, hitRegen:0.5}, goalText:'体力耗尽前完成全部 2 轮',
    story:[{who:'宵宫弥撒',text:'「惰性潮涌会吞噬每一次失拍。守住呼吸，撑过全部两轮。」'},
           {who:'系统',text:'生存规则：MISS 大幅扣除体力，命中可少量回复；体力归零即挑战失败。'}] },
  { id:8, act:'DUNGEON · BOSS', type:'boss', cat:'boss', name:'Boss 讨伐 · 沙发黛蕾拉', sub:'用节拍打出伤害，击破惰性魔王',
    icon:'👹', c1:'#c84bff', c2:'#ff4d7a', req:2, rest:0, loopQueue:true,
    list:[{id:'high_knees',reps:20},{id:'squat',reps:16},{id:'jumping_jack',reps:20},{id:'pushup',reps:12}], rounds:1,
    rule:{bossName:'沙发黛蕾拉 · 惰形态', bossHp:12000, duration:100}, goalText:'100 秒内打空 Boss 12000 HP',
    story:[{who:'惰性魔王',text:'「就凭这几滴汗，也想击穿我的沙发结界？」'},
           {who:'黑濑莉莉丝',text:'「每一拍都是一记重击……让我看看你能撑几下。」'}] },
  { id:9, act:'DUNGEON · 连击', type:'combo', cat:'skill', name:'不容一失 · 连击试炼', sub:'最多失误 2 次，连击冲上 25',
    icon:'🔥', c1:'#ff5b4d', c2:'#ffd166', req:2, rest:3,
    list:[{id:'jumping_jack',reps:24},{id:'high_knees',reps:24},{id:'crunch',reps:20},{id:'squat',reps:20}], rounds:1,
    rule:{maxMiss:2, targetCombo:25}, goalText:'失误 ≤2 次，达成 25 连击',
    story:[{who:'绫濑凛',text:'「一息之差，便是胜负。心不要散。」'},
           {who:'系统',text:'连击规则：累计 MISS 超过 2 次或体力归零即失败；达成 25 连击可立即通关。'}] },
  { id:10, act:'DUNGEON · 燃脂', type:'burn', cat:'timed', name:'燃脂熔炉 · 热量挑战', sub:'把估算消耗推过 45 kcal',
    icon:'🍱', c1:'#3fd6a8', c2:'#8cff6b', req:3, rest:0, loopQueue:true,
    list:[{id:'high_knees',reps:24},{id:'jumping_jack',reps:20},{id:'squat',reps:18},{id:'crunch',reps:18}], rounds:1,
    rule:{targetKcal:45, duration:150}, goalText:'150 秒内消耗 ≥45 kcal',
    story:[{who:'鸣海米亚',text:'「热量仪表加载完毕～把燃脂进度条一口气拉满吧！」'},
           {who:'系统',text:'燃脂规则：以 MET 公式实时估算消耗，达到 45 kcal 即通关；动作队列自动循环，150 秒封顶。'}] },
  { id:11, act:'DUNGEON · 加速', type:'rush', cat:'skill', name:'节奏狂潮 · 逐级加速', sub:'BPM 从 88 一路飙到 137',
    icon:'⚡', c1:'#4de2ff', c2:'#b892ff', req:3, rest:0,
    list:[{id:'jumping_jack',reps:12},{id:'squat',reps:12},{id:'high_knees',reps:12},{id:'crunch',reps:12},
          {id:'jumping_jack',reps:12},{id:'squat',reps:12},{id:'high_knees',reps:12},{id:'crunch',reps:12}], rounds:1,
    rule:{startTempo:88, tempoStep:7}, goalText:'跟住 8 段加速，准确率 ≥60%',
    story:[{who:'冰室律',text:'「每一段都会再快一点。别抢拍，让身体咬住鼓点。」'},
           {who:'系统',text:'加速规则：每进入下一段动作 BPM +7，完成全部 8 段且准确率 ≥60% 即通关。'}] },
  { id:12, act:'DUNGEON · 专精', type:'focus', cat:'skill', name:'核心试炼 · 动作专精', sub:'平板与卷腹，打出 24 次 PERFECT',
    icon:'🎯', c1:'#b892ff', c2:'#c8d2ff', req:4, rest:3,
    list:[{id:'plank',reps:24},{id:'crunch',reps:22},{id:'plank',reps:24}], rounds:1,
    rule:{targetPerfect:24}, goalText:'完成全组且 PERFECT ≥24 次',
    story:[{who:'白鸟纱月',text:'「慢一点也没关系，把每一次都做到最标准就好。」'},
           {who:'系统',text:'专精规则：完成全部动作且 PERFECT 达到 24 次才通关，重在质量而非速度。'}] },
  { id:13, act:'DUNGEON · 无尽', type:'endless', cat:'endless', name:'燃动马拉松 · 无尽挑战', sub:'循环不止，冲击 3000 分纪录',
    icon:'♾', c1:'#ffd166', c2:'#ff5fa2', req:5, rest:0, loopQueue:true,
    list:[{id:'jumping_jack',reps:20},{id:'high_knees',reps:24},{id:'squat',reps:16},
          {id:'pushup',reps:12},{id:'crunch',reps:18}], rounds:1,
    rule:{targetScore:3000}, goalText:'体力耗尽前冲上 3000 分',
    story:[{who:'星野晴音',text:'「没有终点线！累到撑不住再停，随时都能按下结算～」'},
           {who:'系统',text:'无尽规则：动作无限循环、不设休息，体力耗尽自动结算，也可随时手动结束并计分。'}] }
];
STAGES.forEach(s=>{ s.type=s.type||'story'; s.cat=s.cat||'story'; });
const STAGE_TYPES = {
  story:   {icon:'📖', label:'主线剧情', color:'#4de2ff'},
  timed:   {icon:'⏱', label:'限时冲刺', color:'#ffd166'},
  burn:    {icon:'🍱', label:'燃脂特训', color:'#7ef5d0'},
  survival:{icon:'🛡', label:'耐力生存', color:'#6c9bff'},
  boss:    {icon:'👹', label:'Boss 讨伐', color:'#ff5fa2'},
  combo:   {icon:'🔥', label:'连击试炼', color:'#ff8a5b'},
  rush:    {icon:'⚡', label:'节奏狂潮', color:'#4de2ff'},
  focus:   {icon:'🎯', label:'动作专精', color:'#b892ff'},
  endless: {icon:'♾', label:'无尽挑战', color:'#ffd166'}
};

const ACHIEVEMENTS = [
  {id:'first_sweat', icon:'💧', name:'第一滴汗', desc:'完成任意一场训练'},
  {id:'combo_20', icon:'🔥', name:'连击燃魂', desc:'单场最大连击达到 20'},
  {id:'perfect_30', icon:'✨', name:'完美节拍', desc:'单场 PERFECT 达到 30 次'},
  {id:'ult_user', icon:'⚡', name:'必杀觉醒', desc:'释放一次角色必杀技'},
  {id:'kcal_100', icon:'🍱', name:'汗水积分', desc:'累计消耗 100 kcal'},
  {id:'stage_3', icon:'🎆', name:'祭典点亮', desc:'通关第 3 关'},
  {id:'all_stage', icon:'👑', name:'次元活力之星', desc:'通关全部 5 个主线关卡'},
  {id:'boss_slayer', icon:'👹', name:'惰性讨伐者', desc:'击破 Boss 讨伐副本'},
  {id:'dungeon_3', icon:'⚔️', name:'副本达人', desc:'通关任意 3 个挑战副本'},
  {id:'endless_3000', icon:'♾', name:'燃动无尽', desc:'无尽挑战单场达到 3000 分'}
];

const MODES = {
  motion:{ icon:'📷', name:'摄像头体感', desc:'用身体真实运动驱动判定，画面仅本地实时计算、不上传不保存' },
  rhythm:{ icon:'⌨️', name:'节奏按键', desc:'跟随节拍圈按空格或点击打击，无需摄像头也能畅玩' },
  manual:{ icon:'👊', name:'自由计数', desc:'每完成一次动作点一下计数，适合自由节奏与拉伸练习' }
};

/* ---------------- 存档 ---------------- */
function defaultSave(){
  return { charId:'harune', level:1, exp:0, coins:100, points:120, rechargeLog:[], gachaLog:[], ownedChars:BASE_CHAR_IDS.slice(), totalKcal:0, sessions:0,
    stats:{cardio:1,power:1,flex:1}, unlockedStage:1, best:{},
    achievements:[], affinities:{harune:0,rin:0,satsuki:0,yuto:0,ritsu:0,shuya:0,mia:0,shenyan:0,louis:0,lilith:0,misa:0,yura:0,elicia:0,freya:0,cecil:0,aris:0,seraphina:0,kuroha:0,kaede:0,yukina:0}, chibiEarly:[], weight:60, sfx:true, voice:true, voiceActing:true, voiceRate:1, voiceName:'auto', mode:'rhythm',
    plan:{ height:165, age:20, sex:'female', weeks:8, intensity:'standard',
      checkins:{}, water:{}, weightLog:[], mealDone:{}, mealSeed:0 } };
}
const DEFAULT_PLAN = { height:165, age:20, sex:'female', weeks:8, intensity:'standard',
  checkins:{}, water:{}, weightLog:[], mealDone:{}, mealSeed:0 };
let S;
try { S = Object.assign(defaultSave(), JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); }
catch(e){ S = defaultSave(); }
S.stats = Object.assign({cardio:1,power:1,flex:1}, S.stats || {});
S.affinities = Object.assign({harune:0,rin:0,satsuki:0,yuto:0,ritsu:0,shuya:0,mia:0,shenyan:0,louis:0,lilith:0,misa:0,yura:0,elicia:0,freya:0,cecil:0,aris:0,seraphina:0,kuroha:0,kaede:0,yukina:0}, S.affinities || {});
S.chibiEarly = Array.isArray(S.chibiEarly) ? S.chibiEarly : [];
S.rechargeLog = Array.isArray(S.rechargeLog) ? S.rechargeLog : [];
S.gachaLog = Array.isArray(S.gachaLog) ? S.gachaLog : [];
S.ownedChars = Array.isArray(S.ownedChars) ? S.ownedChars.filter(id=>!!CHARS[id]) : BASE_CHAR_IDS.slice();
BASE_CHAR_IDS.forEach(id=>{ if(!S.ownedChars.includes(id)) S.ownedChars.push(id); });
S.points = Math.max(0, Number(S.points) || 0);
S.plan = Object.assign({}, DEFAULT_PLAN, S.plan || {});
S.plan.checkins = S.plan.checkins || {}; S.plan.water = S.plan.water || {};
S.plan.weightLog = S.plan.weightLog || []; S.plan.mealDone = S.plan.mealDone || {};
S.best = S.best || {};
S.achievements = S.achievements || [];
if(typeof S.voice !== 'boolean') S.voice = true;
if(typeof S.voiceActing !== 'boolean') S.voiceActing = true;
S.voiceRate = clamp(Number(S.voiceRate) || 1, 0.7, 1.3);
S.voiceName = S.voiceName || 'auto';
S.charVoiceCfg = S.charVoiceCfg && typeof S.charVoiceCfg === 'object' ? S.charVoiceCfg : {};
function save(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){} }
const expNeed = lv => 120 + (lv-1)*80;

/* ---------------- 音效 ---------------- */
let AC = null;
function audio(){ if(!S.sfx) return null; if(!AC){ try{ AC = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; } } if(AC.state==='suspended') AC.resume(); return AC; }
function tone(freq, dur=0.12, type='sine', vol=0.12, slide=0){
  const ac = audio(); if(!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq,t);
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(40,freq+slide), t+dur);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t+dur+0.02);
}
const SFX = {
  tick:()=>tone(660,0.05,'triangle',0.04),
  PERFECT:()=>{ tone(880,0.12,'triangle',0.12); setTimeout(()=>tone(1320,0.16,'sine',0.10),45); },
  GREAT:()=>tone(720,0.13,'triangle',0.10),
  GOOD:()=>tone(520,0.12,'sine',0.08),
  MISS:()=>tone(190,0.16,'sawtooth',0.06,-60),
  ult:()=>{ [440,660,880,1320].forEach((f,i)=>setTimeout(()=>tone(f,0.24,'sawtooth',0.09),i*65)); },
  win:()=>{ [523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,0.28,'triangle',0.11),i*100)); },
  click:()=>tone(540,0.06,'sine',0.06)
};

/* ---------------- 角色台词语音（升级版 · Web Speech API） ---------------- */
const VOICE = (() => {
  let voices = [], warned = false, token = 0, castRun = 0, hideTimer = null, lastAt = 0, lastKey = '', playTimers = [];
  const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window) ? window.speechSynthesis : null;
  const supported = () => !!(synth() && typeof window.SpeechSynthesisUtterance === 'function');
  /* ---- 内置配音音源：优先播放 assets/voice 下的角色配音文件，缺失或失败时回退浏览器合成 ---- */
  const clips = () => (typeof window !== 'undefined' && window.VOICE_CLIPS) || {};
  let clipEl = null;
  function stopClip(){ if(clipEl){ try{ clipEl.pause(); }catch(e){} clipEl = null; } }
  function performClip(url, charId, clean, prm, opts, c){
    stopClip();
    let a;
    try { a = new Audio(url); } catch(e){ return false; }
    a.volume = clamp(prm.volume, 0.1, 1);
    a.preload = 'auto';
    clipEl = a;
    let guard = null, started = false;
    const clearGuard = ()=>{ if(guard){ clearTimeout(guard); guard = null; } };
    const finish = ()=>{ if(clipEl !== a) return; clearGuard(); clipEl = null; hide(); if(opts.onDone) opts.onDone(); };
    const fallback = ()=>{
      if(clipEl !== a) return;
      clearGuard();
      clipEl = null;
      try{ a.pause(); }catch(e){}
      if(supported()) perform(charId, clean, prm, opts, c); else fallbackCue(charId, opts);
    };
    a.addEventListener('playing', ()=>{ if(clipEl === a) started = true; });
    a.addEventListener('ended', finish);
    a.addEventListener('error', fallback);
    if(opts.bubble !== false) bubble(c, clean, Object.assign({}, prm, { stage:'配音' }), 1, 1);
    /* 加载兜底：2.6 秒内既没出声也没报错，就当作读取失败回退合成，避免整句哑火 */
    guard = setTimeout(()=>{ if(clipEl === a && !started) fallback(); }, 2600);
    const p = a.play();
    if(p && p.catch) p.catch(fallback);
    return true;
  }
  function refresh(){
    const s = synth(); if(!s || !s.getVoices) return;
    try { voices = s.getVoices() || []; } catch(e){ voices = []; }
  }
  if(synth() && synth().addEventListener) synth().addEventListener('voiceschanged', ()=>{
    refresh();
    const sc = $('screen-chars'), ov = $('overlay-voices');
    if(sc && sc.classList.contains('active')) renderChars();
    if(ov && ov.classList.contains('show')) renderVoiceGallery();
  });
  refresh();
  function chineseVoices(){
    const zh = voices.filter(v => /^zh/i.test(v.lang || ''));
    return zh.length ? zh : voices;
  }
  function voiceGender(v){
    const n = ((v.name||'')+' '+(v.voiceURI||'')).toLowerCase();
    if(/yunxi|yunjian|kangkang|yunyang|xiaochen|dali|male|男|daniel|alex|ryan|george|sinji/i.test(n)) return 'male';
    if(/xiaoxiao|xiaoyi|huihui|yaoyao|lili|tingting|meijia|sinmei|female|女|jenny|aria/i.test(n)) return 'female';
    return 'any';
  }
  function timbreBias(v){
    const n = ((v && (v.name || v.voiceURI)) || '');
    for(const b of VOICE_TIMBRE_BIAS) if(b.re.test(n)) return b;
    return { pitch:1, rate:1, color:'标准音色' };
  }
  function smartPick(profile, list, used){
    const same = list.filter(v => voiceGender(v) === profile.gender);
    const pool = same.length ? same : list;
    let best = null, bestScore = -Infinity;
    pool.forEach((v,i)=>{
      const n = ((v.name||'')+' '+(v.voiceURI||'')).toLowerCase();
      let score = -i*0.01;
      (profile.hint||[]).forEach((h,idx)=>{ if(n.includes(h)) score += 36 - idx*4; });
      if(profile.slot && n.includes(profile.slot)) score += 14;
      score -= (used[v.name||v.voiceURI]||0) * 20; /* 负载惩罚：让同性别角色尽量分散到不同系统音色 */
      if(score > bestScore){ bestScore = score; best = v; }
    });
    return best || list[0] || null;
  }
  function assignment(){
    const list = chineseVoices(), map = {}, used = {};
    Object.keys(VOICE_PROFILES).forEach(id=>{
      const p = VOICE_PROFILES[id], cfg = (S.charVoiceCfg||{})[id] || {};
      let v = null;
      if(cfg.voice && cfg.voice!=='auto') v = list.find(x=>x.name===cfg.voice || x.voiceURI===cfg.voice);
      if(!v && S.voiceName && S.voiceName!=='auto') v = list.find(x=>x.name===S.voiceName || x.voiceURI===S.voiceName);
      if(!v) v = smartPick(p, list, used);
      map[id] = v || null;
      if(v) used[v.name||v.voiceURI] = (used[v.name||v.voiceURI]||0) + 1;
    });
    return map;
  }
  function pick(charIdOrProfile){
    const id = typeof charIdOrProfile === 'string' ? charIdOrProfile
      : (charIdOrProfile && charIdOrProfile.id) || Object.keys(VOICE_PROFILES).find(k=>VOICE_PROFILES[k]===charIdOrProfile) || 'harune';
    return assignment()[id] || null;
  }
  /* 台词语气曲线：感叹爆发／省略拖尾／疑问上扬，让合成语音告别平直朗读 */
  function lineTone(text, moodKey){
    const t = String(text||'');
    const res = { pitch:1, rate:1, tailPitch:1, tailRate:1, burst:false };
    if(/[！!]/.test(t)){ res.pitch *= 1.04; res.rate *= 1.04; res.tailPitch = 1.12; res.tailRate = 1.08; res.burst = true; }
    else if(/……|\.\.\./.test(t)){ res.pitch *= 0.97; res.rate *= 0.86; res.tailPitch = 0.93; res.tailRate = 0.84; }
    else if(/[？?]/.test(t)){ res.tailPitch = 1.10; res.tailRate = 0.98; }
    else { res.tailPitch = 0.98; res.tailRate = 0.97; }
    if(moodKey === 'ult'){ res.pitch *= 1.04; res.tailPitch = Math.max(res.tailPitch, 1.16); }
    return res;
  }
  function splitLine(text){
    const clean = String(text||'').trim();
    if(clean.length < 14) return [clean];
    const parts = clean.split(/(?<=[，,、；;！!？?…])(?!…)/).filter(Boolean);
    const segs = [];
    parts.forEach(p=>{
      if(!p) return;
      const last = segs[segs.length-1];
      if(last && (last.length < 4 || p.length < 3)) segs[segs.length-1] = last + p;
      else segs.push(p);
    });
    while(segs.length > 3) segs.splice(segs.length-3, 2, segs[segs.length-3] + segs[segs.length-2]);
    return segs.length > 1 ? segs : [clean];
  }
  /* 词法子情绪 & 系别演出脚本 */
  function subMood(text, moodKey){
    let out = { label:'', pitch:1, rate:1, volume:1 };
    const t = String(text||'');
    for(const m of VOICE_SUBMOODS){ if(m.re.test(t)){ out = { label:m.label, pitch:m.pitch, rate:m.rate, volume:m.volume }; break; } }
    if(moodKey === 'ult' && out.label !== '爆发') out = { label:'爆发', pitch:1.05, rate:1.06, volume:1.03 };
    return out;
  }
  function actCurve(archKey, segIdx, segCount, tone){
    const sc = VOICE_ACT_SCRIPTS[archKey] || VOICE_ACT_SCRIPTS.genki;
    const arch = VOICE_ARCHETYPES[archKey] || VOICE_ARCHETYPES.genki;
    const isLast = segIdx === segCount - 1;
    const ratio = segCount > 1 ? segIdx / (segCount - 1) : 1;
    return {
      pitchMul: isLast ? sc.tailPitch * (0.5 + 0.5*(tone.tailPitch || 1)) : sc.intro + (sc.mid - sc.intro) * ratio,
      rateMul: isLast ? sc.tailRate * (0.5 + 0.5*(tone.tailRate || 1)) : 0.98,
      gap: Math.round(arch.pause * sc.gapMul), stage:sc.stage
    };
  }
  function params(charId, moodKey, lineText){
    const profile = VOICE_PROFILES[charId] || VOICE_PROFILES.harune;
    const mood = VOICE_MOODS[moodKey] || VOICE_MOODS.quote;
    const arch = VOICE_ARCHETYPES[profile.arch] || VOICE_ARCHETYPES.genki;
    const script = VOICE_ACT_SCRIPTS[profile.arch] || VOICE_ACT_SCRIPTS.genki;
    const cfg = (S.charVoiceCfg||{})[charId] || {};
    const tone = lineTone(lineText, moodKey);
    const sub = lineText ? subMood(lineText, moodKey) : { label:'', pitch:1, rate:1, volume:1 };
    const v = pick(charId), bias = timbreBias(v);
    return {
      profile, mood, arch, script, tone, sub, bias,
      voice: v,
      pitch: clamp(profile.pitch * mood.pitch * (lineText ? tone.pitch : 1) * sub.pitch * bias.pitch * clamp(Number(cfg.pitchDelta)||1, 0.8, 1.2), 0.5, 2),
      rate: clamp(profile.rate * mood.rate * (lineText ? tone.rate : 1) * sub.rate * bias.rate * S.voiceRate * clamp(Number(cfg.rateDelta)||1, 0.8, 1.2), 0.6, 1.8),
      volume: clamp(profile.volume * mood.volume * sub.volume, 0.1, 1)
    };
  }
  function bubble(c, text, prm, segIdx, segCount){
    const el = $('voice-bubble'); if(!el) return;
    $('voice-bubble-avatar').innerHTML = avatarHTML(c,'width:44px;height:44px;object-fit:cover;border-radius:10px');
    $('voice-bubble-name').textContent = c.name;
    const stage = prm.stage || (prm.script && prm.script.stage) || '演出';
    const sub = prm.sub && prm.sub.label ? ' · '+prm.sub.label : '';
    const prog = segCount && segCount > 1 ? ' · '+(segIdx||1)+'/'+segCount : '';
    $('voice-bubble-tag').textContent = '🎙 '+prm.profile.label+' · '+prm.mood.label+sub+' · '+stage+prog+(S.voiceActing?'':' · 标准');
    $('voice-bubble-text').textContent = text;
    const wave = el.querySelector('.vb-wave');
    if(wave && wave.style && wave.style.setProperty) wave.style.setProperty('--vb-speed', (0.9 / Math.max(prm.rate||1, 0.5)).toFixed(2)+'s');
    el.classList.add('show');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 12000);
  }
  function hide(){ const el=$('voice-bubble'); if(el) el.classList.remove('show'); clearTimeout(hideTimer); hideTimer=null; }
  function stop(){ const s=synth(); if(s){ try{ s.cancel(); }catch(e){} } token++; castRun++; playTimers.forEach(t=>clearTimeout(t)); playTimers=[]; stopClip(); hide(); }
  function setVoiceActing(on){ S.voiceActing = !!on; save(); }
  function fallbackCue(charId, opts){
    stopClip();
    if(opts.priority && !warned){ warned=true; toast('🎙 当前浏览器不支持语音合成，已用角色专属旋律名片代替'); }
    const p = VOICE_PROFILES[charId] || VOICE_PROFILES.harune;
    const base = clamp(Math.round(196 + (p.pitch - 0.5) * 330), 180, 640);
    const wave = charId==='boss' ? 'sawtooth' : p.gender==='male' ? 'triangle' : 'sine';
    (p.gender==='male' ? [1, 1.25, 1.5] : [1, 1.25, 1.5, 2]).forEach((m,i)=>{
      setTimeout(()=>tone(Math.round(base*m), 0.14, wave, 0.07), i*95);
    });
  }
  /* 剧场演出 4.0：按标点拆成语气段，套用系别专属起势／推进／尾音曲线、词法子情绪与音色补偿 */
  function perform(charId, clean, prm, opts, c){
    stopClip();
    const s = synth(), arch = prm.arch, tone = prm.tone;
    const doAct = S.voiceActing && opts.plain !== true;
    const segs = doAct ? splitLine(clean) : [clean];
    const multi = segs.length > 1, my = ++token, shown = [];
    playTimers.forEach(t=>clearTimeout(t)); playTimers = [];
    function speakSeg(i){
      if(my !== token) return;
      if(i >= segs.length){ hide(); if(opts.onDone) opts.onDone(); return; }
      const txt = segs[i], isLast = i === segs.length - 1;
      const curve = actCurve(prm.profile.arch, i, segs.length, tone);
      const p = clamp(prm.pitch * curve.pitchMul, 0.5, 2);
      const r = clamp(prm.rate * curve.rateMul, 0.6, 1.8);
      const v = clamp(prm.volume * (isLast ? 1 : 0.97), 0.1, 1);
      if(opts.bubble !== false){
        shown.push(txt);
        bubble(c, shown.join(''), Object.assign({}, prm, { pitch:p, rate:r, stage:(multi && !isLast ? '起势' : curve.stage) }), i+1, segs.length);
      }
      const u = new window.SpeechSynthesisUtterance(txt);
      if(prm.voice){ u.voice = prm.voice; u.lang = prm.voice.lang || 'zh-CN'; } else u.lang = 'zh-CN';
      u.pitch = p; u.rate = r; u.volume = v;
      let done = false, guard = null, segTimer = null;
      const next = ()=>{
        if(done || my !== token) return;
        done = true; clearTimeout(guard); clearTimeout(segTimer);
        if(i + 1 >= segs.length){ hide(); if(opts.onDone) opts.onDone(); return; }
        const gap = curve.gap + (opts.mood === 'ult' && i + 1 === segs.length - 1 ? 120 : 0);
        segTimer = setTimeout(()=>speakSeg(i+1), gap);
        playTimers.push(segTimer);
      };
      u.onend = next; u.onerror = next;
      guard = setTimeout(next, Math.max(1000, txt.length * 300 / Math.max(r, 0.5) + 1000));
      playTimers.push(guard);
      try{ s.speak(u); }
      catch(e){ next(); if(opts.priority && !warned){ warned = true; toast('🎙 语音播放失败，请检查浏览器语音设置'); } }
    }
    try{ s.cancel(); }catch(e){}
    const headGap = doAct ? Math.min(arch.pause, 120) : 0;
    if(headGap){ const t = setTimeout(()=>speakSeg(0), headGap); playTimers.push(t); }
    else speakSeg(0);
    return true;
  }
  /* 声优 Cast 连播：按当前筛选顺序依次试听每位角色的初遇台词，stop() 可随时打断 */
  function playCast(ids, opts){
    opts = opts || {};
    const list = (ids||[]).filter(id=>!!VOICE_PROFILES[id]);
    if(!list.length || !S.voice || !supported()) return false;
    stop();
    const run = ++castRun, gap = opts.gap || 420;
    let i = 0;
    function step(){
      if(run !== castRun || i >= list.length){
        if(run === castRun && opts.onFinish) opts.onFinish();
        return;
      }
      const id = list[i++];
      const c = CHARS[id] || { id, name:id==='boss'?'惰性魔王':'伙伴', chibi:'assets/chibi/harune_s.png' };
      const line = c.quote || '「一起动起来吧！」';
      const ok = speak(id, line, { priority:true, mood:'quote', plain:opts.plain===true, onDone:()=>{
        if(run !== castRun) return;
        if(i < list.length){ const t=setTimeout(step, gap); playTimers.push(t); }
        else if(opts.onFinish) opts.onFinish();
      }});
      if(!ok){ const t=setTimeout(step, 80); playTimers.push(t); }
    }
    step();
    return true;
  }
  function speak(charId, text, opts){
    opts = opts || {};
    if(!S.voice) return false;
    const c = CHARS[charId] || { id:charId, name:charId==='boss'?'惰性魔王':'伙伴', chibi:'assets/chibi/harune_s.png' };
    const clean = String(text||'').replace(/^[「『"']+|[」』"']+$/g,'').trim().slice(0,120);
    if(!clean) return false;
    const now = performance.now();
    if(opts.throttle && now - lastAt < opts.throttle*1000 && lastKey === charId) return false;
    const prm = params(charId, opts.mood, clean);
    lastAt = now; lastKey = charId;
    const clipUrl = clips()[charId + '|' + clean];
    if(clipUrl){
      const s = synth(); if(s){ try{ s.cancel(); }catch(e){} }
      if(performClip(clipUrl, charId, clean, prm, opts, c)) return true;
    }
    if(!supported()){ fallbackCue(charId, opts); return false; }
    return perform(charId, clean, prm, opts, c);
  }
  function setCharVoice(id, key, val){
    if(!VOICE_PROFILES[id]) return;
    S.charVoiceCfg[id] = S.charVoiceCfg[id] || {};
    if(val===null || val===undefined || val==='' || val==='auto') delete S.charVoiceCfg[id][key];
    else S.charVoiceCfg[id][key] = val;
    save();
  }
  function resetCharVoice(id){ delete S.charVoiceCfg[id]; save(); }
  function lineList(c){
    return [{ label:'初遇台词', text:c.quote, mood:'quote' }]
      .concat(c.lines.map((t,i)=>({ label:'训练应援 '+(i+1)+'/'+c.lines.length, text:t, mood:'cheer' })))
      .concat([{ label:'胜利台词', text:c.win, mood:'win' }]);
  }
  /* 训练指令声线：训练中喊话只调用该角色已录制的配音台词（与初遇／应援／必杀／胜利同一副声线），
     避免动态指令句退回到系统合成音、与角色语音听起来像两个人 */
  let cueIdx = {}, cuePrev = {}, cueLast = {};
  function cleanLine(t){ return String(t||'').replace(/^[「『"']+|[」』"']+$/g,'').trim(); }
  function trainCue(charId, kind, opts){
    opts = opts || {};
    const c = CHARS[charId], bank = clips();
    if(!c || !S.voice || !bank) return '';
    const owned = t => !!(t && bank[charId + '|' + cleanLine(t)]);
    const lines = (c.lines || []).filter(owned);
    const pool = lines.length ? lines : [c.quote, c.win].filter(owned);
    if(!pool.length) return '';
    const prefer = kind === 'hold'
      ? /稳|呼吸|坚持|沉|核心|别急|收势|吐气|静|慢/
      : /节奏|节拍|跟|一起|别停|别收|冲|顶住|拍|动起来|继续|气势/;
    const n = pool.length, sk = charId + ':' + kind, base = cueIdx[sk] || 0;
    const prev = cuePrev[charId], last = cueLast[sk];
    let pick = -1;
    /* 依次放宽：贴合动作类型且不是上一句 → 任意不是上一句 → 仅避开同类上一次 → 轮转兜底 */
    const rules = [
      t => t !== prev && t !== last && prefer.test(t),
      t => t !== prev && t !== last,
      t => t !== prev,
      () => true
    ];
    for(const rule of rules){
      for(let step = 0; step < n && pick < 0; step++){
        const i = (base + step) % n;
        if(rule(pool[i])) pick = i;
      }
      if(pick >= 0) break;
    }
    cueIdx[sk] = (pick + 1) % n;
    cueLast[sk] = pool[pick];
    cuePrev[charId] = pool[pick];
    const text = pool[pick];
    speak(charId, text, { throttle: opts.throttle || 1.2, mood:'cheer', bubble: opts.bubble });
    return text;
  }
  function shortName(v){
    return String((v && (v.name || v.voiceURI)) || '默认音色')
      .replace(/^Microsoft\s+/i,'').replace(/\s*\([^)]*(?:Natural|Online|Desktop|Chinese|Mainland|Simplified)[^)]*\)/gi,'')
      .replace(/\s*-\s*Chinese.*$/i,'').replace(/\s+(?:Online|Desktop|Natural|Mobile)\b.*$/i,'').trim() || '默认音色';
  }
  return { supported, refresh, list:chineseVoices, assignment, pick, params, voiceGender, timbreBias, speak, stop, hide, lineList, trainCue,
    lineTone, subMood, actCurve, splitLine, perform, playCast, setCharVoice, setVoiceActing, resetCharVoice, shortName, get voices(){ return voices; } };
})();

/* ---------------- 通用 UI ---------------- */
function toast(msg){
  const box = $('toast');
  const el = document.createElement('div'); el.className='toast'; el.textContent=msg;
  box.appendChild(el); setTimeout(()=>{ el.style.opacity='0'; el.style.transition='opacity .3s'; setTimeout(()=>el.remove(),320); },2600);
}
function go(name){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  $('screen-'+name).classList.add('active');
  window.scrollTo({top:0,behavior:'instant'});
  updateHUD();
}
function updateHUD(){
  $('hud-level').textContent = S.level;
  $('hud-exp').style.width = clamp(S.exp/expNeed(S.level)*100,0,100)+'%';
  $('hud-coins').textContent = S.coins;
  $('hud-points').textContent = S.points;
  $('hud-kcal').textContent = Math.round(S.totalKcal);
  if(!charOwned(S.charId)){ S.charId = BASE_CHAR_IDS[0]; save(); }
  $('sfx-toggle').textContent = S.sfx ? '🔊' : '🔇';
  $('voice-toggle').textContent = S.voice ? '🎙' : '🙊';
  $('voice-toggle').title = S.voice ? '角色台词语音：开（点击关闭）' : '角色台词语音：关（点击开启）';
  const c = CHARS[S.charId] || CHARS.harune;
  setCharImg($('title-char-img'), c, 'full');
  $('title-speech').textContent = c.quote;
  $('title-voice-label').textContent = VOICE_PROFILES[c.id].label;
  $('map-char-name').textContent = c.name;
}
function unlockAch(id){
  if(S.achievements.includes(id)) return;
  const a = ACHIEVEMENTS.find(x=>x.id===id); if(!a) return;
  S.achievements.push(id); S.points += 50; save(); updateHUD();
  toast('🏅 成就解锁：'+a.name+' · ⭐ 积分 +50');
}

/* ---------------- 标题 / 角色页 ---------------- */
let selChar = S.charId, charFilter = 'all', artMode = 'full', voiceLineIdx = 0, galleryArch = 'all', castPlaying = false;
function renderChars(){
  if(!charOwned(selChar)) selChar = charOwned(S.charId) ? S.charId : BASE_CHAR_IDS[0];
  const filters=[['all','全部 '+S.ownedChars.length+'/'+Object.keys(CHARS).length],['female','♀ 女生'],['male','♂ 男生'],['royal','👑 王室'],['dark','🌑 暗黑系'],['gacha','🎡 转盘限定']];
  const fb=$('char-filters');
  fb.innerHTML=filters.map(([k,label])=>`<button class="char-filter-btn ${charFilter===k?'sel':''}" data-filter="${k}">${label}</button>`).join('');
  fb.querySelectorAll('button').forEach(b=>b.onclick=()=>{ charFilter=b.dataset.filter; SFX.click(); renderChars(); });
  const list = $('char-list'); list.innerHTML='';
  Object.values(CHARS).filter(c=>charOwned(c.id) && (charFilter==='all' ? true : charFilter==='gacha' ? !!c.gacha : charFilter==='dark' ? !!c.dark : charFilter==='royal' ? !!c.royal : charFilter==='male' ? !!c.male : !c.male)).forEach(c=>{
    const b = document.createElement('button');
    b.className = 'char-mini' + (selChar===c.id?' sel':'');
    b.style.setProperty('--cc',c.color);
    const aff = chibiAff(c.id), unlocked = chibiUnlocked(c.id);
    b.innerHTML = `${avatarHTML(c)}<div><b>${c.name}${c.ssr?' <span style="font-size:10px;color:#ffd166">✨SSR</span>':''}${c.gacha?' <span style="font-size:10px;color:var(--cyan)">🎡</span>':''}${c.royal?' <span style="font-size:10px;color:#ffd166">👑</span>':''}${c.dark?' <span style="font-size:10px;color:#d79bff">🌑</span>':''}</b><small>${c.title}</small><small style="display:block;margin-top:4px;color:${c.color}">好感度 ${aff}${unlocked?' · 🧸 Q版已解锁':' / '+CHIBI_AFF_REQUIRE+' · 👀可预览'}</small></div>`;
    b.onclick = ()=>{ selChar=c.id; voiceLineIdx=0; SFX.click(); renderChars(); };
    list.appendChild(b);
  });
  const c = CHARS[selChar];
  const arch = VOICE_ARCHETYPES[VOICE_PROFILES[c.id].arch] || VOICE_ARCHETYPES.genki;
  const d = $('char-detail');
  d.style.setProperty('--cglow',c.glow);
  const statVal = k => 50 + S.stats[k]*12 + (c.bonus===k?18:0);
  const aff = chibiAff(c.id), unlocked = chibiUnlocked(c.id);
  const early = (S.chibiEarly||[]).includes(c.id);
  const isChibi = artMode==='chibi';
  d.innerHTML = `
    <div class="char-portrait${isChibi?' chibi-mode':''}">
      ${charImgTag(c, isChibi ? 'chibi' : 'full')}
      ${isChibi && !unlocked ? '<div class="preview-ribbon">👀 预览中 · 尚未正式解锁</div>' : ''}
      <button class="art-toggle${unlocked?'':' preview'}" id="btn-art-toggle">${isChibi?'🖼 高清立绘':(unlocked?'🧸 Q版形象':'👀 预览 Q版')}</button>
    </div>
    <div class="char-info">
      <div><span class="tag" style="border-color:${c.color};color:${c.color}">${c.title}</span>${c.gacha?`<span class="tag" style="border-color:rgba(77,226,255,.6);color:var(--cyan)">🎡 转盘限定${c.ssr?' · SSR':''}</span>`:''}${c.royal?' <span class="tag" style="border-color:rgba(255,209,102,.6);color:#ffd166">👑 王室</span>':''}${c.dark?' <span class="tag" style="border-color:rgba(215,155,255,.6);color:#d79bff">🌑 暗黑系</span>':''}
        ${unlocked?`<span class="tag" style="border-color:rgba(126,245,208,.6);color:var(--mint)">🧸 Q版已解锁${early?'（提前）':''}</span>`:'<span class="tag" style="border-color:rgba(255,209,102,.5);color:var(--gold)">👀 可预览 Q版</span>'}
        <h3 style="margin-top:10px">${c.name}</h3></div>
      <div class="char-quote clickable" id="btn-quote-play" title="点击播放专属台词">${c.quote} <span class="quote-play">🔊</span></div>
      <div class="voice-panel">
        <div class="vp-head"><b>🎙 专属台词语音 · ${arch.label}</b><span>${VOICE_PROFILES[c.id].label}</span></div>
        <p class="vp-arch-desc">${arch.desc}</p>
        <div class="vp-fingerprint">
          <span>音色 <b id="vp-voice-name">${VOICE.shortName(VOICE.pick(c.id))}</b></span>
          <span>音高 <b id="vp-pitch-val">${VOICE.params(c.id,VOICE.lineList(c)[voiceLineIdx].mood).pitch.toFixed(2)}</b></span>
          <span>语速 <b id="vp-rate-val">${VOICE.params(c.id,VOICE.lineList(c)[voiceLineIdx].mood).rate.toFixed(2)}×</b></span>
          <span>情绪 <b id="vp-mood-val">${VOICE_MOODS[VOICE.lineList(c)[voiceLineIdx].mood].label}</b></span>
          <span>语气 <b id="vp-sub-val">${VOICE.subMood(VOICE.lineList(c)[voiceLineIdx].text, VOICE.lineList(c)[voiceLineIdx].mood).label||'自然'}</b></span>
          <span>色调 <b id="vp-color-val">${VOICE.timbreBias(VOICE.pick(c.id)).color}</b></span>
          <span>演出 <b id="vp-acting-val">${S.voiceActing?'剧场':'标准'}</b></span>
        </div>
        <div class="vp-line"><small id="voice-line-label">${VOICE.lineList(c)[voiceLineIdx].label}</small><div id="voice-line-text">${VOICE.lineList(c)[voiceLineIdx].text}</div></div>
        <div class="vp-controls">
          <button class="btn sm" id="btn-voice-play">🔊 播放台词</button>
          <button class="btn sm ghost" id="btn-voice-next">🔁 换一句</button>
          <button class="btn sm ghost" id="btn-voice-reset">↺ 声线复位</button>
        </div>
        <div class="vp-settings">
          <label>角色音高 <input type="range" id="voice-pitch" min="0.8" max="1.2" step="0.02" value="${(S.charVoiceCfg[c.id]||{}).pitchDelta||1}"><span id="voice-pitch-delta">${(((S.charVoiceCfg[c.id]||{}).pitchDelta||1)).toFixed(2)}×</span></label>
          <label>角色语速 <input type="range" id="voice-rate" min="0.8" max="1.2" step="0.02" value="${(S.charVoiceCfg[c.id]||{}).rateDelta||1}"><span id="voice-rate-delta">${(((S.charVoiceCfg[c.id]||{}).rateDelta||1)).toFixed(2)}×</span></label>
          <label>全局语速 <input type="range" id="voice-global-rate" min="0.7" max="1.3" step="0.05" value="${S.voiceRate}"><span id="voice-global-rate-val">${S.voiceRate.toFixed(2)}×</span></label>
          <select id="voice-select" title="为该角色单独指定系统音色"><option value="auto">智能分配音色（推荐）</option>${VOICE.list().map(v=>`<option value="${String(v.name).replace(/"/g,'&quot;')}"${((S.charVoiceCfg[c.id]||{}).voice)===(v.name||v.voiceURI)?' selected':''}>${VOICE.shortName(v)} (${v.lang||'zh'})</option>`).join('')}</select>
          <button class="vp-mode-btn${S.voiceActing?'':' off'}" id="btn-voice-acting">${S.voiceActing?'🎭 剧场演出：开':'🎭 剧场演出：关'}</button>
        </div>
        <small class="vp-tip">该角色全部台词均已配好专属配音音源，播放时优先使用配音，「${arch.label}」标定与逐句演出走势沿用；若某句音频缺失，会自动回退到浏览器合成。角色音高／语速微调仅作用于合成回退。</small>
      </div>
      <div class="stat-row"><span>心肺</span><div class="bar"><i style="width:${clamp(statVal('cardio'),10,100)}%"></i></div><span>Lv.${S.stats.cardio}</span></div>
      <div class="stat-row"><span>力量</span><div class="bar"><i style="width:${clamp(statVal('power'),10,100)}%"></i></div><span>Lv.${S.stats.power}</span></div>
      <div class="stat-row"><span>柔韧</span><div class="bar"><i style="width:${clamp(statVal('flex'),10,100)}%"></i></div><span>Lv.${S.stats.flex}</span></div>
      <div class="chibi-reward">
        <div class="cr-head"><b>🧸 Q版形象 · 好感度奖励</b><span style="color:${unlocked?'var(--mint)':c.color}">${unlocked?'已解锁':aff+' / '+CHIBI_AFF_REQUIRE}</span></div>
        <div class="bar"><i style="width:${clamp(aff/CHIBI_AFF_REQUIRE*100,0,100)}%"></i></div>
        <small>${unlocked?'已获得 '+c.name+' 的专属 Q 版形象，可自由切换；原高清立绘保持不变':'与 '+c.name+' 一起完成训练，好感达 '+CHIBI_AFF_REQUIRE+' 免费解锁；也可用 '+CHIBI_EARLY_COST+' 金币提前解锁，未解锁前可随时预览'}</small>
        ${unlocked?'':`<div class="cr-actions"><button class="btn sm ${S.coins>=CHIBI_EARLY_COST?'':'ghost'}" id="btn-chibi-early">🪙 ${CHIBI_EARLY_COST} 提前解锁 Q版${S.coins>=CHIBI_EARLY_COST?'':'（金币不足）'}</button></div>`}
      </div>
      <div class="skill-box"><b>⚡ ${c.skill}</b><p>${c.skillDesc}</p></div>
      <button class="btn" id="btn-char-confirm" style="align-self:flex-start">${S.charId===c.id?'✓ 当前出战伙伴':'选择 '+c.name+' 出战'}</button>
    </div>`;
  $('btn-art-toggle').onclick = ()=>{
    artMode = isChibi ? 'full' : 'chibi';
    SFX.click();
    if(artMode==='chibi' && !unlocked) toast(`👀 正在预览 ${c.name} 的 Q 版形象；好感达 ${CHIBI_AFF_REQUIRE} 或花 ${CHIBI_EARLY_COST} 金币即可正式解锁`);
    renderChars();
  };
  if(!unlocked) $('btn-chibi-early').onclick = ()=> earlyUnlockChibi(c.id);
  const vlines = VOICE.lineList(c);
  if(voiceLineIdx >= vlines.length) voiceLineIdx = 0;
  const curMood = vlines[voiceLineIdx].mood;
  const refreshFP = ()=>{
    const line = VOICE.lineList(c)[voiceLineIdx] || { mood:curMood, text:c.quote };
    const prm = VOICE.params(c.id, line.mood, line.text);
    $('vp-voice-name').textContent = VOICE.shortName(prm.voice);
    $('vp-pitch-val').textContent = prm.pitch.toFixed(2);
    $('vp-rate-val').textContent = prm.rate.toFixed(2)+'×';
    $('vp-mood-val').textContent = prm.mood.label;
    $('vp-sub-val').textContent = prm.sub.label || '自然';
    $('vp-color-val').textContent = prm.bias.color;
  };
  $('btn-quote-play').onclick = ()=>{ SFX.click(); VOICE.speak(c.id, c.quote, {priority:true, mood:'quote'}); };
  $('btn-voice-play').onclick = ()=>{ SFX.click(); VOICE.speak(c.id, vlines[voiceLineIdx].text, {priority:true, mood:curMood}); };
  $('btn-voice-next').onclick = ()=>{ voiceLineIdx = (voiceLineIdx+1) % vlines.length; SFX.click(); renderChars(); VOICE.speak(c.id, vlines[voiceLineIdx].text, {priority:true, mood:vlines[voiceLineIdx].mood}); };
  $('btn-voice-reset').onclick = ()=>{ VOICE.resetCharVoice(c.id); SFX.click(); renderChars(); toast('↺ '+c.name+' 的专属声线已恢复默认'); };
  $('voice-pitch').oninput = e=>{ VOICE.setCharVoice(c.id,'pitchDelta',e.target.value); $('voice-pitch-delta').textContent=Number(e.target.value).toFixed(2)+'×'; refreshFP(); };
  $('voice-rate').oninput = e=>{ VOICE.setCharVoice(c.id,'rateDelta',e.target.value); $('voice-rate-delta').textContent=Number(e.target.value).toFixed(2)+'×'; refreshFP(); };
  $('voice-pitch').onchange = $('voice-rate').onchange = ()=> VOICE.speak(c.id, vlines[voiceLineIdx].text, {priority:true, mood:curMood});
  $('voice-global-rate').oninput = e=>{ S.voiceRate = clamp(Number(e.target.value)||1, 0.7, 1.3); $('voice-global-rate-val').textContent = S.voiceRate.toFixed(2)+'×'; save(); refreshFP(); };
  $('voice-select').onchange = e=>{ VOICE.setCharVoice(c.id,'voice',e.target.value); refreshFP(); VOICE.speak(c.id, vlines[voiceLineIdx].text, {priority:true, mood:curMood}); toast('🎙 '+c.name+' 的音色已切换：'+(e.target.value==='auto'?'智能分配':VOICE.shortName(VOICE.pick(c.id)))); };
  $('btn-voice-acting').onclick = ()=>{
    VOICE.setVoiceActing(!S.voiceActing); SFX.click(); renderChars();
    toast(S.voiceActing ? '🎭 剧场演出已开启：分句铺垫、句尾抬升与系别停顿' : '🎙 已切换标准朗读：整句连贯播放');
    if(S.voiceActing) VOICE.speak(c.id, vlines[voiceLineIdx].text, {priority:true, mood:curMood});
  };
  $('btn-char-confirm').onclick = ()=>{
    S.charId = c.id; save(); updateHUD(); SFX.PERFECT();
    toast('✨ '+c.name+' 加入出战！'); renderChars(); go('map');
  };
}

/* ---------------- 全员声线一览 ---------------- */
function renderVoiceGallery(){
  const box = $('voice-gallery-list'); if(!box) return;
  const chars = Object.values(CHARS).filter(c=>charOwned(c.id));
  const archCounts = {};
  chars.forEach(c=>{ const k = (VOICE_PROFILES[c.id]||{}).arch; archCounts[k] = (archCounts[k]||0) + 1; });
  const archKeys = Object.keys(VOICE_ARCHETYPES).filter(k=>archCounts[k]);
  if(galleryArch!=='all' && !archCounts[galleryArch]) galleryArch = 'all';
  const shown = galleryArch==='all' ? chars : chars.filter(c=>(VOICE_PROFILES[c.id]||{}).arch===galleryArch);
  const tb = $('voice-gallery-toolbar');
  if(tb){
    tb.innerHTML = `<button class="vp-mode-btn" id="vg-cast-play">${castPlaying?'⏹ 停止连播':'▶ 连播当前声优 Cast'}</button>
      <select id="vg-arch-filter" title="按声优系别筛选"><option value="all">全部系别（${chars.length}）</option>`
      + archKeys.map(k=>`<option value="${k}"${galleryArch===k?' selected':''}>${VOICE_ARCHETYPES[k].label}（${archCounts[k]}）</option>`).join('')
      + `</select>
      <button class="vp-mode-btn${S.voiceActing?'':' off'}" id="vg-acting-toggle">${S.voiceActing?'🎭 剧场演出：开':'🎭 剧场演出：关'}</button>`;
    $('vg-cast-play').onclick = ()=>{
      SFX.click();
      if(castPlaying){ castPlaying=false; VOICE.stop(); renderVoiceGallery(); return; }
      if(!VOICE.supported() || !S.voice){ toast('🎙 请先开启角色语音，并使用支持语音合成的浏览器'); return; }
      castPlaying = true; renderVoiceGallery();
      VOICE.playCast(shown.map(c=>c.id), { onFinish:()=>{
        castPlaying = false; const b=$('vg-cast-play'); if(b) b.textContent='▶ 连播当前声优 Cast';
      }});
    };
    $('vg-arch-filter').onchange = e=>{ galleryArch=e.target.value; SFX.click(); renderVoiceGallery(); };
    $('vg-acting-toggle').onclick = ()=>{
      VOICE.setVoiceActing(!S.voiceActing); SFX.click(); renderVoiceGallery();
      toast(S.voiceActing ? '🎭 剧场演出已开启：系别曲线、词法子情绪与停顿' : '🎙 已切换标准朗读：整句连贯播放');
    };
  }
  const legend = $('voice-archetype-legend');
  if(legend){
    legend.innerHTML = archKeys
      .map(k=>{ const a = VOICE_ARCHETYPES[k]; return `<button class="vg-legend-chip${galleryArch===k?' sel':''}" data-arch="${k}" title="${a.desc}">${a.label}</button>`; }).join('');
    legend.querySelectorAll('[data-arch]').forEach(b=>b.onclick=()=>{
      galleryArch = galleryArch===b.dataset.arch ? 'all' : b.dataset.arch;
      SFX.click(); renderVoiceGallery();
    });
  }
  const sub = $('voice-gallery-sub');
  if(sub) sub.textContent = `已拥有 ${chars.length}/${Object.keys(CHARS).length} 位伙伴声线 · 当前展示 ${shown.length} 位 · ${S.voiceActing?'剧场演出':'标准朗读'}，点击卡片试听初遇台词`;
  box.innerHTML = '';
  shown.forEach(c=>{
    const p = VOICE_PROFILES[c.id], arch = VOICE_ARCHETYPES[p.arch] || VOICE_ARCHETYPES.genki, prm = VOICE.params(c.id,'quote');
    const card = document.createElement('button');
    card.className = 'vg-card'; card.style.setProperty('--vg',c.color);
    card.innerHTML = `<div class="vg-top"><span class="vg-avatar">${avatarHTML(c,'width:46px;height:46px;object-fit:cover;border-radius:10px')}</span>
      <div class="vg-who"><b>${c.name}</b><small>${arch.label} · ${p.label}</small></div><span class="vg-play">🔊</span></div>
      <div class="vg-meta"><span>音色 ${VOICE.shortName(prm.voice)}</span><span>色调 ${prm.bias.color}</span><span>音高 ${prm.pitch.toFixed(2)}</span><span>语速 ${prm.rate.toFixed(2)}×</span><span class="vg-arch-tag">${p.tone}</span></div>
      <div class="vg-quote">${c.quote}</div>`;
    card.onclick = ()=>{ SFX.click(); VOICE.speak(c.id, c.quote, {priority:true, mood:'quote'}); };
    box.appendChild(card);
  });
}
function openVoiceGallery(){ renderVoiceGallery(); $('overlay-voices').classList.add('show'); SFX.click(); }
function closeVoiceGallery(){ castPlaying=false; VOICE.stop(); $('overlay-voices').classList.remove('show'); SFX.click(); }

/* ---------------- 关卡地图 ---------------- */
let selStage = S.unlockedStage, stageFilter = 'all';
function stageBeats(stage){
  return stage.list.reduce((n,it)=>n+(EXERCISES[it.id].hold?it.reps:it.reps),0)*stage.rounds;
}
function stageLocked(st){
  return st.type==='story' ? st.id > S.unlockedStage : S.unlockedStage < (st.req||1);
}
function renderMap(){
  const cats=[['all','全部'],['story','📖 主线'],['timed','⏱ 限时／燃脂'],['survival','🛡 生存'],['boss','👹 Boss'],['skill','🔥 技巧'],['endless','♾ 无尽']];
  const fb=$('stage-filters');
  const countOf = k => STAGES.filter(s=>k==='all'||s.cat===k).length;
  fb.innerHTML=cats.map(([k,label])=>`<button class="char-filter-btn ${stageFilter===k?'sel':''}" data-cat="${k}">${label}<span class="stage-filter-num">${countOf(k)}</span></button>`).join('')
    + `<span class="stage-count" id="stage-count"></span>`;
  fb.querySelectorAll('button').forEach(b=>b.onclick=()=>{ stageFilter=b.dataset.cat; SFX.click(); renderMap(); });

  const visible = STAGES.filter(st=>stageFilter==='all' || st.cat===stageFilter);
  // 切换分类后若选中关卡被隐藏，自动对齐到该分类中首个可挑战关卡
  if(!visible.some(st=>st.id===selStage)){
    const first = visible.find(st=>!stageLocked(st)) || visible[0];
    if(first) selStage = first.id;
  }
  const dunStages = STAGES.filter(st=>st.type!=='story');
  const mainDone = STAGES.filter(st=>st.type==='story' && S.best[st.id]).length;
  const dunDone = dunStages.filter(st=>S.best[st.id]).length;
  $('stage-count').textContent = `主线 ${mainDone}/5 · 副本 ${dunDone}/${dunStages.length} 已通关`;

  const list = $('stage-list'); list.innerHTML='';
  let lastGroup = null;
  visible.forEach(st=>{
    const group = st.type==='story' ? 'story' : 'dungeon';
    if(group!==lastGroup){
      lastGroup = group;
      const g = visible.filter(x=>(x.type==='story')===(group==='story'));
      const done = g.filter(x=>S.best[x.id]).length;
      const head = document.createElement('div');
      head.className = 'stage-group-title';
      head.innerHTML = group==='story'
        ? `📖 主线剧情 <small>${done}/${g.length} 通关</small>`
        : `⚔️ 挑战副本 <small>${done}/${g.length} 通关</small>`;
      list.appendChild(head);
    }
    const locked = stageLocked(st);
    const best = S.best[st.id];
    const t = STAGE_TYPES[st.type];
    const b = document.createElement('button');
    b.className = 'stage-item' + (locked?' locked':'') + (selStage===st.id?' sel':'');
    b.style.setProperty('--sc1',st.c1); b.style.setProperty('--sc2',st.c2);
    b.innerHTML = `
      <div class="stage-num">${st.icon}</div>
      <div class="stage-body">
        <div class="stage-top"><span class="stage-type-tag" style="--tc:${t.color}">${t.icon} ${t.label}</span><span class="stage-no">#${String(st.id).padStart(2,'0')}</span></div>
        <h4>${st.name}</h4><p>${st.sub}</p>
        <div class="stage-foot">${st.type!=='story'
            ? `<span class="stage-goal-pill">🎯 ${st.goalText}</span>`
            : `<span class="stage-meta">${st.list.length} 组动作 · ${st.rounds} 轮</span>`}
          ${best?`<span class="stage-meta">★ ${best.rank} · ${best.score} 分</span>`:''}</div>
      </div>
      <div class="stage-badge ${locked?'lock':''}">${locked?(st.type==='story'?'🔒 未解锁':'🔒 需过主线 '+(st.req-1)):(best?'★ '+best.rank:'可挑战')}</div>`;
    if(!locked) b.onclick = ()=>{ selStage=st.id; SFX.click(); renderMap(); };
    list.appendChild(b);
  });
  if(!visible.length){
    const empty=document.createElement('div');
    empty.className='stage-group-title'; empty.textContent='当前分类暂无关卡';
    list.appendChild(empty);
  }

  const st = STAGES.find(x=>x.id===selStage) || STAGES[0];
  const c = CHARS[S.charId], t = STAGE_TYPES[st.type];
  const ruleDesc = (st.story||[]).filter(x=>x.who==='系统').map(x=>x.text).join('<br>');
  const isDungeon = st.type!=='story';
  $('stage-preview').innerHTML = `
    <div class="stage-visual" style="--sc1:${st.c1};--sc2:${st.c2}">
      <span class="stage-visual-tag" style="color:${t.color}">${t.icon} ${t.label} · #${String(st.id).padStart(2,'0')}</span>
      <span class="big">${st.icon}</span>
    </div>
    <div><div class="eyebrow">${st.act}</div><h3 style="font-size:21px;font-weight:900;margin:4px 0 2px">${st.name}</h3>
      <p class="muted" style="font-size:12px;margin:0">${st.sub}</p></div>
    ${isDungeon ? `<div class="stage-goal-card">
      <span class="lbl">🎯 通关目标</span><b>${st.goalText}</b>
      ${ruleDesc?`<small>${ruleDesc}</small>`:''}
    </div>` : ''}
    <div class="ex-chip-list">
      ${st.list.map(it=>'<span class="ex-chip">'+EXERCISES[it.id].name+' ×'+it.reps+'</span>').join('')}
      ${st.loopQueue?'<span class="ex-chip">♾ 动作循环</span>':`<span class="ex-chip">共 ${st.rounds} 轮</span>`}
    </div>
    <div class="story-lines">${st.story.map(x=>`<span class="who" style="color:${x.who==='系统'?t.color:'var(--cyan)'}">${x.who}</span>${x.text}`).join('')}</div>
    <div class="stage-preview-foot">
      <span>出战：<b style="color:${c.color}">${c.name}</b></span>
      <span>必杀：${c.skill.split(' · ')[0]}</span>
      ${isDungeon?'<span style="color:var(--gold)">✨ 副本经验 ×1.3</span>':''}
    </div>
    <button class="btn" id="btn-stage-go" style="margin-top:auto">⚡ 挑战 ${st.name}</button>`;
  $('btn-stage-go').onclick = ()=>{ SFX.click(); prepTraining(st); };
}

/* ---------------- 训练状态机 ---------------- */
let phase = 'idle', pausedFrom = 'exercise';
let T = null; // 当前训练运行时数据
let lastTs = 0, cameraActive = false;
let video = null, stream = null, sampleCanvas = null, sampleCtx = null, prevGray = null;
let baseline = 1.0, calibCount = 0, motionFrames = 0, motionSum = 0, liveEnergy = 0;
let motionSampleAcc = 0;

function prepTraining(stage, opts={}){
  T = {
    stage, char: CHARS[S.charId], mode: S.mode,
    queue: [], qi: 0, round: 0,
    score:0, combo:0, maxCombo:0, perfect:0, great:0, good:0, miss:0, judged:0,
    energy:0, hp:100 + S.stats.power*5 + S.stats.flex*4, maxHp:100 + S.stats.power*5 + S.stats.flex*4,
    kcal:0, elapsed:0, exElapsed:0, exKcal:0,
    beatSec:1, totalBeats:1, beatIndex:-1, beatJudged:new Set(),
    ex:null, buffUntil:0, buffType:null, ultUsed:0,
    storyIdx:0, lastJudge:'', lastJudgeAt:0, lastManualAt:0,
    cameraFailed:false, finalStats:null,
    loopQueue:!!stage.loopQueue, cycles:0,
    timeLeft:(stage.rule&&stage.rule.duration)?stage.rule.duration:null,
    goal:null, stageCleared:false, failReason:''
  };
  // 展开训练队列
  for(let r=0; r<stage.rounds; r++){
    stage.list.forEach((it,idx)=>{
      T.queue.push({ ex:EXERCISES[it.id], reps:it.reps, restAfter: idx<stage.list.length-1 ? stage.rest : (r<stage.rounds-1 ? stage.rest+3 : 0) });
    });
  }
  if(stage.type!=='story'){
    const r=stage.rule||{};
    T.goal={
      bossMax:r.bossHp||0, bossHp:r.bossHp||0, missLeft:r.maxMiss||0,
      targetKcal:r.targetKcal||0, targetCombo:r.targetCombo||0,
      targetPerfect:r.targetPerfect||0, targetScore:r.targetScore||0
    };
  }
  $('train-stage-name').textContent = stage.name;
  $('train-act').textContent = stage.act;
  $('char-stage').classList.remove('chibi-mode');
  setCharImg($('train-char-img'), T.char, 'full');
  $('train-char-img').style.setProperty('--cglow',T.char.glow);
  const chibiReady = chibiUnlocked(T.char.id);
  $('btn-train-art').classList.toggle('preview', !chibiReady);
  $('btn-train-art').textContent = chibiReady ? '🧸 Q版形象' : '👀 预览 Q版';
  $('btn-train-art').onclick = ()=>{
    const on = $('char-stage').classList.toggle('chibi-mode');
    setCharImg($('train-char-img'), T.char, on ? 'chibi' : 'full');
    $('btn-train-art').textContent = on ? '🖼 高清立绘' : (chibiReady ? '🧸 Q版形象' : '👀 预览 Q版');
    SFX.click();
    if(on && !chibiReady) toast(`👀 正在预览 ${T.char.name} 的 Q 版形象；好感达 ${CHIBI_AFF_REQUIRE} 或花 ${CHIBI_EARLY_COST} 金币可正式解锁`);
  };
  $('char-stage').querySelector('.glow').style.background = `radial-gradient(circle,${T.char.glow},transparent 70%)`;
  $('train-speech').textContent = T.char.quote;
  setCharImg($('story-img'), T.char, 'full');
  $('story-label').textContent = stage.act+' · '+stage.name;
  T.story = stage.story.slice();
  T.story.splice(Math.min(1,T.story.length),0,{who:T.char.name, text:T.char.quote});
  if(opts.skipIntro){
    S.mode = opts.mode || S.mode; save();
    go('training');
    startTrainingWithMode();
  } else {
    phase = 'story';
    showStoryLine();
    $('overlay-story').classList.add('show');
    go('training');
  }
}
function showStoryLine(){
  const line = T.story[T.storyIdx];
  if(!line){ finishStory(); return; }
  $('story-who').textContent = line.who;
  $('story-line').textContent = line.text;
  $('story-img').style.opacity = line.who==='惰性魔王' ? '0.25' : '1';
  $('btn-story-next').textContent = T.storyIdx===T.story.length-1 ? '选择操作方式 →' : '继续 →';
  const speaker = Object.values(CHARS).find(c=>c.name===line.who);
  if(speaker) VOICE.speak(speaker.id, line.text, {priority:true, mood:'story'});
  else if(line.who==='惰性魔王') VOICE.speak('boss', line.text, {priority:true, mood:'story'});
}
function finishStory(){
  $('overlay-story').classList.remove('show');
  showModePick();
}
function showModePick(){
  const pk = $('mode-pick'); pk.innerHTML='';
  Object.entries(MODES).forEach(([k,m])=>{
    const d = document.createElement('button');
    d.className = 'mode-opt' + (S.mode===k?' sel':'');
    d.innerHTML = `<span class="mi">${m.icon}</span><div><b>${m.name}</b><small>${m.desc}</small></div>`;
    d.onclick = ()=>{ S.mode=k; save(); SFX.click(); showModePick(); };
    pk.appendChild(d);
  });
  $('overlay-mode').classList.add('show');
}
async function startTrainingWithMode(){
  $('overlay-mode').classList.remove('show');
  T.mode = S.mode;
  const badge = {motion:'📷 体感模式',rhythm:'⌨️ 节奏模式',manual:'👊 自由计数'}[T.mode];
  $('train-mode-badge').textContent = badge;
  ['motion-area','rhythm-area','manual-area'].forEach(id=>$(id).classList.add('hidden'));
  $({motion:'motion-area',rhythm:'rhythm-area',manual:'manual-area'}[T.mode]).classList.remove('hidden');
  if(T.mode==='motion'){
    try{
      await startCamera();
      toast('📷 摄像头已连接：先静止 1 秒校准背景');
    }catch(e){
      T.cameraFailed = true; T.mode = 'rhythm'; S.mode='rhythm'; save();
      $('train-mode-badge').textContent = '⌨️ 节奏模式（无镜头）';
      $('motion-area').classList.add('hidden'); $('rhythm-area').classList.remove('hidden');
      toast('未获得摄像头权限，已自动切换为节奏按键模式');
    }
  }
  resetTrainHUD();
  beginCountdown(3);
}
function resetTrainHUD(){
  $('train-score').textContent='0'; $('train-combo').textContent='0';
  $('train-kcal').textContent='0.0'; $('train-time').textContent='⏱ 00:00';
  $('train-energy-fill').style.width='0%';
  $('btn-ult').disabled=true; $('btn-ult').textContent='⚡ 必杀充能中'; $('btn-ult').classList.remove('ready');
  updateHP(); updateGoalHUD();
}
function updateHP(){
  const pct = clamp(T.hp/T.maxHp*100,0,100);
  $('train-hp-fill').style.width = pct+'%';
  $('train-hp-text').textContent = Math.round(T.hp)+' / '+Math.round(T.maxHp);
}
function updateGoalHUD(){
  const card=$('train-goal-card');
  if(!T || T.stage.type==='story'){ card.classList.add('hidden'); $('btn-endless-stop').classList.add('hidden'); return; }
  card.classList.remove('hidden');
  $('btn-endless-stop').classList.toggle('hidden', !(T.stage.type==='endless' && phase==='exercise'));
  const r=T.stage.rule||{}, g=T.goal||{}, st=T.stage.type;
  const fill=$('train-goal-fill'); fill.classList.remove('boss','danger');
  let title='', pct=0, text='';
  const left=T.timeLeft===null?'—':Math.ceil(T.timeLeft)+' 秒';
  if(st==='timed'){
    title='⏱ 限时冲刺'; pct=T.timeLeft===null?0:clamp(T.timeLeft/(r.duration||60)*100,0,100);
    text=`剩余 ${left} · 目标 ${(r.targetScore||3500).toLocaleString()} 分（当前 ${T.score.toLocaleString()}）`;
    if(pct<25) fill.classList.add('danger');
  } else if(st==='burn'){
    const kcal=T.kcal+T.exKcal;
    title='🍱 燃脂目标'; pct=clamp(kcal/(r.targetKcal||45)*100,0,100);
    text=`${kcal.toFixed(1)} / ${r.targetKcal||45} kcal · 剩余 ${left}`;
  } else if(st==='boss'){
    title='👹 '+(r.bossName||'惰性魔王'); pct=clamp(g.bossHp/(r.bossHp||1)*100,0,100);
    text=`HP ${Math.round(g.bossHp||0).toLocaleString()} / ${(r.bossHp||0).toLocaleString()} · 剩余 ${left}`;
    fill.classList.add('boss');
  } else if(st==='survival'){
    title='🛡 耐力生存'; pct=clamp(T.hp/T.maxHp*100,0,100);
    text=`体力 ${Math.round(T.hp)} / ${Math.round(T.maxHp)} · 第 ${Math.min(T.qi+1,T.queue.length)}/${T.queue.length} 组`;
    if(pct<30) fill.classList.add('danger');
  } else if(st==='combo'){
    title='🔥 连击试炼'; pct=clamp(T.maxCombo/(r.targetCombo||25)*100,0,100);
    text=`连击 ${T.maxCombo} / ${r.targetCombo||25} · 剩余失误 ${g.missLeft} 次`;
  } else if(st==='rush'){
    title='⚡ 节奏狂潮'; pct=clamp(T.qi/T.queue.length*100,0,100);
    text=`第 ${Math.min(T.qi+1,T.queue.length)}/${T.queue.length} 段 · BPM ${Math.round(60/T.beatSec)}`;
  } else if(st==='focus'){
    title='🎯 动作专精'; pct=clamp(T.perfect/(r.targetPerfect||24)*100,0,100);
    text=`PERFECT ${T.perfect} / ${r.targetPerfect||24} 次`;
  } else if(st==='endless'){
    title='♾ 无尽挑战'; pct=clamp(T.score/(r.targetScore||3000)*100,0,100);
    text=`${T.score.toLocaleString()} / ${(r.targetScore||3000).toLocaleString()} 分 · 第 ${T.cycles+1} 轮`;
  }
  $('train-goal-title').textContent=title;
  $('train-goal-fill').style.width=pct.toFixed(1)+'%';
  $('train-goal-text').textContent=text;
}
function checkStageGoal(){
  if(phase!=='exercise' || !T || T.stage.type==='story') return false;
  const r=T.stage.rule||{}, g=T.goal||{}, st=T.stage.type;
  let done=false, ok=false, reason='';
  if(st==='boss'){
    if(g.bossHp<=0){ done=true; ok=true; reason='👹 成功击破 '+r.bossName+'！'; }
    else if(T.timeLeft!==null && T.timeLeft<=0){ done=true; reason='⏱ 时间耗尽，Boss 剩余 '+Math.round(g.bossHp)+' HP'; }
  } else if(st==='combo'){
    if(g.missLeft<=0){ done=true; reason='💥 失误超过上限（'+(r.maxMiss||2)+' 次）'; }
    else if(T.maxCombo>=(r.targetCombo||25)){ done=true; ok=true; reason='🔥 连击达成 '+(r.targetCombo||25)+'！'; }
  } else if(st==='survival' || st==='endless'){
    if(T.hp<=0){
      done=true;
      ok = st==='endless' && T.score>=(r.targetScore||3000);
      reason = ok ? ('♾ 体力耗尽，最终得分 '+T.score.toLocaleString()) : '💧 体力耗尽，挑战终止';
    }
  } else if(st==='burn'){
    if(T.kcal+T.exKcal>=(r.targetKcal||45)){ done=true; ok=true; reason='🍱 燃脂目标达成！'; }
    else if(T.timeLeft!==null && T.timeLeft<=0){ done=true; reason='⏱ 时间到，未达到 '+(r.targetKcal||45)+' kcal'; }
  } else if(st==='timed'){
    if(T.timeLeft!==null && T.timeLeft<=0){
      done=true; ok=T.score>=(r.targetScore||3500);
      reason=ok?'⏱ 限时目标达成！':'⏱ 时间到，未达到 '+(r.targetScore||3500)+' 分';
    }
  } else if(st==='focus'){
    if(T.perfect>=(r.targetPerfect||24)){ done=true; ok=true; reason='🎯 PERFECT 达标！'; }
  }
  if(done){
    T.stageCleared=ok; T.failReason=reason;
    stopCamera(); finishTraining(); return true;
  }
  updateGoalHUD();
  return false;
}
function beginCountdown(n){
  phase='countdown'; T.countDown=n;
  $('count-num').textContent=n; $('overlay-countdown').classList.add('show');
  SFX.tick();
}
function startExercise(){
  const item = T.queue[T.qi];
  T.ex = item.ex; T.totalBeats = item.reps;
  T.beatSec = 60 / item.ex.tempo;
  if(T.stage.type==='rush'){
    const r=T.stage.rule||{};
    const tempo=Math.min(180,(r.startTempo||88)+(r.tempoStep||7)*T.qi);
    T.beatSec=60/tempo;
  }
  T.exElapsed=0; T.exKcal=0; T.beatIndex=-1; T.beatJudged=new Set();
  if(T.mode==='motion'){ motionSum=0; motionFrames=0; calibCount=0; baseline=1.0; prevGray=null; }
  $('ex-name').textContent = T.ex.name;
  $('ex-en').textContent = T.ex.en;
  $('ex-group').textContent = T.stage.type==='rush'
    ? `${T.ex.group} · ${Math.round(60/T.beatSec)} BPM（第 ${T.qi+1}/${T.queue.length} 段）`
    : T.ex.group+' · '+T.ex.met.toFixed(1)+' MET';
  $('ex-tips').innerHTML = T.ex.tips.map((t,i)=>`<div><b style="color:var(--cyan)">0${i+1}</b>　${t}</div>`).join('');
  $('ex-progress-text').textContent = T.ex.hold ? `0 / ${T.totalBeats} 拍` : `0 / ${T.totalBeats} 次`;
  $('ex-progress-fill').style.width='0%';
  $('motion-hint').textContent = T.mode==='motion' ? '正在校准静止背景…保持稳定 1 秒' :
    (T.ex.hold?'每拍保持住姿势，坚持就是胜利！':'跟着示范动起来，动作幅度越大能量越高');
  const exLine = T.ex.hold ? '「稳住核心，慢慢呼吸～」' : '「'+T.ex.name+'，跟我一起！」';
  const cue = VOICE.trainCue(T.char.id, T.ex.hold ? 'hold' : 'go', { throttle:1.5 });
  $('train-speech').textContent = cue || exLine;
  if(!cue) VOICE.speak(T.char.id, exLine, {throttle:1.5, mood:'cheer'});
  phase='exercise';
  updateGoalHUD();
}
function endExercise(){
  const item = T.queue[T.qi];
  // 计入该动作卡路里
  T.kcal += T.exKcal;
  T.qi++;
  if(T.qi >= T.queue.length){
    if(T.loopQueue){ T.qi=0; T.cycles++; startExercise(); return; }
    stopCamera();
    if(T.stage.type!=='story'){
      const r=T.stage.rule||{}, acc=(T.perfect+T.great*.72+T.good*.45)/Math.max(1,T.judged);
      let ok=false, reason='';
      if(T.stage.type==='survival'){ ok=T.hp>0; reason=ok?'🛡 撑过全部训练！':'💧 体力耗尽'; }
      else if(T.stage.type==='combo'){ ok=T.miss<=(r.maxMiss||2); reason=ok?'🔥 失误控制在上限内':'💥 失误超过上限'; }
      else if(T.stage.type==='rush'){ ok=acc>=0.6; reason=ok?'⚡ 加速全程稳住！':'⚡ 准确率未达 60%'; }
      else if(T.stage.type==='focus'){ ok=T.perfect>=(r.targetPerfect||24); reason=ok?'🎯 动作标准达标！':'🎯 PERFECT 次数不足 '+(r.targetPerfect||24); }
      else if(T.stage.type==='burn'){ ok=T.kcal>=(r.targetKcal||45); reason=ok?'🍱 燃脂达标':'🍱 热量不足'; }
      else if(T.stage.type==='timed'){ ok=T.score>=(r.targetScore||3500); reason=ok?'⏱ 得分达标':'⏱ 得分不足'; }
      else if(T.stage.type==='boss'){ ok=!!(T.goal&&T.goal.bossHp<=0); reason=ok?'👹 击破 Boss':'👹 未能击破 Boss'; }
      T.stageCleared=ok; T.failReason=reason;
    }
    finishTraining(); return;
  }
  if(item.restAfter > 0){
    phase='rest'; T.restLeft=item.restAfter;
    $('rest-num').textContent=Math.ceil(T.restLeft);
    $('rest-title').textContent='补水 · 调整呼吸';
    $('rest-desc').textContent='下一组：「'+T.queue[T.qi].ex.name+'」　记得喝口水～';
    $('overlay-rest').classList.add('show');
    SFX.tick();
  } else {
    startExercise();
  }
}
function skipRest(){ if(phase!=='rest') return; $('overlay-rest').classList.remove('show'); startExercise(); }

/* ---------------- 判定核心 ---------------- */
function judge(kind, beatKey){
  if(beatKey!==null && beatKey!==undefined){
    if(T.beatJudged.has(beatKey)) return;
    T.beatJudged.add(beatKey);
  }
  const c = T.char;
  const now = performance.now();
  const buffActive = now < T.buffUntil;
  let buffMult = 1;
  if(buffActive){
    if(T.buffType==='score2x') buffMult=2;
    else if(T.buffType==='slash') buffMult=1.8;
    else if(T.buffType==='heal') buffMult=1.5;
  }
  const mult = {PERFECT:1, GREAT:.72, GOOD:.45, MISS:0}[kind];
  const isDrainType = T.stage.type==='survival' || T.stage.type==='endless';
  if(kind==='MISS'){
    T.combo=0; T.miss++;
    T.hp -= (T.stage.rule&&T.stage.rule.missDrain) || 1.6;
    if(T.stage.type==='combo' && T.goal) T.goal.missLeft=Math.max(0,T.goal.missLeft-1);
  }
  else{
    if(kind==='PERFECT') T.perfect++; else if(kind==='GREAT') T.great++; else T.good++;
    T.combo++; T.maxCombo=Math.max(T.maxCombo,T.combo);
    const bonusStat = c.bonus==='cardio' ? S.stats.cardio : (c.bonus==='power' ? S.stats.power : S.stats.flex);
    const exStat = T.ex.group==='心肺' ? S.stats.cardio : (T.ex.group==='力量' ? S.stats.power : S.stats.flex);
    const statBonus = 1 + ((bonusStat+exStat)/2 - 1)*0.09;
    const comboBonus = 1 + Math.min(T.combo,50)*0.02;
    const tolBonus = (buffActive && T.buffType==='heal') ? 1.15 : 1;
    T.score += Math.round(120*mult*comboBonus*statBonus*buffMult*tolBonus);
    T.energy = clamp(T.energy + (kind==='PERFECT'?8:kind==='GREAT'?6:3),0,100);
    const regen = T.stage.type==='survival' ? ((T.stage.rule&&T.stage.rule.hitRegen)||0.5) : 0;
    T.hp -= (kind==='PERFECT'?0.35:0.6) - regen;
    if(T.stage.type==='boss' && T.goal){
      const dmg=Math.round(({PERFECT:300,GREAT:210,GOOD:110}[kind]||0)*buffMult);
      T.goal.bossHp=Math.max(0,T.goal.bossHp-dmg);
    }
    if(T.energy>=100 && !$('btn-ult').disabled) readyUlt();
  }
  T.hp = isDrainType ? Math.max(0,T.hp) : Math.max(1,T.hp);
  updateHP();
  T.judged++;
  $('train-score').textContent=T.score;
  $('train-combo').textContent=T.combo;
  $('ex-progress-text').textContent = T.ex.hold ? `${Math.min(T.judged,T.totalBeats)} / ${T.totalBeats} 拍` : `${Math.min(T.judged,T.totalBeats)} / ${T.totalBeats} 次`;
  $('ex-progress-fill').style.width = clamp(T.judged/T.totalBeats*100,0,100)+'%';
  showJudge(kind);
  SFX[kind]();
  if(kind!=='MISS' && T.combo%5===0 && T.combo>0){
    const line = c.lines[Math.floor(Math.random()*c.lines.length)];
    $('train-speech').textContent = line;
    VOICE.speak(c.id, line, {throttle:5, mood:'cheer'});
  }
  if(window.SweatMulti) SweatMulti.onLocalJudge();
  if(!checkStageGoal() && T.judged >= T.totalBeats) endExercise();
}
function showJudge(kind){
  const el = $('judge-pop');
  const cfg = {PERFECT:['PERFECT!','var(--gold)'],GREAT:['GREAT!','var(--cyan)'],GOOD:['GOOD','var(--mint)'],MISS:['MISS…','var(--red)']}[kind];
  el.textContent=cfg[0]; el.style.color=cfg[1];
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  const img = $('train-char-img');
  if(kind!=='MISS'){ img.classList.remove('bump'); void img.offsetWidth; img.classList.add('bump'); }
}
function readyUlt(){
  $('btn-ult').disabled=false; $('btn-ult').classList.add('ready');
  $('btn-ult').textContent='⚡ 释放必杀 · '+(T.char.ultName.replace('！！',''));
}
function useUlt(){
  if(!T || T.energy<100 || phase!=='exercise') return;
  T.energy=0; T.ultUsed++; T.buffUntil=performance.now()+8000; T.buffType=T.char.ultType;
  $('train-energy-fill').style.width='0%';
  $('btn-ult').disabled=true; $('btn-ult').classList.remove('ready');
  $('btn-ult').textContent='⚡ 必杀充能中';
  if(T.char.ultType==='slash') T.score+=1500;
  if(T.char.ultType==='heal'){ T.hp=T.maxHp; updateHP(); }
  $('train-score').textContent=T.score;
  SFX.ult();
  const fx=$('ult-fx');
  $('ult-text').innerHTML=`${T.char.ultName}<span class="ult-sub">${T.char.ultEn}</span>`;
  fx.classList.remove('show'); void fx.offsetWidth; fx.classList.add('show');
  setTimeout(()=>fx.classList.remove('show'),1950);
  $('train-speech').textContent = T.char.ultName;
  VOICE.speak(T.char.id, T.char.ultName, {priority:true, mood:'ult'});
  unlockAch('ult_user');
}
function manualHit(){
  if(phase!=='exercise' || T.mode!=='manual') return;
  const now=performance.now();
  const gap=(now-T.lastManualAt)/1000;
  if(gap < 0.22) return;
  T.lastManualAt=now;
  const kind = gap < 1.4 ? 'PERFECT' : 'GREAT';
  judge(kind, null);
}

/* ---------------- 摄像头运动能量 ---------------- */
async function startCamera(){
  stopCamera();
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no camera');
  stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:320,height:240}, audio:false});
  video = $('motion-video'); video.srcObject = stream; await video.play();
  sampleCanvas=document.createElement('canvas'); sampleCanvas.width=64; sampleCanvas.height=48;
  sampleCtx=sampleCanvas.getContext('2d',{willReadFrequently:true});
  prevGray=null; baseline=1.0; calibCount=0; motionFrames=0; motionSum=0; liveEnergy=0;
  cameraActive=true;
}
function stopCamera(){
  cameraActive=false;
  if(stream){ stream.getTracks().forEach(t=>t.stop()); stream=null; }
  if(video){ video.srcObject=null; }
}
function sampleMotion(){
  if(!cameraActive || !video || video.readyState<2 || !sampleCtx) return;
  sampleCtx.drawImage(video,0,0,64,48);
  const d = sampleCtx.getImageData(0,0,64,48).data;
  const gray = new Float32Array(64*48);
  for(let i=0,j=0;i<d.length;i+=4,j++) gray[j] = (d[i]*0.299 + d[i+1]*0.587 + d[i+2]*0.114);
  if(!prevGray){ prevGray=gray; return; }
  let sum=0;
  for(let i=0;i<gray.length;i++) sum += Math.abs(gray[i]-prevGray[i]);
  prevGray=gray;
  const diff = sum/gray.length;
  if(calibCount < 14){ calibCount++; baseline = baseline + (diff-baseline)*0.25; }
  else { baseline = baseline*0.999 + Math.min(diff,baseline+1.5)*0.001; }
  motionSum += diff; motionFrames++;
  const thresh = Math.max(2.4, baseline*5.5 + 1.8);
  liveEnergy = clamp((diff - baseline*1.4)/thresh*100,0,100);
  $('motion-meter-fill').style.width = liveEnergy.toFixed(0)+'%';
  if(calibCount>=14 && $('motion-hint').textContent.includes('校准')){
    $('motion-hint').textContent='跟着示范动起来，幅度越大能量越高 · 可按 F 放必杀';
  }
}
function motionBeatJudge(){
  const avg = motionFrames ? motionSum/motionFrames : 0;
  motionSum=0; motionFrames=0;
  if(calibCount<14){ judge('GOOD',T.beatIndex); return; }
  const thresh = Math.max(2.4, baseline*5.5 + 1.8);
  const scoreRatio = avg/thresh;
  const kind = scoreRatio>=1.2 ? 'PERFECT' : scoreRatio>=0.78 ? 'GREAT' : scoreRatio>=0.42 ? 'GOOD' : 'MISS';
  judge(kind,T.beatIndex);
}

/* ---------------- 主循环 ---------------- */
function loop(ts){
  const dt = Math.min(0.05, (ts-lastTs)/1000 || 0);
  lastTs = ts;
  if(phase!=='idle' && phase!=='paused' && T){
    T.elapsed += dt;
    const mm=String(Math.floor(T.elapsed/60)).padStart(2,'0'), ss=String(Math.floor(T.elapsed%60)).padStart(2,'0');
    $('train-time').textContent='⏱ '+mm+':'+ss;
    if(T.timeLeft!==null && (phase==='exercise'||phase==='rest')){
      T.timeLeft=Math.max(0,T.timeLeft-dt);
      if(phase==='exercise') checkStageGoal();
      else updateGoalHUD();
    }
    if(phase==='countdown'){
      T.countDown -= dt;
      $('count-num').textContent = Math.max(1,Math.ceil(T.countDown));
      if(T.countDown<=0){ $('overlay-countdown').classList.remove('show'); startExercise(); }
    } else if(phase==='rest'){
      T.restLeft -= dt;
      $('rest-num').textContent = Math.max(0,Math.ceil(T.restLeft));
      if(T.restLeft<=0){ $('overlay-rest').classList.remove('show'); startExercise(); }
    } else if(phase==='exercise'){
      T.exElapsed += dt;
      const kcalRate = T.ex.met*3.5*(S.weight||60)/200/60; // kcal per second
      T.exKcal += kcalRate*dt;
      $('train-kcal').textContent = (T.kcal+T.exKcal).toFixed(1);
      const beatIdx = Math.floor(T.exElapsed / T.beatSec);
      if(beatIdx !== T.beatIndex){
        if(T.beatIndex>=0 && T.mode==='motion') motionBeatJudge();
        if(T.beatIndex>=0 && T.mode==='rhythm') judge('MISS',T.beatIndex);
        T.beatIndex = beatIdx;
        if(T.mode==='rhythm') SFX.tick();
        if(T.mode!=='manual' && beatIdx>=T.totalBeats && phase==='exercise') endExercise();
      }
      if(T.mode==='motion'){
        motionSampleAcc += dt;
        if(motionSampleAcc>=0.065){ motionSampleAcc=0; sampleMotion(); }
      }
      if(T.mode==='rhythm'){
        const timeToBeat = T.beatSec - (T.exElapsed % T.beatSec);
        const scale = 1 + 1.25*(timeToBeat/T.beatSec);
        $('beat-pulse').style.transform = `scale(${scale.toFixed(3)})`;
        $('beat-pulse').style.opacity = (0.35 + 0.65*(1-timeToBeat/T.beatSec)).toFixed(2);
      }
    }
  }
  drawDemo(ts);
  requestAnimationFrame(loop);
}

/* ---------------- 节奏 / 手动打击 ---------------- */
function rhythmHit(){
  if(phase!=='exercise' || T.mode!=='rhythm') return;
  const nearIdx = Math.round(T.exElapsed / T.beatSec);
  const d = Math.abs(T.exElapsed - nearIdx*T.beatSec);
  const heal = T.buffType==='heal' && performance.now()<T.buffUntil ? 1.25 : 1;
  let kind;
  if(d<=0.11*heal) kind='PERFECT';
  else if(d<=0.21*heal) kind='GREAT';
  else if(d<=0.32*heal) kind='GOOD';
  else kind='MISS';
  judge(kind, nearIdx);
}

/* ---------------- 结算 ---------------- */
function finishTraining(){
  const totalJudged = Math.max(1,T.judged);
  const accuracy = (T.perfect + T.great*0.72 + T.good*0.45)/totalJudged;
  const cleared = T.stage.type==='story' ? true : !!T.stageCleared;
  const rank = !cleared ? 'F' : (accuracy>=0.85 ? 'S' : accuracy>=0.68 ? 'A' : accuracy>=0.45 ? 'B' : 'C');
  const score = T.score;
  const dungeonMult = T.stage.type==='story' ? 1 : 1.3;
  const gainedExp = Math.round((cleared?1:0.35)*(60 + T.perfect*2.5 + T.great*1.4 + Math.min(T.stage.id,5)*15)*dungeonMult);
  const gainedPoints = Math.round(20 + accuracy*25 + (cleared?20:0) + (T.stage.type==='story'?0:15));
  const kcal = T.kcal;
  S.exp += gainedExp;
  S.points += gainedPoints;
  while(S.exp >= expNeed(S.level)){ S.exp -= expNeed(S.level); S.level++; toast('🎉 等级提升！Lv.'+S.level); }
  S.totalKcal += kcal;
  S.sessions += 1;
  const chibiBefore = chibiUnlocked(T.char.id);
  S.affinities[T.char.id] = (S.affinities[T.char.id]||0) + 5;
  T.chibiJustUnlocked = !chibiBefore && chibiUnlocked(T.char.id);
  if(cleared){
    const prev = S.best[T.stage.id];
    if(!prev || score>prev.score) S.best[T.stage.id] = {score,rank};
  }
  if(T.stage.type==='story' && T.stage.id >= S.unlockedStage && T.stage.id < 6){ S.unlockedStage = T.stage.id+1; }
  save();
  if(T.chibiJustUnlocked) toast('🧸 好感度奖励：解锁 '+T.char.name+' 的专属 Q 版形象！');
  unlockAch('first_sweat');
  if(T.maxCombo>=20) unlockAch('combo_20');
  if(T.perfect>=30) unlockAch('perfect_30');
  if(S.totalKcal>=100) unlockAch('kcal_100');
  if(T.stage.id>=3) unlockAch('stage_3');
  if(STAGES.filter(s=>s.type==='story').every(s=>S.best[s.id])) unlockAch('all_stage');
  if(cleared && T.stage.type==='boss') unlockAch('boss_slayer');
  if(cleared && T.stage.type==='endless' && T.score>=3000) unlockAch('endless_3000');
  if(cleared && STAGES.filter(s=>s.type!=='story' && S.best[s.id]).length>=3) unlockAch('dungeon_3');
  if(!cleared) SFX.MISS(); else SFX.win();
  T.finalStats = {rank,score,gainedExp,gainedPoints,kcal,accuracy,cleared};
  updateGoalHUD();
  showResult();
}
function showResult(){
  const r = T.finalStats;
  $('res-rank').textContent = r.rank;
  $('res-title').textContent = T.stage.name + (T.stage.type==='story' ? ' · 训练完成！' : (r.cleared ? ' · 副本通关！' : ' · 挑战失败'));
  $('res-speech').textContent = T.char.win;
  VOICE.speak(T.char.id, T.char.win, {priority:true, mood:'win'});
  $('res-stats').innerHTML = [
    ['总得分',r.score.toLocaleString()],['最大连击',T.maxCombo+' x'],
    ['PERFECT',T.perfect+' 次'],['估算消耗',r.kcal.toFixed(1)+' kcal'],
    ['动作准确率',Math.round(r.accuracy*100)+'%'],['训练时长',Math.floor(T.elapsed/60)+'分'+Math.floor(T.elapsed%60)+'秒'],
    ['判定统计',`P${T.perfect} / G${T.great} / O${T.good} / M${T.miss}`],['释放必杀',T.ultUsed+' 次']
  ].map(([k,v])=>`<div class="rstat"><small>${k}</small><b>${v}</b></div>`).join('');
  const newStage = (T.stage.type==='story' && T.stage.id+1<=5 && S.unlockedStage>=T.stage.id+1 && S.best[T.stage.id+1]===undefined);
  $('res-rewards').innerHTML = `    <span class="tag" style="color:var(--gold);border-color:rgba(255,209,102,.5)">✨ 经验 +${r.gainedExp}${T.stage.type!=='story'?'（含副本 ×1.3）':''}</span>
    <span class="tag" style="color:var(--cyan);border-color:rgba(77,226,255,.5)">⭐ 积分 +${r.gainedPoints}</span>
    <span class="tag" style="color:var(--cyan);border-color:rgba(77,226,255,.5)">💖 ${T.char.name} 好感 +5${T.chibiJustUnlocked?'（达成 '+CHIBI_AFF_REQUIRE+'）':''}</span>
    ${T.chibiJustUnlocked ? `<span class="tag" style="color:var(--mint);border-color:rgba(126,245,208,.6)">🧸 好感度奖励：解锁 ${T.char.name} Q版形象</span>` : ''}
    ${T.failReason ? `<span class="tag" style="color:${r.cleared?'var(--mint)':'var(--red)'};border-color:${r.cleared?'rgba(126,245,208,.5)':'rgba(255,95,110,.5)'}">${T.failReason}</span>` : ''}
    ${newStage ? '<span class="tag" style="color:var(--mint);border-color:rgba(126,245,208,.5)">🔓 解锁新关卡：'+STAGES[T.stage.id].name+'</span>' : ''}
    <span class="tag">⚠️ 卡路里为 MET 估算值，仅供参考</span>`;
  phase='result';
  go('result');
  if(window.SweatMulti) SweatMulti.onLocalFinish();
}

/* ---------------- 图鉴养成 ---------------- */
function renderCodex(){
  const up = $('upgrade-list'); up.innerHTML='';
  [['cardio','心肺耐力','提升开合跳/高抬腿等心肺动作得分与体力'],
   ['power','肌肉力量','提升深蹲/俯卧撑得分与体力上限'],
   ['flex','柔韧核心','提升平板支撑/卷腹得分并减少体力消耗']].forEach(([k,name,desc])=>{
    const lv = S.stats[k], cost = 60 + lv*45;
    const row = document.createElement('div'); row.className='upgrade-row';
    row.innerHTML = `<div><b>${name} <span style="color:var(--cyan)">Lv.${lv}</span></b><small>${desc}</small></div>
      <button class="btn sm ${S.coins>=cost?'':'ghost'}">${S.coins>=cost?`强化 🪙${cost}`:`🛒 充值购买（需 ${cost}）`}</button>`;
    row.querySelector('button').onclick=()=>{
      if(S.coins<cost){ openShop(); return; }
      S.coins-=cost; S.stats[k]++; save(); SFX.PERFECT(); updateHUD(); renderCodex();
      toast('💪 '+name+' 提升至 Lv.'+S.stats[k]);
    };
    up.appendChild(row);
  });
  $('weight-input').value = S.weight||60;
  const al = $('ach-list'); al.innerHTML='';
  ACHIEVEMENTS.forEach(a=>{
    const done = S.achievements.includes(a.id);
    const d=document.createElement('div'); d.className='ach-item'+(done?' done':'');
    d.innerHTML=`<div class="ai">${done?a.icon:'🔒'}</div><div><b>${a.name}</b><small>${a.desc}</small></div>`;
    al.appendChild(d);
  });
  const wall = $('chibi-wall'); wall.innerHTML='';
  const allChars = Object.values(CHARS);
  const unlockedCount = allChars.filter(c=>chibiUnlocked(c.id)).length;
  const sub = $('chibi-wall-sub');
  const ownedCount = allChars.filter(c=>charOwned(c.id)).length;
  if(sub) sub.textContent = `已收集 ${ownedCount}/${allChars.length} · Q版已解锁 ${unlockedCount} · 好感 ${CHIBI_AFF_REQUIRE} 免费解锁或 🪙${CHIBI_EARLY_COST} 提前解锁`;
  allChars.forEach(c=>{
    const owned = charOwned(c.id), aff = chibiAff(c.id), unlocked = chibiUnlocked(c.id);
    const cell=document.createElement('button');
    cell.className='chibi-cell'+(selChar===c.id?' sel':'')+(unlocked?'':' locked')+(owned?'':' gacha-locked');
    const visual = owned ? avatarHTML(c) : `<div class="chibi-lock">${charImgTag(c,'full')}<span class="lock-badge">🎡</span><small>转盘获得</small></div>`;
    cell.innerHTML=`${visual}<b>${c.name}${c.ssr?' ✨SSR':''}</b><small>${!owned?'🎡 转盘限定':unlocked?c.title:'🔒 好感 '+aff+' / '+CHIBI_AFF_REQUIRE}</small>`;
    cell.onclick=()=>{
      SFX.click();
      if(!owned){ renderGacha(); go('gacha'); return; }
      selChar=c.id; renderChars(); go('chars');
    };
    wall.appendChild(cell);
  });
}

/* ---------------- 幸运转盘（积分 / 金币） ---------------- */
const WHEEL_COLORS = ['#ffd166','#a96bff','#ff8a4c','#7ec8ff','#ffd166','#5ce0b8','#ff8ab5','#8ea2ff'];
function wheelGeometry(){
  let acc = 0;
  GACHA_POOL.forEach(p=>{
    p.start = acc;
    p.end = acc + p.weight / GACHA_TOTAL_WEIGHT * 360;
    p.mid = (p.start + p.end) / 2;
    acc = p.end;
  });
}
function pickWeighted(list){
  let r = Math.random() * list.reduce((s,p)=>s+p.weight,0);
  for(const p of list){ r -= p.weight; if(r <= 0) return p; }
  return list[list.length-1];
}
function applyGachaPrize(p){
  const res = { id:p.id, type:p.type, rarity:p.rarity, label:p.label, icon:p.icon, isNew:false, detail:'' };
  if(p.type==='char'){
    const c = CHARS[p.id];
    if(!charOwned(p.id)){
      S.ownedChars.push(p.id); res.isNew = true;
      res.detail = '🎉 限定伙伴「'+c.name+'」加入健身部！';
    } else {
      S.affinities[p.id] = (S.affinities[p.id]||0) + 15;
      S.points += 80;
      res.detail = '已拥有 → 转化为 '+c.name+' 好感 +15 · ⭐积分 +80';
    }
  } else if(p.type==='points'){
    S.points += p.amount; res.detail = '⭐ 积分 +'+p.amount;
  } else if(p.type==='coins'){
    S.coins += p.amount; res.detail = '🪙 金币 +'+p.amount;
  } else if(p.type==='stats'){
    const keys = [['cardio','心肺耐力'],['power','肌肉力量'],['flex','柔韧核心']];
    const [k,label] = keys[Math.floor(Math.random()*keys.length)];
    S.stats[k]++; res.label = label+' +1'; res.detail = '💪 '+label+' 提升至 Lv.'+S.stats[k];
  } else if(p.type==='chibi'){
    const cand = Object.keys(CHARS).filter(id=>charOwned(id) && !chibiUnlocked(id));
    if(cand.length){
      const id = cand[Math.floor(Math.random()*cand.length)];
      S.chibiEarly = S.chibiEarly || [];
      if(!S.chibiEarly.includes(id)) S.chibiEarly.push(id);
      res.label = CHARS[id].name+' Q版券';
      res.detail = '🧸 提前解锁 '+CHARS[id].name+' 的专属 Q 版形象';
    } else {
      S.points += 60; res.detail = '全员 Q 版已解锁 → ⭐ 积分 +60';
    }
  }
  return res;
}
function renderGacha(){
  wheelGeometry();
  $('gacha-points').textContent = S.points;
  $('gacha-coins').textContent = S.coins;
  const wheel = $('gacha-wheel');
  const stops = GACHA_POOL.map((p,i)=>`${WHEEL_COLORS[i]} ${p.start.toFixed(2)}deg ${p.end.toFixed(2)}deg`).join(',');
  wheel.style.background = `conic-gradient(${stops})`;
  wheel.style.transform = `rotate(${wheelAngle}deg)`;
  const labels = $('wheel-labels'); labels.innerHTML='';
  GACHA_POOL.forEach((p,i)=>{
    const el = document.createElement('div');
    el.className = 'wheel-label' + (p.rarity==='SSR'?' ssr':'');
    el.style.transform = `rotate(${p.mid.toFixed(2)}deg) translateY(-112px) rotate(${(-p.mid).toFixed(2)}deg)`;
    el.innerHTML = `<span>${p.icon}</span><b>${p.label}</b>`;
    labels.appendChild(el);
  });
  const pool = $('gacha-pool'); pool.innerHTML='';
  GACHA_CHAR_IDS.forEach(id=>{
    const c = CHARS[id], owned = charOwned(id);
    const item = GACHA_POOL.find(p=>p.id===id);
    const card = document.createElement('div');
    card.className='gacha-char-card'+(c.ssr?' ssr':'');
    card.innerHTML = `${charImgTag(c,'avatar')}
      <div><b>${c.name} <span class="gp-rarity">${c.ssr?'SSR':'SR'}</span></b>
      <small>${c.title}${owned?' · 已拥有':' · 未获得'}</small>
      <small style="color:var(--gold)">概率 ${(item.weight/GACHA_TOTAL_WEIGHT*100).toFixed(1)}%</small></div>`;
    pool.appendChild(card);
  });
  const others = GACHA_POOL.filter(p=>p.type!=='char');
  const other = document.createElement('div'); other.className='gacha-odds';
  other.innerHTML = '<b>其他奖品概率</b><div>' + others.map(p=>`<span>${p.icon} ${p.label} ${(p.weight/GACHA_TOTAL_WEIGHT*100).toFixed(0)}%</span>`).join('') + '</div>';
  pool.appendChild(other);
  const log = $('gacha-log'); log.innerHTML='';
  if(!S.gachaLog.length){ log.innerHTML='<div class="gacha-log-row">暂无抽奖记录</div>'; }
  else S.gachaLog.slice(-8).reverse().forEach(r=>{
    const row = document.createElement('div'); row.className='gacha-log-row';
    row.innerHTML=`<span>${r.time} · ${r.icon} ${r.label}</span><b style="color:${r.rarity==='SSR'?'var(--gold)':'var(--ink)'}">${r.rarity}</b>`;
    log.appendChild(row);
  });
}
function showGachaResult(results){
  const box = $('gacha-result');
  const big = results.find(r=>r.type==='char' && r.isNew);
  if(results.length===1 && big){
    const c = CHARS[big.id];
    box.innerHTML = `<div class="gacha-win-card ${big.rarity}">
      ${charImgTag(c,'full')}
      <div><div class="eyebrow">${big.rarity} · NEW PARTNER</div><h4>🎉 ${c.name}</h4>
      <p>${big.detail}</p><p style="font-size:11px;color:var(--muted)">${c.quote}</p>
      <button class="btn sm" id="btn-gacha-equip">⚡ 让 ${c.name} 出战</button></div></div>`;
    $('btn-gacha-equip').onclick = ()=>{ S.charId=c.id; save(); updateHUD(); SFX.PERFECT(); toast('✨ '+c.name+' 加入出战！'); renderChars(); go('chars'); };
    VOICE.speak(c.id, c.quote, {priority:true, mood:'gacha'});
  } else {
    box.innerHTML = `<div class="gacha-result-list">${results.map(r=>`<div class="gacha-result-row ${r.rarity}">
      <span class="gr-icon">${r.icon}</span><div><b>${r.label}</b><small>${r.detail}</small></div>
      <span class="gr-rarity">${r.rarity}</span></div>`).join('')}</div>`;
  }
}
function rollGacha(mode){
  if(wheelSpinning) return;
  const cost = mode==='points' ? ROLL_POINTS_COST : mode==='five' ? ROLL_FIVE_COST : ROLL_COIN_COST;
  if(mode==='points' && S.points < cost){ SFX.MISS(); toast('⭐ 积分不足：完成训练、打卡或解锁成就可以免费获得积分'); return; }
  if(mode!=='points' && S.coins < cost){ SFX.MISS(); toast('🪙 金币不足：可在右上角 🛒 充值中心购买金币'); return; }
  if(mode==='points') S.points -= cost; else S.coins -= cost;
  const times = mode==='five' ? 5 : 1;
  const results = [];
  for(let i=0;i<times;i++){
    let item = pickWeighted(GACHA_POOL);
    if(mode==='five' && i===times-1 && !results.some(r=>r.type==='char')){
      item = pickWeighted(GACHA_POOL.filter(p=>p.type==='char'));
    }
    results.push(applyGachaPrize(item));
  }
  const time = new Date().toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
  results.forEach(r=>{ S.gachaLog.push({time, icon:r.icon, label:r.label, rarity:r.rarity}); });
  if(S.gachaLog.length > 30) S.gachaLog = S.gachaLog.slice(-30);
  save(); updateHUD();
  const focusRes = results.slice().sort((a,b)=>(b.rarity==='SSR'?3:b.rarity==='SR'?2:1)-(a.rarity==='SSR'?3:a.rarity==='SR'?2:1))[0];
  const focus = GACHA_POOL.find(p=>p.id===focusRes.id) || GACHA_POOL[0];
  const jitter = (Math.random()-0.5) * Math.min(16,(focus.end-focus.mid)*0.7);
  wheelAngle += 360*4 + ((360 - focus.mid + jitter) % 360 + 360) % 360;
  wheelSpinning = true;
  $('gacha-wheel').style.transition = 'transform 3.2s cubic-bezier(.14,.82,.18,1)';
  $('gacha-wheel').style.transform = `rotate(${wheelAngle}deg)`;
  SFX.tick();
  setTimeout(()=>{
    wheelSpinning = false;
    showGachaResult(results);
    renderGacha();
    if(results.some(r=>r.type==='char' && r.isNew)) SFX.win(); else SFX.PERFECT();
    const newChar = results.find(r=>r.type==='char' && r.isNew);
    if(newChar) toast('🎡 恭喜抽中限定伙伴：'+CHARS[newChar.id].name+'！');
  }, 3250);
}

/* ---------------- 动作示范 Canvas ---------------- */
const canvas = $('demo-canvas'), ctx = canvas.getContext('2d');
function drawDemo(ts){
  if(!ctx) return;
  const W=canvas.width,H=canvas.height;
  ctx.clearRect(0,0,W,H);
  // 背景装饰
  const c = T ? T.char : (CHARS[S.charId]||CHARS.harune);
  const g = ctx.createRadialGradient(W/2,H*0.6,10,W/2,H*0.6,W*0.6);
  g.addColorStop(0,c.glow.replace(/[\d.]+\)$/,'0.22)')); g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(255,255,255,.08)'; ctx.lineWidth=2;
  for(let i=0;i<5;i++){ ctx.beginPath(); ctx.moveTo(0,H-60+i*18); ctx.lineTo(W,H-60+i*18); ctx.stroke(); }
  // 地面阴影
  ctx.fillStyle='rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(W/2,H-50,78,13,0,0,7); ctx.fill();

  const ex = (phase==='exercise'||phase==='paused') && T ? T.ex : EXERCISES.jumping_jack;
  const beatSec = (phase==='exercise'||phase==='paused') && T ? T.beatSec : 0.58;
  const p = (ts/1000 % beatSec)/beatSec * Math.PI*2;
  const k = (ts/1000)*2.2;
  const cx=W/2, ground=H-58;
  const male=!!c.male, torsoW=male?82:72;
  let head={x:cx,y:120}, neck={x:cx,y:180}, hip={x:cx,y:290};
  let shL={x:cx-38,y:190}, shR={x:cx+38,y:190};
  let elL={x:cx-66,y:240}, elR={x:cx+66,y:240};
  let haL={x:cx-80,y:290}, haR={x:cx+80,y:290};
  let knL={x:cx-26,y:350}, knR={x:cx+26,y:350};
  let ftL={x:cx-28,y:ground}, ftR={x:cx+28,y:ground};
  let tilt=0, face='happy', side=false;

  if(ex.id==='jumping_jack'){
    const t=(1-Math.cos(p))/2;
    head.y=120-t*24; neck.y=180-t*24; hip.y=290-t*24;
    shL.y=190-t*24; shR.y=190-t*24;
    const spread=t*78, up=t*100;
    elL={x:cx-38-spread*0.55,y:245-up*0.55}; haL={x:cx-40-spread*0.95,y:290-up};
    elR={x:cx+38+spread*0.55,y:245-up*0.55}; haR={x:cx+40+spread*0.95,y:290-up};
    knL={x:cx-26-spread*0.45,y:350-t*10}; ftL={x:cx-28-spread,y:ground-t*18};
    knR={x:cx+26+spread*0.45,y:350-t*10}; ftR={x:cx+28+spread,y:ground-t*18};
  } else if(ex.id==='squat'){
    const t=(1-Math.cos(p))/2;
    hip.y=290+t*68; neck.y=180+t*58; head.y=120+t*58;
    tilt=0.14+t*0.22;
    shL={x:cx-38,y:190+t*58}; shR={x:cx+38,y:190+t*58};
    elL={x:cx-60,y:215+t*40}; elR={x:cx+60,y:215+t*40};
    haL={x:cx-72,y:200+t*34}; haR={x:cx+72,y:200+t*34};
    knL={x:cx-46-t*16,y:338+t*8}; knR={x:cx+46+t*16,y:338+t*8};
    ftL={x:cx-38,y:ground}; ftR={x:cx+38,y:ground};
  } else if(ex.id==='high_knees'){
    const s=Math.sin(p), l=Math.max(0,s), r=Math.max(0,-s);
    const bob=Math.abs(s)*10;
    head.y=120-bob; neck.y=180-bob; hip.y=285-bob; shL.y=190-bob; shR.y=190-bob;
    knL={x:cx-24+l*10,y:350-l*105}; ftL={x:cx-30+l*22,y:ground-l*140};
    knR={x:cx+24-r*10,y:350-r*105}; ftR={x:cx+30-r*22,y:ground-r*140};
    elL={x:cx-62-s*22,y:240+s*26}; haL={x:cx-56-s*34,y:205+s*44};
    elR={x:cx+62-s*22,y:240-s*26}; haR={x:cx+56-s*34,y:205-s*44};
  } else if(ex.id==='pushup'){
    side=true; face='focus';
    const t=(1-Math.cos(p))/2;
    hip={x:cx-30,y:295+t*38}; neck={x:cx+110,y:230+t*42}; head={x:cx+145,y:195+t*42};
    shL={x:cx+92,y:240+t*42}; shR={x:cx+92,y:246+t*42};
    elL={x:cx+82,y:295+t*22}; haL={x:cx+96,y:ground};
    elR={x:cx+88,y:300+t*20}; haR={x:cx+108,y:ground};
    knL={x:cx-105,y:335}; ftL={x:cx-155,y:ground};
    knR={x:cx-100,y:342}; ftR={x:cx-148,y:ground};
  } else if(ex.id==='plank'){
    side=true; face='focus';
    const t=Math.sin(p)*4;
    hip={x:cx-20,y:295+t}; neck={x:cx+108,y:238+t}; head={x:cx+140,y:206+t};
    shL={x:cx+92,y:245+t}; shR={x:cx+92,y:250+t};
    elL={x:cx+92,y:300}; haL={x:cx+108,y:ground};
    elR={x:cx+96,y:302}; haR={x:cx+116,y:ground};
    knL={x:cx-105,y:330}; ftL={x:cx-155,y:ground};
    knR={x:cx-102,y:338}; ftR={x:cx-150,y:ground};
  } else if(ex.id==='crunch'){
    side=true;
    const t=(1-Math.cos(p))/2;
    hip={x:cx-30,y:350}; knL={x:cx+55,y:300}; ftL={x:cx+100,y:ground};
    knR={x:cx+58,y:308}; ftR={x:cx+102,y:ground};
    neck={x:cx-40-t*65,y:345-t*85}; head={x:cx-72-t*68,y:310-t*90};
    shL={x:cx-36-t*60,y:340-t*75}; shR={x:cx-30-t*58,y:345-t*75};
    elL={x:cx-48-t*40,y:300-t*55}; haL={x:cx-36-t*35,y:265-t*60};
    elR={x:cx-42-t*38,y:305-t*55}; haR={x:cx-30-t*33,y:270-t*60};
  }

  // 绘制身体（先腿后身再手臂）
  ctx.lineCap='round'; ctx.lineJoin='round';
  const limb = '#2b2f5e', shoe = c.color, skin='#ffe2d2';
  function seg(a,b,w,col){ ctx.strokeStyle=col; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); }
  seg(hip,knL,22,limb); seg(knL,ftL,20,limb); seg(hip,knR,22,limb); seg(knR,ftR,20,limb);
  // 鞋
  ctx.fillStyle=shoe;
  [[ftL,-1],[ftR,1]].forEach(([f,d])=>{ ctx.beginPath(); ctx.ellipse(f.x+d*8,f.y+3,20,10,0,0,7); ctx.fill(); });
  // 躯干
  ctx.save();
  ctx.translate(neck.x,neck.y);
  ctx.rotate(tilt);
  ctx.fillStyle=c.color;
  ctx.beginPath();
  if(ctx.roundRect) ctx.roundRect(-torsoW/2,0,torsoW,Math.max(30,hip.y-neck.y),18);
  else ctx.rect(-torsoW/2,0,torsoW,Math.max(30,hip.y-neck.y));
  ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.85)';
  ctx.fillRect(-8,6,16,Math.max(18,hip.y-neck.y-14));
  ctx.restore();
  // 手臂
  seg(shL,elL,16,limb); seg(elL,haL,14,skin); seg(shR,elR,16,limb); seg(elR,haR,14,skin);
  ctx.fillStyle=skin; [haL,haR].forEach(h=>{ ctx.beginPath(); ctx.arc(h.x,h.y,9,0,7); ctx.fill(); });
  // 后发
  ctx.fillStyle=c.color;
  if(c.hair==='spiky'){
    ctx.beginPath(); ctx.moveTo(head.x-44,head.y+2); ctx.lineTo(head.x-54,head.y-40);
    ctx.lineTo(head.x-32,head.y-28); ctx.lineTo(head.x-20,head.y-64);
    ctx.lineTo(head.x-2,head.y-36); ctx.lineTo(head.x+16,head.y-66);
    ctx.lineTo(head.x+30,head.y-32); ctx.lineTo(head.x+52,head.y-44);
    ctx.lineTo(head.x+44,head.y+2); ctx.closePath(); ctx.fill();
  } else if(c.hair==='layer'){
    ctx.beginPath(); ctx.arc(head.x,head.y-8,46,Math.PI,Math.PI*2);
    ctx.lineTo(head.x+46,head.y+22); ctx.lineTo(head.x+30,head.y+4);
    ctx.lineTo(head.x+10,head.y+20); ctx.lineTo(head.x-12,head.y+4);
    ctx.lineTo(head.x-32,head.y+18); ctx.lineTo(head.x-46,head.y+8); ctx.closePath(); ctx.fill();
  } else if(c.hair==='goth'){
    ctx.beginPath(); ctx.moveTo(head.x-42,head.y-12);
    ctx.bezierCurveTo(head.x-74,head.y+35,head.x-64,head.y+120,head.x-44,head.y+150);
    ctx.lineTo(head.x+44,head.y+150);
    ctx.bezierCurveTo(head.x+64,head.y+120,head.x+74,head.y+35,head.x+42,head.y-12); ctx.fill();
  } else if(c.hair==='bob'){
    ctx.beginPath(); ctx.arc(head.x,head.y-6,48,Math.PI,Math.PI*2);
    ctx.lineTo(head.x+50,head.y+28); ctx.quadraticCurveTo(head.x+36,head.y+40,head.x+26,head.y+24);
    ctx.lineTo(head.x-26,head.y+24); ctx.quadraticCurveTo(head.x-36,head.y+40,head.x-50,head.y+28); ctx.closePath(); ctx.fill();
  } else if(c.hair==='topknot'){
    ctx.beginPath(); ctx.moveTo(head.x-36,head.y+4);
    ctx.bezierCurveTo(head.x-56,head.y+40,head.x-52,head.y+96,head.x-38,head.y+118);
    ctx.lineTo(head.x+38,head.y+118);
    ctx.bezierCurveTo(head.x+52,head.y+96,head.x+56,head.y+40,head.x+36,head.y+4); ctx.fill();
    ctx.beginPath(); ctx.arc(head.x,head.y-62,18,0,7); ctx.fill();
    ctx.strokeStyle=c.pin||'#7fe8b8'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(head.x-26,head.y-62); ctx.lineTo(head.x+26,head.y-62); ctx.stroke();
  } else if(c.hair==='wave'){
    ctx.beginPath(); ctx.arc(head.x,head.y-8,48,Math.PI,Math.PI*2);
    ctx.bezierCurveTo(head.x+62,head.y+6,head.x+56,head.y+36,head.x+38,head.y+30);
    ctx.quadraticCurveTo(head.x+44,head.y+12,head.x+30,head.y+8);
    ctx.lineTo(head.x-30,head.y+8);
    ctx.quadraticCurveTo(head.x-44,head.y+12,head.x-38,head.y+30);
    ctx.bezierCurveTo(head.x-56,head.y+36,head.x-62,head.y+6,head.x-48,head.y-8); ctx.fill();
  } else if(c.hair==='dark_curl'){
    ctx.beginPath(); ctx.moveTo(head.x-42,head.y-10);
    ctx.bezierCurveTo(head.x-82,head.y+30,head.x-52,head.y+80,head.x-60,head.y+130);
    ctx.bezierCurveTo(head.x-46,head.y+112,head.x-44,head.y+142,head.x-30,head.y+150);
    ctx.lineTo(head.x+30,head.y+150);
    ctx.bezierCurveTo(head.x+44,head.y+142,head.x+46,head.y+112,head.x+60,head.y+130);
    ctx.bezierCurveTo(head.x+52,head.y+80,head.x+82,head.y+30,head.x+42,head.y-10); ctx.fill();
  } else if(c.hair==='veil'||c.hair==='miko'){
    ctx.beginPath(); ctx.moveTo(head.x-40,head.y-10);
    ctx.bezierCurveTo(head.x-62,head.y+40,head.x-58,head.y+110,head.x-42,head.y+136);
    ctx.lineTo(head.x+42,head.y+136);
    ctx.bezierCurveTo(head.x+58,head.y+110,head.x+62,head.y+40,head.x+40,head.y-10); ctx.fill();
    if(c.hair==='miko'){
      [-1,1].forEach(d=>{
        for(let i=0;i<4;i++){ ctx.beginPath(); ctx.arc(head.x+d*(46+i*3),head.y+30+i*22,11-i*1.2,0,7); ctx.fill(); }
        ctx.strokeStyle=c.clip||'#ff5b4d'; ctx.lineWidth=3;
        ctx.beginPath(); ctx.moveTo(head.x+d*50,head.y+28); ctx.lineTo(head.x+d*58,head.y+108); ctx.stroke();
      });
    }
  } else if(c.hair==='princess_braid'){
    ctx.beginPath(); ctx.moveTo(head.x-42,head.y-10);
    ctx.bezierCurveTo(head.x-76,head.y+34,head.x-66,head.y+116,head.x-44,head.y+140);
    ctx.lineTo(head.x+44,head.y+140);
    ctx.bezierCurveTo(head.x+66,head.y+116,head.x+76,head.y+34,head.x+42,head.y-10); ctx.fill();
    [-1,1].forEach(d=>{
      for(let i=0;i<5;i++){
        ctx.beginPath(); ctx.arc(head.x+d*(46+i*1.5),head.y+18+i*20,9-i*0.7,0,7); ctx.fill();
      }
      ctx.strokeStyle=c.clip||'#ffd166'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(head.x+d*46,head.y+112); ctx.lineTo(head.x+d*52,head.y+126); ctx.stroke();
      ctx.strokeStyle=c.color;
    });
  } else if(c.hair==='princess_rose'){
    ctx.beginPath(); ctx.moveTo(head.x-42,head.y-12);
    ctx.bezierCurveTo(head.x-80,head.y+22,head.x-52,head.y+66,head.x-58,head.y+124);
    ctx.bezierCurveTo(head.x-44,head.y+106,head.x-42,head.y+136,head.x-28,head.y+144);
    ctx.lineTo(head.x+28,head.y+144);
    ctx.bezierCurveTo(head.x+42,head.y+136,head.x+44,head.y+106,head.x+58,head.y+124);
    ctx.bezierCurveTo(head.x+52,head.y+66,head.x+80,head.y+22,head.x+42,head.y-12); ctx.fill();
  } else if(c.hair==='prince_ice'){
    ctx.beginPath(); ctx.moveTo(head.x-38,head.y-12);
    ctx.bezierCurveTo(head.x-60,head.y+28,head.x-54,head.y+92,head.x-36,head.y+114);
    ctx.lineTo(head.x+36,head.y+114);
    ctx.bezierCurveTo(head.x+54,head.y+92,head.x+60,head.y+28,head.x+38,head.y-12); ctx.fill();
    ctx.beginPath(); ctx.moveTo(head.x+22,head.y-46);
    ctx.bezierCurveTo(head.x+74,head.y-26,head.x+80,head.y+40,head.x+56,head.y+78);
    ctx.bezierCurveTo(head.x+60,head.y+34,head.x+40,head.y+4,head.x+22,head.y-10); ctx.fill();
  } else if(c.hair==='prince_sun'){
    ctx.beginPath(); ctx.moveTo(head.x-44,head.y+4); ctx.lineTo(head.x-52,head.y-36);
    ctx.lineTo(head.x-30,head.y-26); ctx.lineTo(head.x-14,head.y-56);
    ctx.lineTo(head.x+4,head.y-34); ctx.lineTo(head.x+24,head.y-56);
    ctx.lineTo(head.x+34,head.y-28); ctx.lineTo(head.x+52,head.y-36);
    ctx.lineTo(head.x+44,head.y+4); ctx.closePath(); ctx.fill();
  } else if(c.hair==='long'){
    ctx.beginPath(); ctx.moveTo(head.x-40,head.y-10); ctx.bezierCurveTo(head.x-70,head.y+30,head.x-60,head.y+110,head.x-42,head.y+130);
    ctx.lineTo(head.x+42,head.y+130); ctx.bezierCurveTo(head.x+60,head.y+110,head.x+70,head.y+30,head.x+40,head.y-10); ctx.fill();
  } else if(c.hair==='pony'){
    ctx.beginPath(); ctx.moveTo(head.x+24,head.y-42); ctx.bezierCurveTo(head.x+85,head.y-20+Math.sin(k)*8,head.x+92,head.y+55,head.x+62,head.y+95);
    ctx.bezierCurveTo(head.x+70,head.y+45,head.x+45,head.y+10,head.x+24,head.y-5); ctx.fill();
  } else {
    [-1,1].forEach(d=>{
      ctx.beginPath(); ctx.moveTo(head.x+d*38,head.y-35);
      ctx.bezierCurveTo(head.x+d*92,head.y-20+Math.sin(k+d)*10,head.x+d*100,head.y+62,head.x+d*68,head.y+92);
      ctx.bezierCurveTo(head.x+d*72,head.y+36,head.x+d*52,head.y+4,head.x+d*36,head.y-6); ctx.fill();
    });
  }
  // 头
  ctx.fillStyle=skin; ctx.beginPath(); ctx.arc(head.x,head.y,44,0,7); ctx.fill();
  // 刘海
  ctx.fillStyle=c.color; ctx.beginPath(); ctx.arc(head.x,head.y-6,46,Math.PI*1.05,Math.PI*1.95);
  ctx.lineTo(head.x+42,head.y+8); ctx.quadraticCurveTo(head.x+24,head.y-18,head.x+10,head.y+4);
  ctx.quadraticCurveTo(head.x-2,head.y-20,head.x-18,head.y+6);
  ctx.quadraticCurveTo(head.x-32,head.y-14,head.x-42,head.y+8); ctx.closePath(); ctx.fill();
  if(c.hair==='layer'||c.hair==='bob'||c.hair==='goth'||c.hair==='dark_curl'){
    ctx.fillStyle=c.streak||'#7ee8ff';
    ctx.beginPath(); ctx.moveTo(head.x+6,head.y-46); ctx.lineTo(head.x+24,head.y-38);
    ctx.lineTo(head.x+18,head.y+2); ctx.lineTo(head.x+6,head.y-2); ctx.closePath(); ctx.fill();
  }
  // 发带与专属配饰
  if(!c.noBand){
    ctx.strokeStyle=c.band||'#fff'; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(head.x,head.y-8,43,Math.PI*1.18,Math.PI*1.82); ctx.stroke();
  }
  if(c.hair==='dark_curl'){
    const rx=head.x+32, ry=head.y-30;
    ctx.fillStyle=c.clip||'#ff6b9d';
    for(let i=0;i<5;i++){ const a=i*Math.PI*2/5; ctx.beginPath(); ctx.arc(rx+Math.cos(a)*6,ry+Math.sin(a)*6,5.5,0,7); ctx.fill(); }
    ctx.fillStyle='#5b0d2b'; ctx.beginPath(); ctx.arc(rx,ry,3,0,7); ctx.fill();
    ctx.fillStyle=c.clip||'#ff6b9d';
    ctx.beginPath(); ctx.moveTo(head.x-40,head.y-28); ctx.lineTo(head.x-52,head.y-38);
    ctx.lineTo(head.x-48,head.y-24); ctx.lineTo(head.x-36,head.y-22); ctx.closePath(); ctx.fill();
  } else if(c.hair==='veil'){
    ctx.fillStyle='#f4f2ff';
    ctx.beginPath(); ctx.moveTo(head.x-52,head.y+58);
    ctx.quadraticCurveTo(head.x-54,head.y-64,head.x,head.y-64);
    ctx.quadraticCurveTo(head.x+54,head.y-64,head.x+52,head.y+58);
    ctx.lineTo(head.x+38,head.y+52);
    ctx.quadraticCurveTo(head.x+40,head.y-40,head.x,head.y-42);
    ctx.quadraticCurveTo(head.x-40,head.y-40,head.x-38,head.y+52); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#dde5ff'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(head.x+34,head.y-20); ctx.lineTo(head.x+34,head.y-2);
    ctx.moveTo(head.x+27,head.y-14); ctx.lineTo(head.x+41,head.y-14); ctx.stroke();
  } else if(c.hair==='miko'){
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(head.x+42,head.y-24,12,9,-0.2,0,7); ctx.fill();
    ctx.fillStyle=c.color;
    ctx.beginPath(); ctx.moveTo(head.x+33,head.y-30); ctx.lineTo(head.x+36,head.y-41); ctx.lineTo(head.x+40,head.y-30);
    ctx.moveTo(head.x+46,head.y-29); ctx.lineTo(head.x+52,head.y-40); ctx.lineTo(head.x+53,head.y-27); ctx.fill();
    ctx.fillStyle='#fff5e8'; ctx.fillRect(head.x-6,head.y-38,12,22);
    ctx.fillStyle=c.color; ctx.fillRect(head.x-3,head.y-34,6,14);
  } else if(c.hair==='goth'){
    ctx.strokeStyle=c.clip||'#e6d2ff'; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.arc(head.x-32,head.y-28,7,Math.PI*0.35,Math.PI*1.75); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(head.x-32,head.y-38); ctx.lineTo(head.x-32,head.y-18);
    ctx.moveTo(head.x-38,head.y-31); ctx.lineTo(head.x-26,head.y-31); ctx.stroke();
  } else if(c.hair==='bob'){
    ctx.fillStyle='rgba(138,255,214,.28)'; ctx.strokeStyle=c.visor||'#8affd6'; ctx.lineWidth=2.5;
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(head.x-34,head.y-25,68,16,7);
    else ctx.rect(head.x-34,head.y-25,68,16);
    ctx.fill(); ctx.stroke();
  } else if(c.hair==='princess_braid'){
    ctx.strokeStyle='#e8f4ff'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(head.x,head.y-18,40,Math.PI*1.18,Math.PI*1.82); ctx.stroke();
    const sx=head.x, sy=head.y-58;
    ctx.fillStyle=c.clip||'#ffd166'; ctx.beginPath();
    for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?5:12;
      const px=sx+Math.cos(a)*r, py=sy+Math.sin(a)*r;
      if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); }
    ctx.closePath(); ctx.fill();
    [-26,26].forEach(dx=>{ ctx.fillStyle='#e8f4ff'; ctx.beginPath(); ctx.arc(head.x+dx,head.y-48,3.2,0,7); ctx.fill(); });
  } else if(c.hair==='princess_rose'){
    const petal=c.clip||'#ff5d8f';
    for(let i=-2;i<=2;i++){
      const a=Math.PI*1.5+i*0.34, rx=head.x+Math.cos(a)*44, ry=head.y+Math.sin(a)*44;
      ctx.fillStyle=petal;
      for(let j=0;j<5;j++){ const aa=j*Math.PI*2/5; ctx.beginPath(); ctx.arc(rx+Math.cos(aa)*5,ry+Math.sin(aa)*5,4.5,0,7); ctx.fill(); }
      ctx.fillStyle='#ffe3ec'; ctx.beginPath(); ctx.arc(rx,ry,3,0,7); ctx.fill();
    }
  } else if(c.hair==='prince_ice'){
    ctx.fillStyle=c.clip||'#d8f4ff';
    [-24,0,24].forEach((dx,i)=>{
      const h=i===1?24:16, cy=head.y-46-h/2;
      ctx.beginPath(); ctx.moveTo(head.x+dx-8,cy+h/2); ctx.lineTo(head.x+dx,cy-h/2);
      ctx.lineTo(head.x+dx+8,cy+h/2); ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle='#7ec8ff'; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.arc(head.x,head.y-18,40,Math.PI*1.2,Math.PI*1.8); ctx.stroke();
  } else if(c.hair==='prince_sun'){
    const sx=head.x, sy=head.y-50;
    ctx.strokeStyle=c.clip||'#ffb830'; ctx.lineWidth=2.5;
    for(let i=0;i<10;i++){ const a=i*Math.PI/5;
      ctx.beginPath(); ctx.moveTo(sx+Math.cos(a)*11,sy+Math.sin(a)*11);
      ctx.lineTo(sx+Math.cos(a)*16,sy+Math.sin(a)*16); ctx.stroke(); }
    ctx.fillStyle='#ffd166'; ctx.beginPath(); ctx.arc(sx,sy,9,0,7); ctx.fill();
    ctx.strokeStyle='#fff3c4'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(head.x,head.y-16,41,Math.PI*1.18,Math.PI*1.82); ctx.stroke();
  } else if(c.brooch){
    const bx=neck.x+torsoW/2-14, by=neck.y+36;
    ctx.fillStyle=c.brooch;
    for(let i=0;i<5;i++){ const a=i*Math.PI*2/5; ctx.beginPath(); ctx.arc(bx+Math.cos(a)*6,by+Math.sin(a)*6,5,0,7); ctx.fill(); }
    ctx.fillStyle='#ffd36b'; ctx.beginPath(); ctx.arc(bx,by,3.5,0,7); ctx.fill();
  }
  // 眼睛 & 腮红
  const exOff = side ? 12 : 0;
  [-1,1].forEach(d=>{
    const exX=head.x+d*18+exOff, ey=head.y+8;
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(exX,ey,male?8:9,male?9:11,0,0,7); ctx.fill();
    ctx.fillStyle=c.color; ctx.beginPath(); ctx.ellipse(exX+1,ey+1,male?4.8:5.5,male?6:7,0,0,7); ctx.fill();
    ctx.fillStyle='#181433'; ctx.beginPath(); ctx.arc(exX+1,ey+1,3.2,0,7); ctx.fill();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(exX-2,ey-3,2.2,0,7); ctx.fill();
  });
  if(!male){
    ctx.fillStyle='rgba(255,110,150,.35)';
    [-1,1].forEach(d=>{ ctx.beginPath(); ctx.ellipse(head.x+d*27+exOff,head.y+22,7,4,0,0,7); ctx.fill(); });
  }
  ctx.strokeStyle='#b95870'; ctx.lineWidth=2.5; ctx.beginPath();
  if(face==='focus'){ ctx.moveTo(head.x+2+exOff,head.y+27); ctx.lineTo(head.x+14+exOff,head.y+27); }
  else ctx.arc(head.x+6+exOff,head.y+24,8,0.15,Math.PI-0.15);
  ctx.stroke();
  // 动作文字水印
  ctx.fillStyle='rgba(255,255,255,.12)'; ctx.font='900 54px sans-serif'; ctx.textAlign='right';
  ctx.fillText(String(T && phase==='exercise' ? Math.min(T.judged,T.totalBeats) : 0).padStart(2,'0'), W-20, 70);
}

/* ---------------- 事件绑定 ---------------- */
$('btn-start').onclick = ()=>{ VOICE.stop(); SFX.click(); go('map'); };
$('btn-chars').onclick = ()=>{ VOICE.stop(); SFX.click(); selChar=S.charId; renderChars(); go('chars'); };
$('btn-codex').onclick = ()=>{ VOICE.stop(); SFX.click(); S.previousScreen='title'; renderCodex(); go('codex'); };
$('btn-gacha').onclick = ()=>{ VOICE.stop(); SFX.click(); renderGacha(); go('gacha'); };
$('btn-gacha-back').onclick = ()=>{ VOICE.stop(); SFX.click(); go('title'); };
$('btn-wheel-spin').onclick = ()=>rollGacha('points');
$('btn-roll-points').onclick = ()=>rollGacha('points');
$('btn-roll-coin').onclick = ()=>rollGacha('coin');
$('btn-roll-five').onclick = ()=>rollGacha('five');
$('btn-char-back').onclick = ()=>{ VOICE.stop(); SFX.click(); go('title'); };
$('btn-map-back').onclick = ()=>{ VOICE.stop(); SFX.click(); stopCamera(); go('title'); };
$('btn-map-char').onclick = ()=>{ VOICE.stop(); SFX.click(); selChar=S.charId; renderChars(); go('chars'); };
$('btn-map-codex').onclick = ()=>{ VOICE.stop(); SFX.click(); S.previousScreen='map'; renderCodex(); go('codex'); };
$('btn-codex-back').onclick = ()=>{ VOICE.stop(); SFX.click(); go(S.previousScreen||'title'); };
$('sfx-toggle').onclick = ()=>{ S.sfx=!S.sfx; save(); updateHUD(); if(S.sfx) SFX.click(); };
$('voice-toggle').onclick = ()=>{ S.voice=!S.voice; save(); updateHUD(); SFX.click(); if(!S.voice) VOICE.stop(); else VOICE.speak(S.charId, CHARS[S.charId].quote, {priority:true, mood:'quote'}); toast(S.voice?'🎙 角色台词语音已开启':'🙊 角色台词语音已静音'); };
$('btn-title-voice').onclick = ()=>{ SFX.click(); VOICE.speak(S.charId, CHARS[S.charId].quote, {priority:true, mood:'quote'}); };
$('voice-bubble-close').onclick = ()=>{ VOICE.stop(); };
$('btn-voices').onclick = openVoiceGallery;
$('btn-voices-close').onclick = closeVoiceGallery;
$('overlay-voices').onclick = e=>{ if(e.target.id==='overlay-voices') closeVoiceGallery(); };

$('btn-story-next').onclick = ()=>{ SFX.click(); T.storyIdx++; if(T.storyIdx>=T.story.length) finishStory(); else showStoryLine(); };
$('overlay-story').onclick = e=>{ if(e.target.id==='overlay-story') $('btn-story-next').click(); };
$('btn-mode-go').onclick = ()=>{ SFX.click(); startTrainingWithMode(); };
$('btn-hit').onclick = rhythmHit;
$('btn-endless-stop').onclick = ()=>{
  if(!T || T.stage.type!=='endless' || phase!=='exercise') return;
  SFX.click(); T.kcal+=T.exKcal; T.exKcal=0;
  const r=T.stage.rule||{};
  T.stageCleared=T.score>=(r.targetScore||3000);
  T.failReason='🏁 手动结算 · 得分 '+T.score.toLocaleString()+(T.stageCleared?'（目标达成！）':'（未达 3000 分）');
  stopCamera(); finishTraining();
};
$('btn-count').onclick = manualHit;
$('btn-ult').onclick = useUlt;
$('btn-skip-rest').onclick = skipRest;
$('btn-pause').onclick = ()=>{
  if(phase==='idle'||phase==='result'||phase==='paused') return;
  VOICE.stop(); pausedFrom=phase; phase='paused'; $('overlay-pause').classList.add('show'); SFX.click();
};
$('btn-resume').onclick = ()=>{ phase=pausedFrom; $('overlay-pause').classList.remove('show'); SFX.click(); };
$('btn-pause-quit').onclick = ()=>{ VOICE.stop(); $('overlay-pause').classList.remove('show'); stopCamera(); if(window.SweatMulti) SweatMulti.onLocalLeave(); phase='idle'; go('map'); renderMap(); };
$('btn-quit').onclick = ()=>{
  if(phase==='idle'||phase==='result') return;
  if(confirm('确定结束本次训练吗？当前进度不会计入奖励。')){
    stopCamera(); $('overlay-rest').classList.remove('show'); $('overlay-countdown').classList.remove('show');
    $('overlay-story').classList.remove('show'); $('overlay-mode').classList.remove('show');
    if(window.SweatMulti) SweatMulti.onLocalLeave();
    phase='idle'; go('map'); renderMap();
  }
};
$('btn-res-again').onclick = ()=>{
  if(window.SweatMulti && SweatMulti.onReplay && SweatMulti.onReplay()) return;
  SFX.click(); prepTraining(T.stage);
};
$('btn-res-map').onclick = ()=>{ SFX.click(); renderMap(); go('map'); };
$('btn-res-codex').onclick = ()=>{ SFX.click(); renderCodex(); S.previousScreen='result'; go('codex'); };
$('weight-input').onchange = e=>{ S.weight=clamp(Number(e.target.value)||60,30,160); save(); toast('体重已更新为 '+S.weight+' kg'); };

document.addEventListener('keydown', e=>{
  if((e.code==='Space'||e.code==='Enter') && phase==='exercise'){
    e.preventDefault();
    if(T.mode==='rhythm') rhythmHit();
    else if(T.mode==='manual') manualHit();
  }
  if(e.code==='KeyF' && phase==='exercise'){ e.preventDefault(); useUlt(); }
  if(e.code==='Escape' && $('overlay-voices').classList.contains('show')){ closeVoiceGallery(); return; }
  if(e.code==='Escape' && $('overlay-shop').classList.contains('show')){ closeShop(); return; }
  if(e.code==='Escape' && (phase==='exercise'||phase==='rest'||phase==='countdown')) $('btn-pause').click();
});
document.addEventListener('pointerdown', e=>{
  if(phase==='exercise' && T.mode==='rhythm' && !e.target.closest('button')) rhythmHit();
});

/* ---------------- 安装为桌面应用（PWA，浏览器支持时显示安装按钮） ---------------- */
let installPrompt = null;
const installBtn = $('btn-install');
window.addEventListener('beforeinstallprompt', e=>{
  e.preventDefault();
  installPrompt = e;
  if(installBtn) installBtn.hidden = false;
});
window.addEventListener('appinstalled', ()=>{
  installPrompt = null;
  if(installBtn) installBtn.hidden = true;
  toast('📲 已安装：之后可从桌面图标直接启动，离线也能打开');
});
if(installBtn) installBtn.onclick = async ()=>{
  SFX.click();
  if(!installPrompt){
    toast('当前浏览器未弹出安装入口：可在浏览器菜单里选择「安装应用 / 添加到主屏幕」');
    return;
  }
  installPrompt.prompt();
  try{ await installPrompt.userChoice; }catch(e){}
  installPrompt = null;
  installBtn.hidden = true;
};

/* ---------------- 对外接口（多人联机模块） ---------------- */
window.SweatGame = {
  CHARS, STAGES, STAGE_TYPES, EXERCISES, MODES, ACHIEVEMENTS, SFX, VOICE, VOICE_PROFILES, VOICE_ARCHETYPES, VOICE_MOODS, VOICE_TIMBRE_BIAS, VOICE_SUBMOODS, VOICE_ACT_SCRIPTS, stageLocked,
  CHIBI_AFF_REQUIRE, CHIBI_EARLY_COST, SHOP_PACKS, GACHA_POOL, GACHA_CHAR_IDS,
  ROLL_POINTS_COST, ROLL_COIN_COST, ROLL_FIVE_COST, charOwned, chibiAff, chibiUnlocked, avatarHTML, earlyUnlockChibi,
  openShop, closeShop, renderShop, buyPack, renderGacha, rollGacha,
  openVoiceGallery, closeVoiceGallery, renderVoiceGallery,
  getS:()=>S, getT:()=>T, getPhase:()=>phase,
  go, toast, renderMap, updateHUD, save,
  startStageById:(id)=>{ selStage=id; renderMap(); prepTraining(STAGES.find(s=>s.id===id)||STAGES[0]); },
  startMultiTraining:(stage, mode)=>{ S.mode=mode; save(); prepTraining(stage,{skipIntro:true}); },
  getLiveSnapshot:()=> T ? ({
    score:T.score, combo:T.combo, perfect:T.perfect, judged:T.judged,
    kcal:+(T.kcal+T.exKcal).toFixed(1), energy:Math.round(T.energy),
    ex:T.ex?T.ex.name:'准备中', qi:T.qi, total:T.queue.length, ultUsed:T.ultUsed
  }) : null,
  getCurrentResult:()=> T ? ({
    score:T.score, maxCombo:T.maxCombo, perfect:T.perfect, great:T.great,
    good:T.good, miss:T.miss, kcal:+(T.kcal+T.exKcal).toFixed(1), elapsed:Math.round(T.elapsed)
  }) : null
};

/* ---------------- 启动 ---------------- */
updateHUD();
renderMap();
requestAnimationFrame(loop);
})();
