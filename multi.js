/* ============================================================
   燃动次元 · 多人健身部（本地联机模块）
   同设备多标签页实时同步（BroadcastChannel + localStorage）+ 同屏接力
   ============================================================ */
(() => {
'use strict';
const G = window.SweatGame;
if(!G) return;
const $ = id => document.getElementById(id);
const { CHARS, STAGES, STAGE_TYPES, MODES } = G;
const uid = () => Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-4);

const me = {
  id: uid(),
  name: '',
  charId: G.getS().charId || 'harune',
  activeId: null
};
const room = {
  code:null, hostId:null, stageId:1, mode:'rhythm', status:'lobby', startAt:0,
  players:{}, cheers:0, log:[], logIds:[], lastHostState:0
};
let bc = null, seen = new Set(), lastProgressAt = 0, lastJudgeAt = 0;
const claimedRewards = new Set();

/* ---------------- 传输层 ---------------- */
function openChannel(code){
  closeChannel();
  try{
    bc = new BroadcastChannel('sweat_heroes_room_'+code);
    bc.onmessage = e => handle(e.data);
  }catch(e){ bc = null; }
  window.addEventListener('storage', onStorage);
}
function closeChannel(){
  if(bc){ try{ bc.close(); }catch(e){} bc=null; }
  window.removeEventListener('storage', onStorage);
}
function onStorage(e){
  if(!room.code || !e.key || e.key.indexOf('shm_'+room.code+'_') !== 0) return;
  if(!e.newValue) return;
  try{ handle(JSON.parse(e.newValue)); }catch(err){}
}

function send(type, data){
  if(!room.code) return;
  const msg = { id:uid(), from:me.id, ts:Date.now(), type, data:data||{} };
  seen.add(msg.id);
  try{ if(bc) bc.postMessage(msg); }catch(e){}
  try{ localStorage.setItem('shm_'+room.code+'_'+me.id+'_'+msg.id, JSON.stringify(msg)); }catch(e){}
  pruneMyMessages();
  handle(msg);
}
function pruneMyMessages(){
  try{
    const prefix='shm_'+room.code+'_'+me.id+'_';
    const keys=[];
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(k && k.indexOf(prefix)===0) keys.push(k);
    }
    if(keys.length>40) keys.slice(0,keys.length-30).forEach(k=>localStorage.removeItem(k));
  }catch(e){}
}
function saveSnapshot(){
  if(!room.code) return;
  try{ localStorage.setItem('sh_room_'+room.code, JSON.stringify(serialize())); }catch(e){}
}
function loadSnapshot(){
  if(!room.code) return false;
  try{
    const raw=localStorage.getItem('sh_room_'+room.code);
    if(!raw) return false;
    const s=JSON.parse(raw);
    if(s && s.players){
      room.hostId=s.hostId||room.hostId; room.stageId=s.stageId||1; room.mode=s.mode||'rhythm';
      room.status=s.status||'lobby'; room.cheers=s.cheers||0; room.log=s.log||[];
      room.logIds=s.logIds||[]; room.players=s.players;
      if(s.players[me.id]) Object.assign(room.players[me.id], myMeta());
      return true;
    }
  }catch(e){}
  return false;
}
function serialize(){
  return { code:room.code, hostId:room.hostId, stageId:room.stageId, mode:room.mode,
    status:room.status, startAt:room.startAt, players:room.players,
    cheers:room.cheers, log:room.log.slice(-24), logIds:room.logIds.slice(-60) };
}
function myMeta(){ return { id:me.id, name:me.name, charId:me.charId, activeId:me.activeId }; }

function makePlayer(meta){
  return Object.assign({
    id:meta.id, name:meta.name, charId:meta.charId||'harune', ready:false, online:true,
    lastSeen:Date.now(), joined:Date.now(), activeId:meta.id,
    score:0, combo:0, maxCombo:0, perfect:0, great:0, good:0, miss:0, kcal:0,
    energy:0, ex:'待机', qi:0, total:0, ultUsed:0, finished:false, result:null
  }, meta);
}
function pushLog(text, kind, msgId){
  if(msgId && room.logIds.includes(msgId)) return;
  if(msgId) room.logIds.push(msgId);
  room.log.push({text, kind:kind||'sys', id:msgId||uid()});
  if(room.log.length>24) room.log.shift();
  if(room.logIds.length>80) room.logIds.shift();
}
function toast(msg){ if(G.toast) G.toast(msg); }
function cheerFloat(text){
  const el=document.createElement('div'); el.className='cheer-float'; el.textContent=text;
  document.body.appendChild(el); setTimeout(()=>el.remove(),2600);
}

