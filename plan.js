/* ============================================================
   燃动次元 · 减脂训练营与饮食计划
   热量估算 / 每周运动打卡 / 均衡三餐 / 饮水 / 体重趋势
   ============================================================ */
(() => {
'use strict';
const G = window.SweatGame;
if(!G) return;
const $ = id => document.getElementById(id);
const S = G.getS(), P = S.plan;
const STAGES = G.STAGES, CHARS = G.CHARS;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

const INTENSITY = {
  gentle:  {label:'温和 · 轻松起步', deficit:250, act:1.375, burn:150, ratio:[0.30,0.45,0.25]},
  standard:{label:'标准 · 稳步燃脂', deficit:400, act:1.55,  burn:250, ratio:[0.30,0.45,0.25]},
  advanced:{label:'进阶 · 强化塑形', deficit:500, act:1.725, burn:350, ratio:[0.32,0.43,0.25]}
};
const WEEK = ['周一','周二','周三','周四','周五','周六','周日'];

const SCHEDULES = {
  gentle:[
    {title:'有氧唤醒 · 晨光田径场', stage:1, min:8,  kcal:110, note:'开合跳 + 深蹲两轮，强度轻柔，注意热身'},
    {title:'主动恢复 · 散步 / 拉伸', stage:null, min:20, kcal:80, note:'轻松快走或低强度拉伸，让身体缓一缓'},
    {title:'力量入门 · 放学后社团楼', stage:2, min:10, kcal:140, note:'深蹲 + 高抬腿，动作标准优先于速度'},
    {title:'休息日 · 充分睡眠', stage:null, min:0, kcal:0, note:'睡足 7～8 小时，不把休息当成偷懒'},
    {title:'燃脂循环 · 夏日祭广场', stage:3, min:12, kcal:180, note:'有氧 + 核心组合，按自己的节奏完成'},
    {title:'核心轻练 · 平板与卷腹', stage:null, min:10, kcal:90, note:'自由计数模式，量力而行，不憋气'},
    {title:'休息日 · 备餐与放松', stage:null, min:0, kcal:0, note:'准备下周健康食材，保持好心情'}
  ],
  standard:[
    {title:'有氧燃脂 · 晨光田径场', stage:1, min:8,  kcal:130, note:'开合跳 + 深蹲两轮，稳定心率'},
    {title:'力量塑形 · 放学后社团楼', stage:2, min:12, kcal:170, note:'深蹲 + 高抬腿 + 卷腹，两轮'},
    {title:'主动恢复 · 轻活动', stage:null, min:20, kcal:90, note:'快走、拉伸或自由计数低强度练习'},
    {title:'燃脂循环 · 夏日祭广场', stage:3, min:14, kcal:210, note:'含平板支撑，注意核心收紧'},
    {title:'全身强化 · 月光天台', stage:4, min:16, kcal:250, note:'加入俯卧撑，可改跪姿降低难度'},
    {title:'休息日 · 恢复与补水', stage:null, min:0, kcal:0, note:'完全休息或轻松散步，补足饮水'},
    {title:'周末轻训 · 核心巩固', stage:null, min:12, kcal:120, note:'卷腹 + 平板支撑，自由计数模式'}
  ],
  advanced:[
    {title:'有氧燃脂 · 晨光田径场', stage:1, min:8,  kcal:150, note:'两轮不中断，尽量保持节奏'},
    {title:'力量塑形 · 放学后社团楼', stage:2, min:12, kcal:190, note:'两轮完整训练，控制动作质量'},
    {title:'燃脂循环 · 夏日祭广场', stage:3, min:14, kcal:230, note:'高抬腿 + 平板支撑，强度较高'},
    {title:'主动恢复 · 拉伸与快走', stage:null, min:20, kcal:100, note:'降低心率、放松肌肉，为后两天蓄力'},
    {title:'全身强化 · 月光天台', stage:4, min:16, kcal:270, note:'五组动作连续完成，注意呼吸'},
    {title:'挑战日 · 次元演唱会', stage:5, min:20, kcal:320, note:'全动作终极战，按体力量力调整'},
    {title:'休息日 · 完全恢复', stage:null, min:0, kcal:0, note:'睡眠 + 补水 + 清淡饮食'}
  ]
};

const MEALS = {
  breakfast:[
    {name:'晴音元气燕麦碗', desc:'燕麦 40g + 无糖酸奶 150g + 蓝莓/香蕉 + 水煮蛋 1 个', kcal:340, p:18},
    {name:'悠斗高蛋白全麦三明治', desc:'全麦面包 2 片 + 鸡胸肉或金枪鱼 + 生菜番茄 + 无糖豆浆', kcal:380, p:28},
    {name:'纱月温柔豆腐脑套餐', desc:'咸豆腐脑 + 水煮蛋 1 个 + 小份杂粮馒头 + 凉拌黄瓜', kcal:330, p:20},
    {name:'朔夜黑芝麻奇亚籽杯', desc:'无糖酸奶 180g + 黑芝麻粉 8g + 奇亚籽 5g + 香蕉半根 + 水煮蛋 1 个', kcal:350, p:19},
    {name:'路易庄园轻食欧姆蛋', desc:'全麦吐司 1 片 + 鸡蛋 2 个制成少油欧姆蛋 + 蘑菇番茄 + 无糖拿铁', kcal:360, p:24},
    {name:'莉莉丝红莓蛋白杯', desc:'无糖酸奶 160g + 树莓/草莓 + 燕麦 25g + 水煮蛋 1 个', kcal:340, p:20},
    {name:'弥撒清晨全麦餐', desc:'全麦馒头半个 + 水煮蛋 2 个 + 无糖豆浆 + 焯拌菠菜', kcal:350, p:26},
    {name:'艾莉西娅星辉莓果碗', desc:'无糖希腊酸奶 150g + 蓝莓草莓 + 燕麦 25g + 水煮蛋 1 个', kcal:340, p:22},
    {name:'阿瑞斯日轮活力餐', desc:'全麦卷饼 1 张 + 鸡胸肉 80g + 生菜番茄 + 无糖豆浆', kcal:370, p:29},
    {name:'塞拉菲娜星穹蛋白碗', desc:'无糖希腊酸奶 160g + 燕麦 25g + 蓝莓 + 水煮蛋 1 个 + 少许蜂蜜', kcal:345, p:23}
  ],
  lunch:[
    {name:'凛之平衡便当', desc:'糙米饭一拳 + 香煎鸡胸/瘦牛肉 120g + 西兰花彩椒 + 味噌汤', kcal:560, p:42},
    {name:'律的轻食能量碗', desc:'藜麦或荞麦面 + 三文鱼/虾仁 120g + 绿叶菜 + 半个牛油果', kcal:580, p:38},
    {name:'豆腐鸡胸双拼饭', desc:'杂粮饭 + 嫩豆腐 + 鸡胸肉 + 时蔬两份，少油少盐', kcal:540, p:44},
    {name:'米亚机能能量碗', desc:'糙米饭一拳 + 香煎鸡胸 120g + 毛豆 + 紫甘蓝西兰花 + 无糖乌龙', kcal:560, p:45},
    {name:'沈砚清蒸鱼蔬饭', desc:'杂粮饭 + 清蒸鲈鱼 130g + 蒜蓉时蔬 + 菌菇汤，清淡少油', kcal:550, p:43},
    {name:'幽罗朱雀藜麦饭', desc:'藜麦糙米饭一拳 + 黑椒牛肉 110g + 红椒西兰花 + 海带豆腐汤', kcal:570, p:44},
    {name:'芙蕾雅蔷薇鸡胸饭', desc:'杂粮饭一拳 + 香煎鸡胸 120g + 芦笋彩椒 + 玫瑰番茄沙拉（少油醋）', kcal:545, p:43},
    {name:'塞西尔月影三文鱼碗', desc:'糙米饭一拳 + 清蒸三文鱼 120g + 西兰花与海带丝 + 味噌汤', kcal:575, p:40},
    {name:'黑羽霓虹鸡胸能量碗', desc:'藜麦糙米饭一拳 + 黑椒鸡胸 120g + 紫甘蓝西兰花 + 无糖乌龙', kcal:560, p:45}
  ],
  dinner:[
    {name:'月华轻食暖锅', desc:'番茄菌菇汤底 + 鱼片/虾滑 + 豆腐 + 娃娃菜 + 少量粉丝', kcal:420, p:36},
    {name:'悠斗烤鸡蔬果盘', desc:'去皮烤鸡腿 120g + 烤南瓜与芦笋 + 一小份紫薯', kcal:450, p:38},
    {name:'清爽荞麦冷面配蛋白', desc:'荞麦面小份 + 水煮蛋 + 鸡丝 + 黄瓜丝，酱汁减半', kcal:410, p:30},
    {name:'朔夜紫蔬豆腐暖锅', desc:'昆布汤底 + 嫩豆腐 + 虾仁 100g + 紫甘蓝与菌菇 + 少量魔芋丝', kcal:400, p:34},
    {name:'米亚低脂鲜虾藜麦碗', desc:'藜麦小份 + 白灼虾仁 120g + 芦笋彩椒 + 半勺橄榄油醋汁', kcal:430, p:38},
    {name:'枫斗烈焰牛肉暖锅', desc:'番茄菌菇汤底 + 瘦牛肉 100g + 豆腐 + 娃娃菜 + 少量荞麦面', kcal:435, p:40}
  ],
  snack:[
    {name:'训练后补给', desc:'无糖希腊酸奶 100g 或 蛋白饮 1 份 + 一份低糖水果', kcal:160, p:16},
    {name:'下午茶轻点', desc:'一小把原味坚果（10g）或 圣女果 / 黄瓜条', kcal:110, p:4},
    {name:'雪奈月镜银耳羹', desc:'无糖银耳雪梨羹 1 小碗 + 水煮蛋 1 个', kcal:150, p:10}
  ]
};
const MEAL_LABELS = {breakfast:'🌅 早餐',lunch:'☀️ 午餐',dinner:'🌙 晚餐',snack:'🍎 加餐'};

function today(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function dow(){ return (new Date().getDay()+6)%7; }
function weekStart(){
  const d=new Date(); d.setDate(d.getDate()-dow());
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function calc(){
  const w=S.weight||60, h=P.height||165, age=P.age||20;
  const cfg=INTENSITY[P.intensity]||INTENSITY.standard;
  const bmr=Math.round(10*w+6.25*h-5*age+(P.sex==='male'?5:-161));
  const tdee=Math.round(bmr*cfg.act);
  const floor=P.sex==='male'?1500:1200;
  const intake=Math.max(floor,tdee-cfg.deficit);
  const protein=Math.round(w*(P.intensity==='advanced'?1.8:1.5));
  const fat=Math.round(intake*cfg.ratio[2]/9);
  const carb=Math.max(50,Math.round((intake-protein*4-fat*9)/4));
  const water=Math.round(w*35/100)*100;
  return {bmr,tdee,intake,protein,fat,carb,water,cfg};
}
function streak(){
  let n=0, d=new Date();
  if(!P.checkins[today()]) d.setDate(d.getDate()-1);
  while(P.checkins[d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')]){
    n++; d.setDate(d.getDate()-1);
  }
  return n;
}
function weekDone(){
  const start=weekStart(); let n=0;
  Object.keys(P.checkins).forEach(k=>{ if(k>=start && k<=today()) n++; });
  return n;
}
function persist(){ G.save(); G.updateHUD(); }
function toast(m){ G.toast(m); }

/* ---------------- 左侧：目标 / 运动 / 体重 ---------------- */
function renderLeft(c){
  const sched=SCHEDULES[P.intensity]||SCHEDULES.standard;
  const td=today(), dIdx=dow();
  const weekStats=`<div style="display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:12px">
      <span>📅 本周打卡 <b style="color:var(--mint)">${weekDone()} / 7</b></span>
      <span>🔥 连续 <b style="color:var(--gold)">${streak()}</b> 天</span>
      <span>🏃 累计运动 <b style="color:var(--cyan)">${Math.round(S.totalKcal)}</b> kcal</span>
      <span>🎮 已完成训练 <b style="color:var(--ink)">${S.sessions}</b> 次</span></div>`;
  $('plan-left').innerHTML = `
    <div class="card plan-card">
      <h3>🎯 我的减脂目标</h3>
      <div class="desc">按身体数据与强度估算每日热量目标，设置会即时同步到训练卡路里计算</div>
      <div class="plan-form">
        <label>身高 cm<input id="p-height" type="number" min="120" max="220" value="${P.height}"></label>
        <label>体重 kg<input id="p-weight" type="number" min="30" max="200" value="${S.weight}"></label>
        <label>年龄<input id="p-age" type="number" min="14" max="90" value="${P.age}"></label>
        <label>生理性别<select id="p-sex"><option value="female" ${P.sex==='female'?'selected':''}>女</option><option value="male" ${P.sex==='male'?'selected':''}>男</option></select></label>
        <label>计划强度<select id="p-intensity">${Object.entries(INTENSITY).map(([k,v])=>`<option value="${k}" ${P.intensity===k?'selected':''}>${v.label}</option>`).join('')}</select></label>
        <label>周期<select id="p-weeks">${[4,8,12].map(n=>`<option value="${n}" ${P.weeks===n?'selected':''}>${n} 周</option>`).join('')}</select></label>
        <button class="btn sm" id="btn-plan-save">保存目标</button>
      </div>
      <div class="plan-metrics">
        <div class="metric"><small>基础代谢 BMR</small><b>${c.bmr}</b></div>
        <div class="metric"><small>日常消耗 TDEE</small><b>${c.tdee}</b></div>
        <div class="metric"><small>建议每日摄入</small><b style="color:var(--mint)">${c.intake}</b></div>
        <div class="metric"><small>建议运动消耗</small><b style="color:var(--gold)">${c.cfg.burn}</b></div>
      </div>
      <div style="font-size:11px;color:var(--muted);line-height:1.6">日常热量缺口约 <b style="color:var(--ink)">${c.cfg.deficit} kcal/日</b>，
        配合每日约 ${c.cfg.burn} kcal 运动消耗；理论温和减重约 0.25～0.5 kg/周，实际因人而异。</div>
    </div>

    <div class="card plan-card">
      <h3>📆 每周运动安排 <span class="tag" style="margin-left:auto">${c.cfg.label}</span></h3>
      <div class="desc">今天（${WEEK[dIdx]}）推荐：${sched[dIdx].title} · 训练后回来打卡记录进度</div>
      ${sched.map((it,i)=>{
        const isToday=i===dIdx;
        const stage=it.stage?STAGES.find(s=>s.id===it.stage):null;
        const dayKey=weekStartDate(i);
        const checked=!!P.checkins[dayKey];
        return `<div class="day-row ${checked?'done':''} ${it.stage?'':'rest'}" style="${isToday?'box-shadow:0 0 0 1px var(--cyan)':''}">
          <div class="day-tag">${WEEK[i]}${isToday?'<br>今天':''}</div>
          <div><b>${it.title}</b><small>${it.note}${it.min?' · 约 '+it.min+' 分钟 / '+it.kcal+' kcal':''}</small></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
            ${stage?`<button class="btn ghost sm" data-go-stage="${stage.id}">▶ 去训练</button>`:''}
            <button class="btn sm ${checked?'cyan':'ghost'}" data-check-day="${i}">${checked?'✓ 已完成':'打卡'}</button>
          </div>
        </div>`;
      }).join('')}
      ${weekStats}
    </div>

    <div class="card plan-card">
      <h3>📈 体重趋势记录</h3>
      <div class="desc">记录同一时段（建议晨起空腹）的体重，只看长期趋势，不被单日波动影响</div>
      <div class="plan-form">
        <label>今日体重 kg<input id="w-input" type="number" step="0.1" min="30" max="200" placeholder="${S.weight}"></label>
        <button class="btn sm cyan" id="btn-log-weight">记录体重</button>
      </div>
      ${weightChart()}
    </div>`;
  $('btn-plan-save').onclick=()=>{
    P.height=clamp(Number($('p-height').value)||165,120,220);
    S.weight=clamp(Number($('p-weight').value)||60,30,200);
    P.age=clamp(Number($('p-age').value)||20,14,90);
    P.sex=$('p-sex').value; P.intensity=$('p-intensity').value; P.weeks=Number($('p-weeks').value)||8;
    persist(); G.SFX.click(); toast('🎯 目标已更新'); renderAll();
  };
  $('btn-log-weight').onclick=()=>{
    const v=Number($('w-input').value);
    if(!v||v<30||v>200){ toast('请输入 30～200 之间的体重'); return; }
    const k=today();
    P.weightLog=P.weightLog.filter(x=>x.date!==k);
    P.weightLog.push({date:k,kg:+v.toFixed(1)});
    if(P.weightLog.length>60) P.weightLog=P.weightLog.slice(-60);
    S.weight=+v.toFixed(1);
    persist(); G.SFX.PERFECT(); toast('📈 已记录 '+v.toFixed(1)+' kg'); renderAll();
  };
  $('plan-left').querySelectorAll('[data-go-stage]').forEach(b=>b.onclick=()=>{
    const st=STAGES.find(s=>s.id===Number(b.dataset.goStage));
    if(st && st.id>S.unlockedStage){ toast('🔒 请先通关前置关卡解锁「'+st.name+'」'); return; }
    G.SFX.click(); G.startStageById(Number(b.dataset.goStage));
  });
  $('plan-left').querySelectorAll('[data-check-day]').forEach(b=>b.onclick=()=>{
    const i=Number(b.dataset.checkDay), key=weekStartDate(i), it=sched[i];
    if(P.checkins[key]){ toast('当天已完成打卡'); return; }
    P.checkins[key]={title:it.title,kcal:it.kcal};
    if(key===today()){ S.points=(S.points||0)+20; G.updateHUD(); G.SFX.PERFECT(); toast('✅ 今日计划打卡成功！⭐ 积分 +20'); }
    else { G.SFX.click(); toast('✅ 已补记 '+WEEK[i]+' 打卡'); }
    persist(); renderAll();
  });
}
function weekStartDate(i){ const d=new Date(); d.setDate(d.getDate()-dow()+i); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function weightChart(){
  const log=P.weightLog.slice(-10);
  if(log.length<2) return '<div style="font-size:12px;color:var(--muted);margin-top:10px">记录至少 2 次体重后，这里会显示变化曲线</div>';
  const vals=log.map(x=>x.kg), min=Math.min(...vals)-0.6, max=Math.max(...vals)+0.6, span=Math.max(0.5,max-min);
  const W=420,H=126,padX=26,padY=18;
  const pts=log.map((x,i)=>[padX+i*(W-padX*2)/(log.length-1), H-padY-(x.kg-min)/span*(H-padY*2)]);
  const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const area=line+` L${pts[pts.length-1][0].toFixed(1)} ${H-padY} L${pts[0][0].toFixed(1)} ${H-padY} Z`;
  const diff=+(vals[vals.length-1]-vals[0]).toFixed(1);
  return `<div style="display:flex;justify-content:space-between;font-size:12px;margin-top:10px">
      <span>首次 <b>${vals[0].toFixed(1)} kg</b> → 最新 <b style="color:var(--cyan)">${vals[vals.length-1].toFixed(1)} kg</b></span>
      <span style="color:${diff<=0?'var(--mint)':'var(--gold)'}">${diff<=0?'↓':'↑'} ${Math.abs(diff).toFixed(1)} kg</span></div>
    <svg class="weight-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
      <defs><linearGradient id="wgrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4de2ff" stop-opacity=".35"/><stop offset="1" stop-color="#4de2ff" stop-opacity="0"/></linearGradient></defs>
      <path d="${area}" fill="url(#wgrad)"/>
      <path d="${line}" fill="none" stroke="#4de2ff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      ${pts.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="#fff" stroke="#ff5fa2" stroke-width="2"/>`).join('')}
      <text x="${padX}" y="14" fill="#a8a4cc" font-size="10">${log[0].date.slice(5)}</text>
      <text x="${W-padX}" y="14" fill="#a8a4cc" font-size="10" text-anchor="end">${log[log.length-1].date.slice(5)}</text>
    </svg>`;
}

/* ---------------- 右侧：饮食 / 饮水 ---------------- */
function renderRight(c){
  const td=today(), seed=(P.mealSeed||0)+dow()*7;
  const keys=['breakfast','lunch','dinner','snack'];
  const menu=keys.map((k,i)=>({key:k, label:MEAL_LABELS[k], item:MEALS[k][(seed+i*2)%MEALS[k].length]}));
  const eaten=menu.filter(m=>P.mealDone[td+'_'+m.key]);
  const eatenKcal=eaten.reduce((s,m)=>s+m.item.kcal,0);
  const eatenP=eaten.reduce((s,m)=>s+m.item.p,0);
  const pPct=Math.round(c.protein*4/c.intake*100), cPct=Math.round(c.carb*4/c.intake*100), fPct=100-pPct-cPct;
  const cupsGoal=Math.max(6,Math.round(c.water/250)), cupsNow=P.water[td]||0;
  $('plan-right').innerHTML = `
    <div class="card plan-card">
      <h3>🍱 今日均衡餐单 <button class="btn ghost sm" id="btn-swap-meal" style="margin-left:auto">🔄 换一换</button></h3>
      <div class="desc">按建议摄入 ${c.intake} kcal 搭配，保证优质蛋白与蔬菜，不跳餐、不极端节食</div>
      <div style="display:flex;justify-content:space-between;font-size:12px">
        <span>蛋白质 <b style="color:var(--pink)">${c.protein}g</b> · 碳水 <b style="color:var(--cyan)">${c.carb}g</b> · 脂肪 <b style="color:var(--gold)">${c.fat}g</b></span>
        <span class="muted">约 ${c.intake} kcal</span></div>
      <div class="macro-bar"><i style="width:${pPct}%;background:var(--pink)"></i><i style="width:${cPct}%;background:var(--cyan)"></i><i style="width:${fPct}%;background:var(--gold)"></i></div>
      ${menu.map(m=>{
        const done=!!P.mealDone[td+'_'+m.key];
        return `<div class="meal-row" style="${done?'border-color:rgba(126,245,208,.45);background:rgba(126,245,208,.07)':''}">
          <div class="mh"><span>${m.label} · ${m.item.name}</span><span>≈${m.item.kcal} kcal / 蛋白 ${m.item.p}g</span></div>
          <p>${m.item.desc}</p>
          <div style="display:flex;justify-content:flex-end;margin-top:8px">
            <button class="btn sm ${done?'cyan':'ghost'}" data-meal="${m.key}">${done?'✓ 已记录':'记录这一餐'}</button></div>
        </div>`;
      }).join('')}
      <div style="font-size:12px;color:var(--muted);margin-top:10px">今日已记录：<b style="color:var(--mint)">${eatenKcal}</b> / ${c.intake} kcal
        · 蛋白 <b>${eatenP}</b> / ${c.protein}g
        ${eatenKcal>c.intake*1.15?'　<span style="color:var(--gold)">略超目标，下一餐可清淡些，无需焦虑</span>':''}</div>
    </div>

    <div class="card plan-card">
      <h3>💧 饮水打卡 <span class="tag" style="margin-left:auto">目标 ${c.water} ml</span></h3>
      <div class="desc">每杯约 250 ml · 今日 ${cupsNow} / ${cupsGoal} 杯（${cupsNow*250} ml），训练前后记得补水</div>
      <div class="cups">${Array.from({length:cupsGoal},(_,i)=>`<button class="cup ${i<cupsNow?'on':''}" data-cup="${i+1}" title="第 ${i+1} 杯">${i<cupsNow?'💧':'🥤'}</button>`).join('')}</div>
      <div style="display:flex;gap:8px;margin-top:10px">
        <button class="btn sm ghost" id="btn-water-reset">清空今日饮水</button>
      </div>
      <div class="safety-note">
        <b>⚠️ 科学减脂提示</b><br>
        以上热量与营养为 Mifflin-St Jeor 公式估算值，个体差异较大，仅供参考，不替代医生或注册营养师建议。
        建议每周减重控制在 0.25～0.5 kg，避免跳餐与极低热量饮食（女性不低于 1200 kcal/日、男性不低于 1500 kcal/日）；
        未成年人、孕产期、慢性病或进食障碍人群请先咨询专业医师。运动前后充分热身与拉伸，量力而行，以身体舒适为准。
      </div>
    </div>`;
  $('btn-swap-meal').onclick=()=>{ P.mealSeed=(P.mealSeed||0)+1; persist(); G.SFX.click(); renderRight(calc()); };
  $('plan-right').querySelectorAll('[data-meal]').forEach(b=>b.onclick=()=>{
    const k=td+'_'+b.dataset.meal;
    if(P.mealDone[k]) delete P.mealDone[k]; else { P.mealDone[k]=true; G.SFX.GREAT(); }
    persist(); renderRight(calc());
  });
  $('plan-right').querySelectorAll('[data-cup]').forEach(b=>b.onclick=()=>{
    const n=Number(b.dataset.cup);
    P.water[td]=(P.water[td]===n)?n-1:n;
    G.SFX.tick(); persist(); renderRight(calc());
    if(P.water[td]===cupsGoal && cupsNow<cupsGoal) toast('💧 今日饮水目标达成！');
  });
  $('btn-water-reset').onclick=()=>{ P.water[td]=0; persist(); renderRight(calc()); };
}
function renderAll(){ const c=calc(); renderLeft(c); renderRight(c); }

let planFrom='title';
$('btn-plan').onclick=()=>{ planFrom='title'; G.SFX.click(); renderAll(); G.go('plan'); };
$('btn-map-plan').onclick=()=>{ planFrom='map'; G.SFX.click(); renderAll(); G.go('plan'); };
$('btn-plan-back').onclick=()=>{ G.SFX.click(); G.go(planFrom); };
})();