/* ---------------- 消息处理 ---------------- */
function handle(msg){
  if(!msg || !msg.id || !msg.type || !room.code) return;
  if(seen.has(msg.id)) return;
  seen.add(msg.id);
  if(seen.size>500){ const arr=[...seen]; seen=new Set(arr.slice(-250)); }
  const d = msg.data || {};
  const from = msg.from;
  const isHost = room.hostId === me.id;

  if(msg.type==='join'){
    if(!room.players[from]) room.players[from]=makePlayer(d.player||{id:from});
    else Object.assign(room.players[from], d.player||{}, {online:true,lastSeen:Date.now()});
    if(isHost){ pushLog('👋 '+(room.players[from].name||'新玩家')+' 加入了房间'); send('state',serialize()); }
    renderAll();
  } else if(msg.type==='state_request'){
    if(isHost) send('state',serialize());
  } else if(msg.type==='state'){
    room.hostId=d.hostId||from;
    room.stageId=d.stageId||1; room.mode=d.mode||'rhythm'; room.status=d.status||'lobby';
    room.startAt=d.startAt||0; room.cheers=d.cheers||0;
    room.log=d.log||room.log; room.logIds=d.logIds||room.logIds;
    const incoming=d.players||{};
    Object.keys(incoming).forEach(pid=>{
      const p=incoming[pid];
      if(!room.players[pid]) room.players[pid]=makePlayer(p);
      else{
        const cur=room.players[pid];
        // 本地玩家训练中的实时进度以本地为准
        if(pid===me.id && (G.getPhase()==='exercise'||G.getPhase()==='rest'||G.getPhase()==='countdown')){
          room.players[pid]=Object.assign({},p,{score:cur.score,combo:cur.combo,perfect:cur.perfect,
            kcal:cur.kcal,ex:cur.ex,qi:cur.qi,total:cur.total,online:true,lastSeen:Date.now()});
        } else room.players[pid]=Object.assign({},cur,p);
      }
    });
    Object.keys(room.players).forEach(pid=>{
      if(pid!==me.id && !incoming[pid] && Date.now()-room.players[pid].lastSeen>7000) delete room.players[pid];
    });
    if(room.players[me.id]) Object.assign(room.players[me.id], myMeta(), {online:true,lastSeen:Date.now()});
    room.lastHostState=Date.now();
    if(room.status==='training' && G.getPhase()==='idle') launchLocalTraining();
    renderAll();
  } else if(msg.type==='ready'){
    if(room.players[from]) room.players[from].ready=!!d.ready;
    if(isHost) send('state',serialize());
    renderAll();
  } else if(msg.type==='config'){
    if(isHost){
      if(d.stageId) room.stageId=d.stageId;
      if(d.mode) room.mode=d.mode;
      pushLog('⚙️ 房主更新了关卡或模式');
      send('state',serialize());
    }
    renderAll();
  } else if(msg.type==='cheer'){
    const who=(room.players[from]&&room.players[from].name)||'队友';
    room.cheers += (d.power||20);
    pushLog('📣 '+who+'：'+d.text, 'cheer', msg.id);
    if(from!==me.id){
      cheerFloat('📣 '+who+' 给你应援：'+d.text+'！');
      const T=G.getT();
      if(T && (G.getPhase()==='exercise'||G.getPhase()==='rest')){
        T.energy=Math.min(100,T.energy+6);
        T.score+=60;
        $('train-score').textContent=T.score;
        $('train-energy-fill').style.width=T.energy+'%';
        if(T.energy>=100 && !$('btn-ult').disabled) { /* 由主循环保持 */ }
      }
    }
    renderAll();
  } else if(msg.type==='start'){
    room.status='training'; room.stageId=d.stageId||room.stageId; room.mode=d.mode||room.mode;
    room.startAt=d.startAt||Date.now();
    Object.keys(room.players).forEach(pid=>{
      const p=room.players[pid]; p.score=0; p.combo=0; p.perfect=0; p.kcal=0;
      p.energy=0; p.qi=0; p.finished=false; p.result=null; p.ready=false;
    });
    pushLog('⚡ 全员训练开始！');
    launchLocalTraining();
    renderAll();
  } else if(msg.type==='progress'){
    const p=room.players[from]||makePlayer({id:from});
    Object.assign(p,{ online:true, lastSeen:Date.now(), score:d.score||0, combo:d.combo||0,
      perfect:d.perfect||0, kcal:d.kcal||0, energy:d.energy||0, ex:d.ex||'', qi:d.qi||0,
      total:d.total||0, finished:!!d.finished, ultUsed:d.ultUsed||0 });
    room.players[from]=p;
    renderAll();
  } else if(msg.type==='finish'){
    const p=room.players[from]||makePlayer({id:from});
    p.finished=!d.aborted; p.online=true; p.lastSeen=Date.now();
    if(d.result && !d.aborted){
      p.result=d.result; p.score=d.result.score; p.maxCombo=d.result.maxCombo;
      p.perfect=d.result.perfect; p.kcal=d.result.kcal; p.combo=d.result.maxCombo;
      pushLog('🏁 '+(p.name||'队友')+' 完成训练：'+p.result.score+' 分');
    } else pushLog('🚪 '+(p.name||'队友')+' 提前结束了训练');
    room.players[from]=p;
    grantTeamReward();
    renderTeamResult();
    renderAll();
  } else if(msg.type==='handoff'){
    const fromId=d.fromId||from, nextId=d.nextId;
    const p=room.players[fromId]||makePlayer({id:fromId});
    if(d.result && (!p.result || d.result.score>p.result.score)){
      p.result=d.result; p.score=d.result.score; p.maxCombo=d.result.maxCombo;
      p.perfect=d.result.perfect; p.kcal=d.result.kcal; p.finished=true;
    }
    room.players[fromId]=p;
    room.activeId=nextId;
    if(me.activeId===fromId || from===me.id) me.activeId=nextId;
    if(room.players[me.id]) room.players[me.id].activeId=me.activeId;
    pushLog('🔄 交接完成，下一位上场：'+((room.players[nextId]&&room.players[nextId].name)||'队友'));
    renderAll();
  } else if(msg.type==='leave'){
    if(room.players[from]) room.players[from].online=false;
    pushLog('🚪 '+(room.players[from]&&room.players[from].name||'玩家')+' 离开了房间');
    renderAll();
  }
}

/* ---------------- 房间操作 ---------------- */
function createRoom(){
  me.name = ($('multi-name').value || '').trim() || ('玩家'+Math.floor(10+Math.random()*89));
  me.charId = G.getS().charId || 'harune';
  me.activeId = me.id;
  room.code = String(Math.floor(1000+Math.random()*9000));
  room.hostId = me.id; room.stageId=1; room.mode='rhythm'; room.status='lobby';
  room.players = {}; room.cheers=0; room.log=[]; room.logIds=[];
  room.players[me.id]=makePlayer(myMeta());
  pushLog('🎉 房间 '+room.code+' 已创建，邀请伙伴加入吧！');
  openChannel(room.code);
  saveSnapshot();
  renderAll();
  toast('房间 '+room.code+' 已创建');
}
function joinRoom(code, skipToast){
  code = String(code||'').replace(/\D/g,'').slice(0,4);
  if(code.length!==4){ toast('请输入 4 位房间码'); return; }
  me.name = ($('multi-name') ? $('multi-name').value : '').trim() || ('玩家'+Math.floor(10+Math.random()*89));
  me.charId = G.getS().charId || 'harune';
  me.activeId = me.id;
  room.code = code; room.hostId=null; room.players={}; room.status='lobby';
  room.cheers=0; room.log=[]; room.logIds=[];
  room.players[me.id]=makePlayer(myMeta());
  openChannel(code);
  loadSnapshot();
  pushLog('👋 '+me.name+' 加入了房间');
  send('join',{player:myMeta()});
  send('state_request',{});
  renderAll();
  if(!skipToast) toast('已加入房间 '+code);
}
function leaveRoom(){
  if(room.code) send('leave',{});
  closeChannel();
  room.code=null; room.hostId=null; room.players={}; room.status='lobby'; room.log=[]; room.logIds=[];
  me.activeId=me.id;
  hideMultiTrainingUI();
  $('res-team').classList.add('hidden');
  renderAll();
}
function copyInvite(){
  const link = location.href.split('?')[0] + '?room=' + room.code;
  const inp = document.createElement('input'); inp.value=link;
  document.body.appendChild(inp); inp.select();
  let ok=false;
  try{ ok=document.execCommand('copy'); }catch(e){}
  inp.remove();
  if(ok) toast('邀请链接已复制！在同一浏览器新标签页打开即可加入');
  else prompt('复制此链接，在同一浏览器新标签页打开：', link);
}
function toggleReady(){
  const p=room.players[me.id]; if(!p) return;
  p.ready=!p.ready; G.SFX.click();
  send('ready',{ready:p.ready});
  renderAll();
}
function changeConfig(){
  if(room.hostId!==me.id) return;
  const picked=STAGES.find(s=>s.id===Number($('multi-stage').value));
  if(picked && G.stageLocked && G.stageLocked(picked)){ toast('🔒 该关卡或副本尚未解锁'); renderLobby(); return; }
  room.stageId=Number($('multi-stage').value)||1;
  room.mode=$('multi-mode').value||'rhythm';
  send('config',{stageId:room.stageId,mode:room.mode});
}
function sendCheer(text,power){
  if(!room.code) return;
  G.SFX.click();
  send('cheer',{text, power:power||20});
  const el=document.createElement('div'); el.className='cheer-float';
  el.textContent='📣 已发送应援：'+text+'（全队能量 +'+(power||20)+'）';
  document.body.appendChild(el); setTimeout(()=>el.remove(),2400);
}
function startAll(){
  if(room.hostId!==me.id) return;
  const online=Object.values(room.players).filter(p=>p.online);
  const notReady=online.filter(p=>!p.ready && p.id!==me.id);
  if(notReady.length){ toast('还有 '+notReady.length+' 位玩家未准备'); return; }
  room.status='training'; room.startAt=Date.now()+3000;
  send('start',{stageId:room.stageId,mode:room.mode,startAt:room.startAt});
  renderAll();
}
function launchLocalTraining(){
  if(!room.code) return;
  const stage=STAGES.find(s=>s.id===room.stageId)||STAGES[0];
  showMultiTrainingUI();
  G.startMultiTraining(stage, room.mode);
}
function nextPlayerId(curId){
  const ids=Object.keys(room.players).filter(pid=>room.players[pid].online);
  if(ids.length<2) return curId;
  const i=ids.indexOf(curId);
  return ids[(i+1)%ids.length];
}
function handoff(){
  if(!room.code || !room.activeId) return;
  const next=nextPlayerId(room.activeId);
  if(next===room.activeId){ toast('房间内需要至少 2 名玩家才能交接'); return; }
  const cur=G.getCurrentResult();
  const fromId=room.activeId;
  send('handoff',{fromId, result:cur, nextId:next});
  toast('🔄 轮到 '+(room.players[next]?room.players[next].name:'下一位')+' 上场！');
  const stage=STAGES.find(s=>s.id===room.stageId)||STAGES[0];
  G.startMultiTraining(stage, room.mode);
}

/* ---------------- UI 渲染 ---------------- */
function renderAll(){
  if(!$('multi-lobby')) return;
  renderLobby();
  renderLiveBoards();
  renderTeamResult();
}
function renderLobby(){
  const box=$('multi-lobby');
  if(!room.code){
    const q=(location.search.match(/[?&]room=(\d{4})/)||[])[1];
    box.innerHTML = `
      <div class="eyebrow">JOIN OR CREATE</div><h3>组建你的健身小队</h3>
      <p class="muted" style="font-size:13px;margin-top:6px">输入昵称、选好伙伴，创建房间或加入朋友的房间码</p>
      <div class="form-row"><label style="font-size:12px;color:var(--muted)">昵称</label>
        <input id="multi-name" maxlength="12" placeholder="例如：热血小晴" value="玩家${Math.floor(10+Math.random()*89)}"></div>
      <div class="form-row" style="align-items:flex-start">
        <span style="font-size:12px;color:var(--muted);padding-top:10px">伙伴</span>
        <div style="display:flex;gap:8px;flex-wrap:wrap" id="multi-char-pick">
          ${Object.values(CHARS).map(c=>`<button class="btn sm ${me.charId===c.id?'':'ghost'}" data-char="${c.id}"
             style="${me.charId===c.id?'background:linear-gradient(135deg,'+c.color+',#7b6bff)':''}">${c.name}</button>`).join('')}
        </div>
      </div>
      <div class="form-row" style="margin-top:22px">
        <button class="btn" id="btn-room-create">＋ 创建房间</button>
        <span class="muted" style="font-size:12px">或</span>
        <input id="multi-code" class="w-sm" maxlength="4" placeholder="4位房间码" value="${q||''}">
        <button class="btn cyan" id="btn-room-join">加入房间</button>
      </div>
      ${q?'<p style="font-size:12px;color:var(--gold);margin-top:6px">检测到邀请房间码 '+q+'，点「加入房间」即可进入</p>':''}
      <div style="margin-top:20px;padding:13px;border-radius:12px;background:rgba(0,0,0,.22);border:1px solid var(--line);
        font-size:12px;color:var(--muted);line-height:1.7">
        <b style="color:var(--cyan)">玩法</b>：队友各自完成同一套训练动作，分数与连击实时汇总；发送「应援」可为全队充能；
        达成团队分数目标即获胜，并评出 MVP。支持同屏接力共用一套设备。
      </div>`;
    $('btn-room-create').onclick=()=>{ G.SFX.click(); createRoom(); };
    $('btn-room-join').onclick=()=>{ G.SFX.click(); joinRoom($('multi-code').value); };
    $('multi-code').onkeydown=e=>{ if(e.key==='Enter') joinRoom($('multi-code').value); };
    box.querySelectorAll('#multi-char-pick button').forEach(b=>b.onclick=()=>{
      me.charId=b.dataset.char; G.getS().charId=me.charId; G.updateHUD(); G.SFX.click(); renderLobby();
    });
    return;
  }
  const isHost=room.hostId===me.id;
  const players=Object.values(room.players).sort((a,b)=>(a.joined||0)-(b.joined||0));
  const allReady=players.filter(p=>p.online).every(p=>p.ready);
  box.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
      <div><div class="eyebrow">ROOM CODE · ${isHost?'房主':'队员'}</div><div class="room-code">${room.code}</div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn ghost sm" id="btn-copy-invite">🔗 复制邀请链接</button>
        <button class="btn ghost sm" id="btn-leave-room">🚪 退出房间</button>
      </div>
    </div>
    <div style="margin:18px 0 10px;display:flex;align-items:center;justify-content:space-between">
      <h3>队员列表 <span class="tag" style="margin-left:6px">${players.filter(p=>p.online).length} / 4 在线</span></h3>
      <span class="muted" style="font-size:12px">🤝 应援能量 ${room.cheers}</span>
    </div>
    <div id="multi-player-list">${players.map((p,i)=>{
      const c=CHARS[p.charId]||CHARS.harune;
      return `<div class="player-row ${p.id===me.id?'me':''}">
        ${G.avatarHTML(c,'width:46px;height:46px;flex:none;border-radius:10px;border:1px solid rgba(255,255,255,.14)')}
        <div class="p-meta"><b>${p.name||'玩家'} ${p.id===room.hostId?'<span style="color:var(--gold);font-size:11px">👑房主</span>':''}
          ${p.id===me.activeId?'<span style="color:var(--cyan);font-size:11px">🎮上场</span>':''}</b>
          <small>${c.name} · 分数 ${p.score||0} · 连击 ${p.combo||0} · ${p.online?'在线':'离线'}</small></div>
        <div class="p-score">${p.score||0}</div>
        <span class="ready-dot ${p.ready?'ok':''}">${p.ready?'已准备':'待准备'}</span>
      </div>`;
    }).join('')}</div>
    <div class="form-row" style="margin-top:16px">
      ${isHost ? `
        <label style="font-size:12px;color:var(--muted)">关卡</label>
        <select id="multi-stage">${STAGES.map(s=>{
          const locked=G.stageLocked?G.stageLocked(s):false;
          return `<option value="${s.id}" ${room.stageId===s.id?'selected':''} ${locked?'disabled':''}>${STAGE_TYPES[s.type].icon} ${s.act} · ${s.name}${locked?' 🔒':''}</option>`;
        }).join('')}</select>
        <label style="font-size:12px;color:var(--muted)">判定模式</label>
        <select id="multi-mode">${Object.entries(MODES).map(([k,m])=>`<option value="${k}" ${room.mode===k?'selected':''}>${m.icon} ${m.name}</option>`).join('')}</select>
        <button class="btn" id="btn-start-all">⚡ ${allReady?'全员开练':'等待队员准备'}</button>
      ` : `
        <span class="muted" style="font-size:13px">房主设定：<b style="color:var(--ink)">${(STAGES.find(s=>s.id===room.stageId)||STAGES[0]).name}</b> ·
          ${MODES[room.mode]?MODES[room.mode].name:'节奏按键'}</span>
        <button class="btn ${room.players[me.id]&&room.players[me.id].ready?'cyan':''}" id="btn-toggle-ready">
          ${room.players[me.id]&&room.players[me.id].ready?'✓ 已准备（点击取消）':'✋ 我准备好了'}</button>
      `}
    </div>
    <div style="margin-top:14px"><div style="font-size:12px;font-weight:800;color:var(--cyan);margin-bottom:6px">📣 团队应援（全队充能）</div>
      <div class="cheer-bar">
        <button class="btn ghost sm" data-cheer="加油！燃起来～|20">🔥 加油</button>
        <button class="btn ghost sm" data-cheer="这波姿态超标准！|30">💪 姿势赞</button>
        <button class="btn ghost sm" data-cheer="必杀能量全开！！|50">✨ 必杀辅助</button>
      </div>
      <div class="chat-log" id="multi-log">${room.log.map(l=>`<div class="${l.kind==='cheer'?'me':'sys'}">${l.text}</div>`).join('')}</div>
    </div>`;
  $('btn-copy-invite').onclick=copyInvite;
  $('btn-leave-room').onclick=()=>{ if(confirm('确定退出房间 '+room.code+' 吗？')) leaveRoom(); };
  if(isHost){
    $('multi-stage').onchange=changeConfig; $('multi-mode').onchange=changeConfig;
    $('btn-start-all').onclick=startAll;
  } else $('btn-toggle-ready').onclick=toggleReady;
  box.querySelectorAll('[data-cheer]').forEach(b=>b.onclick=()=>{
    const [text,power]=b.dataset.cheer.split('|'); sendCheer(text,Number(power));
  });
  const log=$('multi-log'); if(log) log.scrollTop=log.scrollHeight;
}
function teamGoal(){
  const n=Math.max(1,Object.values(room.players).filter(p=>p.online).length);
  return 900*Math.min(room.stageId,5)*n + 600;
}
function grantTeamReward(){
  const key=room.code+'_'+room.startAt;
  if(!room.code || claimedRewards.has(key)) return;
  const total=Object.values(room.players).reduce((s,p)=>s+(p.result?p.result.score:p.score||0),0);
  if(total>=teamGoal()){
    claimedRewards.add(key);
    const s=G.getS(); s.points=(s.points||0)+40; G.updateHUD();
    toast('🏆 团队目标达成！全员获得协作勋章 · ⭐积分 +40');
  }
}
function renderLiveInto(el){
  if(!el) return;
  const players=Object.values(room.players).filter(p=>p.online).sort((a,b)=>(b.score||0)-(a.score||0));
  const total=players.reduce((s,p)=>s+(p.score||0),0);
  const goal=teamGoal();
  const pct=Math.min(100,total/goal*100);
  el.innerHTML = `
    <h4>👥 团队实时战况 · ${room.code||'单人'}</h4>
    <div style="display:flex;justify-content:space-between;font-size:12px">
      <span>队伍总分 <b style="color:var(--gold)">${total.toLocaleString()}</b></span>
      <span class="muted">目标 ${goal.toLocaleString()}</span></div>
    <div class="team-bar"><i style="width:${pct.toFixed(1)}%"></i></div>
    <div style="font-size:11px;color:var(--muted);margin-bottom:6px">应援能量 ${room.cheers}　${total>=goal?'✅ 已达成目标':'继续加油！'}</div>
    ${players.map((p,i)=>`<div class="rank-row">
      <span style="color:var(--gold);width:18px">${i===0?'👑':(i+1)+'.'}</span>
      <span class="r-n">${p.name}${p.id===me.id?'（我）':''}</span>
      <span class="muted" style="font-size:11px">${p.finished?'✓':(p.ex||'')}</span>
      <span class="r-s">${(p.score||0).toLocaleString()}</span></div>`).join('')}`;
}
function renderLiveBoards(){
  const live=room.code ? $('multi-live') : null;
  if(live){ $('multi-live-card').style.display=''; renderLiveInto(live); }
  else $('multi-live-card').style.display='none';
  const train=$('multi-live-train');
  if(room.code && (G.getPhase()==='exercise'||G.getPhase()==='rest'||G.getPhase()==='countdown'||G.getPhase()==='paused')){
    train.classList.remove('hidden'); renderLiveInto(train);
  } else train.classList.add('hidden');
}
function showMultiTrainingUI(){
  $('train-multi-badge').textContent='👥 房间 '+room.code+(room.activeId!==me.id?' · 接力中':'');
  $('train-multi-badge').classList.remove('hidden');
  $('btn-handoff').classList.remove('hidden');
  $('multi-live-train').classList.remove('hidden');
  renderLiveInto($('multi-live-train'));
}
function hideMultiTrainingUI(){
  $('train-multi-badge').classList.add('hidden');
  $('btn-handoff').classList.add('hidden');
  $('multi-live-train').classList.add('hidden');
}
function renderTeamResult(){
  const box=$('res-team');
  if(!room.code || G.getPhase()!=='result'){ box.classList.add('hidden'); return; }
  const players=Object.values(room.players).sort((a,b)=>(b.result?b.result.score:b.score||0)-(a.result?a.result.score:a.score||0));
  const total=players.reduce((s,p)=>s+(p.result?p.result.score:p.score||0),0);
  const goal=teamGoal();
  const rank=total>=goal*1.35?'S':total>=goal?'A':total>=goal*0.7?'B':'C';
  const mvp=players[0];
  const done=players.filter(p=>p.finished).length;
  box.classList.remove('hidden');
  box.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
      <h4>👥 多人团队结算 · 房间 ${room.code}</h4>
      <span class="tag" style="color:var(--gold);border-color:rgba(255,209,102,.5)">团队评级 ${rank}</span></div>
    <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:8px">
      <span>团队总分 <b style="color:var(--gold)">${total.toLocaleString()}</b> / 目标 ${goal.toLocaleString()}</span>
      <span class="muted">完成 ${done}/${players.length} 人 · 应援 ${room.cheers}</span></div>
    <div class="team-bar"><i style="width:${Math.min(100,total/goal*100).toFixed(1)}%"></i></div>
    ${players.map((p,i)=>{
      const c=CHARS[p.charId]||CHARS.harune;
      const sc=p.result?p.result.score:(p.score||0);
      return `<div class="rank-row" style="padding:7px 0">
        <span style="color:var(--gold);width:22px">${i===0?'👑':(i+1)+'.'}</span>
        ${G.avatarHTML(c,'width:26px;height:26px;flex:none;border-radius:6px')}
        <span class="r-n">${p.name||'玩家'}${p.id===me.id?'（我）':''} ${p.finished?'✓ 完成':'⏳ 进行中'}</span>
        <span class="muted" style="font-size:11px">${p.result?'P'+p.result.perfect+' · '+p.result.kcal.toFixed(1)+'kcal':''}</span>
        <span class="r-s">${sc.toLocaleString()}</span></div>`;
    }).join('')}
    <div style="font-size:12px;color:var(--mint);margin-top:8px">
      ${total>=goal?'🎉 团队目标达成！全员获得协作勋章':'💪 距离团队目标还差 '+(goal-total).toLocaleString()+' 分，再战一次吧！'}
      ${mvp&&mvp.result?'　🏆 MVP：'+mvp.name:''}
      ${done<players.length?'　（其他队友成绩同步中…）':''}
    </div>`;
}

/* ---------------- 与单人主循环对接 ---------------- */
function broadcastProgress(force){
  if(!room.code) return;
  const now=Date.now();
  if(!force && now-lastProgressAt<750) return;
  lastProgressAt=now;
  const snap=G.getLiveSnapshot();
  if(!snap) return;
  const p=room.players[me.activeId||me.id];
  if(p) Object.assign(p,snap,{online:true,lastSeen:now,activeId:me.activeId});
  send('progress',snap);
}
function onLocalJudge(){
  if(!room.code) return;
  broadcastProgress(false);
  const T=G.getT();
  if(T && Date.now()-lastJudgeAt>1500){
    lastJudgeAt=Date.now();
    renderLiveInto($('multi-live-train'));
  }
}
function onLocalFinish(){
  if(!room.code) return;
  const res=G.getCurrentResult();
  const pid=me.activeId||me.id;
  const p=room.players[pid]||makePlayer({id:pid,name:me.name,charId:me.charId});
  p.result=res; p.finished=true; p.score=res.score; p.maxCombo=res.maxCombo;
  p.perfect=res.perfect; p.kcal=res.kcal; p.combo=res.maxCombo;
  room.players[pid]=p;
  room.status='finished';
  send('finish',{result:res});
  grantTeamReward();
  renderTeamResult();
  renderLiveBoards();
}
function onLocalLeave(){
  if(!room.code) return;
  const T=G.getT();
  if(T && T.score>0) send('finish',{result:G.getCurrentResult(), aborted:true});
  else send('progress',{score:0,combo:0,perfect:0,kcal:0,energy:0,ex:'已退出',qi:0,total:0});
  hideMultiTrainingUI();
}
function onReplay(){
  if(!room.code) return false;
  if(room.hostId!==me.id){ toast('等待房主发起全员再战'); return true; }
  room.status='training'; room.startAt=Date.now()+3000;
  send('start',{stageId:room.stageId,mode:room.mode,startAt:room.startAt});
  renderAll();
  return true;
}

/* ---------------- 心跳与事件 ---------------- */
setInterval(()=>{
  if(!room.code) return;
  const now=Date.now();
  const p=room.players[me.id];
  if(p){ p.lastSeen=now; p.online=true; Object.assign(p,myMeta()); }
  if(room.players[me.activeId]) room.players[me.activeId].activeId=me.activeId;
  // 清理超时离线玩家
  Object.keys(room.players).forEach(pid=>{
    if(pid!==me.id && now-room.players[pid].lastSeen>9000) delete room.players[pid];
  });
  if(room.hostId===me.id){
    send('state',serialize());
    saveSnapshot();
  } else if(room.lastHostState && now-room.lastHostState>9000){
    room.hostId=me.id;
    toast('原房主已离线，你已接管房间');
    send('state',serialize());
  }
  if(room.status==='training' && G.getPhase()==='exercise') broadcastProgress(true);
  const badge=$('train-multi-badge');
  if(!badge.classList.contains('hidden')) badge.textContent='👥 房间 '+room.code+(room.activeId!==me.id?' · 接力中':'');
  renderLiveBoards();
  if(G.getPhase()==='result') renderTeamResult();
}, 2000);

$('btn-multi').onclick = ()=>{
  G.SFX.click();
  G.go('multi');
  renderLobby();
};
$('btn-multi-back').onclick = ()=>{
  G.SFX.click();
  if(room.code) leaveRoom();
  G.go('title');
};
$('btn-handoff').onclick = handoff;
['btn-res-map','btn-res-codex'].forEach(id=>{
  $(id).addEventListener('click',()=>{ if(room.code) leaveRoom(); });
});

window.SweatMulti = { onLocalJudge, onLocalFinish, onLocalLeave, onReplay };

// 通过邀请链接打开时自动进入对应房间
const invite = (location.search.match(/[?&]room=(\d{4})/) || [])[1];
if(invite){ G.go('multi'); renderLobby(); joinRoom(invite, true); }
})();
