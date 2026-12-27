'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const app=$('#app'),modal=$('#modal');
const esc=str=>String(str??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const icons={
 store:'M4 3h12l5 5v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z M7 3v6h9V3M7 21v-8h10v8',
 pencil:'m4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4',
 music:'M9 18V6l12-3v12M9 9l12-3 M9 18c0 4-7 5-7 1s7-5 7-1 M21 15c0 4-7 5-7 1s7-5 7-1',
 piano:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2 M7 4v9h2V4m-1 9v7m7-16v9h2V4m-1 9v7',
 library:'M3 5v14M7 5v14M11 4v15M15 5l3-1 4 14-3 1z',
 stats:'M4 20v-7h3v7zM10.5 20V4h3v16zM17 20V9h3v11z',
 volume:'M11 4 6 9H3v6h3l5 5z M15 8q4 4 0 8M18.5 5q7 7 0 14',mute:'M11 4 6 9H3v6h3l5 5z M16 9l6 6m-6 0 6-6',
 settings:'M10 2h4l.8 2.6 2 .95 2.6-.7 2 3.45-1.85 2.1v3.2l1.85 2.1-2 3.45-2.6-.7-2 .95L14 22h-4l-.8-2.6-2-.95-2.6.7-2-3.45 1.85-2.1v-3.2L2.6 8.3l2-3.45 2.6.7 2-.95z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 restart:'M3 5v5h5 M3 10a9 9 0 1 1 2 8',check:'M4.5 12.5l5 5L20 6.5',x:'M6 6l12 12M6 18 18 6',
 bulb:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4',
 ear:'M3 14v-2a9 9 0 1 1 18 0v2M3 14q0-2 2-2h2v8H5q-2 0-2-2zM21 14q0-2-2-2h-2v8h2q2 0 2-2z',
 down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',
 upload:'M12 16V3M6 9l6-6 6 6M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 save:'M12 3v13M6 10l6 6 6-6M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 book:'M2 5q5-3 10 0 5-3 10 0v15q-5-3-10 0-5-3-10 0zM12 5v15',
 stop:'M5 5h14v14H5z',play:'M7 4v16l13-8z',help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17v.3',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 2v6m-3-3h6'
};
const icon=(id,size=19)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`;
const btn=(action,label,ico='',cls='btn',attr='')=>`<button type="button" class="${cls}" data-do="${action}" ${attr}>${ico?icon(ico):''}${label}</button>`;
const ib=(act,label,i)=>btn(act,'',i,'ib',`aria-label="${label}" title="${label}"`);
const levels=[null,'初级','中级','进阶','自定义'];
const presets=[null,[48,72,'both',false],[36,84,'both',true],[48,72,'both',true]];
const hands={both:'双手',right:'右手',left:'左手'};
const key='puya.piano.v1';
const defaults=()=>({v:1,cfg:{level:1,low:48,high:72,clef:'both',acc:false,count:10},labels:false,sound:true,
  cards:{},mistakes:{},songs:{},days:{},session:null});
let state=defaults(),persist=true;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.v===1)state={...state,...saved}}catch{persist=false}
// The former intermediate and advanced drills keep their existing cards.
function migrate(data){
  const level=data.cfg.level;
  if(!level||data.difficultyVersion!==2&&level===1){
    data.cfg={...defaults().cfg,count:data.cfg.count};
    if(!data.session?.review)data.session=null;
    delete data.paused
  }else if(data.difficultyVersion!==2&&level<4)data.cfg.level--;
  data.difficultyVersion=2;
  if(!data.levelStats){
    // Older cards may have been practised at several levels. Never guess their source.
    data.levelStats={};
    const legacy={total:0,good:0};
    for(const h of Object.values(data.cards||{})){
      legacy.total+=h.total;legacy.good+=h.good
    }
    if(legacy.total)data.levelStats.legacy=legacy
  }
  delete data.shown;
  return data
}
migrate(state);
let view='daily',round=state.session,player=null,toastTimer,advance,busy=false,pendingBackup,requestNo=0;
let selected=new Set(),helped=false,wrong=false,lock=false;
const builtins=new Map([
  ['elise',{title:'致爱丽丝 · 开头选段',hand:'right',xml:eliseScore()}],
  ['demo',{title:'初见 · 双手练习',hand:'both',xml:sampleScore()}]
]);
const stamp=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
function toast(t){
  $('#toast').textContent=t;$('#toast').classList.add('on');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('on'),3300)
}
function save(){
  state.session=round;
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{persist=false;toast('浏览器无法保存进度，请导出备份')}
}
function popup(title,body){
  if(view==='song')stopReplay();
  modal.innerHTML=`<div class="row"><h2>${title}</h2>${ib('close','关闭','x')}</div>${body}`;
  if(!modal.open)modal.showModal()
}
function confirmBox(title,tip,act,label){
  popup(title,`<p>${tip}</p><div class="buttons">${btn('close','取消')}${btn(act,label,'','primary')}</div>`)
}
function header(){
  $('#nav').innerHTML=[['daily','识谱练习','piano'],['explore','自由探索','music'],['library','我的曲谱','library'],['stats','学习记录','stats']].map(([a,t,i])=>btn(a,t,i,'navitem'+(a===(view==='song'?'library':view==='lesson'?'daily':view)?' active':''))).join('');
  $('#actions').innerHTML=ib('sound',state.sound?'关闭声音':'开启声音',state.sound?'volume':'mute')+ib('settings','设置与备份','settings')
}
function toggle(label,act,on){
  return `<button data-do="${act}" role="switch" aria-checked="${on}" class="switch">${label}<i></i></button>`
}
function settings(){
  popup('设置与备份',`<section class="box"><div class="row">${toggle('琴键声音','sound',state.sound)}</div>
  <div class="row">${toggle('显示琴键音名','labels',state.labels)}</div></section>
  <h3>本地数据</h3><p>乐谱和练习记录保存在当前浏览器。清除网站数据前，请先导出备份。换设备时可用备份文件恢复。</p>
  <div class="duo">${btn('backup','导出备份','save')}${btn('restore','恢复备份','upload')}</div>
  ${btn('clearHistory','清空学习记录','trash','link clearHistory')}
  <p class="credit">琴音来自 FreePats 的 Kawai 立式钢琴实录。</p>
  ${btn('guide','打开识谱教程','book','link guideline')}`)
}
function clearHistory(){
  popup('清空学习记录？',`<p>将清空当前浏览器中的答题统计、错题、复习计划、未完成的练习，以及所有曲谱的练习进度和出错小节。</p>
  <p>曲谱文件、练习设置和自由探索的弹奏记录会保留。清空后只能通过之前导出的备份恢复。</p>
  ${btn('backup','先导出备份','save','link guideline')}
  <div class="buttons">${btn('close','取消')}${btn('confirmClearHistory','确认清空','','btn danger')}</div>`)
}
function confirmClearHistory(){
  if(!modal.open||!modal.querySelector('[data-do="confirmClearHistory"]'))return;
  const data={...state,cards:{},days:{},levelStats:{},mistakes:{},session:null,songs:{}};
  delete data.paused;
  for(const [id,s] of Object.entries(state.songs)){
    data.songs[id]={...s,positions:{},errors:[]}
  }
  try{localStorage.setItem(key,JSON.stringify(data))}
  catch{popup('未能清空','<p>浏览器无法保存更改，原有学习记录已保留。</p>');return}
  state=data;round=null;pendingBackup=null;
  goto('stats');toast('学习记录已清空，曲谱和设置已保留')
}
function guide(){startLesson()}
function grade(card,ok,repeat){
  const id=cardId(card),h=state.cards[id]??={stage:0,total:0,good:0,due:0};
  h.total++;h.good+=Number(ok);
  if(ok&&h.due>Date.now())return;
  if(ok&&(repeat||h.lastMiss===stamp())&&!h.stage){h.due=Date.now()+86400000;return}
  if(!ok)h.lastMiss=stamp();
  h.stage=ok?Math.min(h.stage+1,4):0;
  h.due=ok?Date.now()+[0,1,3,7,15][h.stage]*86400000:Date.now();
}
function count(ok,kind){
  const day=state.days[stamp()]??={total:0,good:0,song:0};
  day.total++;day.good+=Number(ok);day.song+=Number(kind==='song');
  if(kind==='daily'&&!round.review){
    const result=state.levelStats[state.cfg.level]??={total:0,good:0};
    result.total++;result.good+=Number(ok)
  }
}
function dueCards(){
  return Object.keys(state.cards).filter(k=>state.cards[k].due<=Date.now()).sort((a,b)=>state.cards[a].due-state.cards[b].due)
}
function newRound(review=false){
  if(!review)delete state.paused;
  const cfg=state.cfg;
  const cards=makeCards(cfg);
  const pending=dueCards().filter(id=>review||cards.some(c=>cardId(c)===id)).map(fromId);
  let list=[],bag=[];
  if(review&&pending.length===0){toast('暂无到期的复习题');return}
  for(let i=0;i<(review?Math.min(50,pending.length):cfg.count);i++){
    if(!bag.length)bag=cards.slice();
    let c=pending[i];
    if(c)bag=bag.filter(x=>cardId(x)!==cardId(c));
    if(!c){
      const choices=bag.filter(x=>x.n!==list.at(-1)?.n);
      const pool=choices.length?choices:bag;
      c=cfg.level===3?nextKeyCard(pool,list):pick(pool);bag.splice(bag.indexOf(c),1);
    }
    list.push({...c})
  }
  round={list,idx:0,yes:0,no:0,review,miss:false,hint:false};
  save()
}
function current(){
  if(view==='song')return player?.steps[player.index]?.notes||[];
  if(view==='lesson')return [lessonCard()];
  if(view==='explore')return [{n:freeNote,clef:freeNote<60?'F':'G'}];
  return round?.list[round.idx]?[round.list[round.idx]]:[]
}
function progress(num,total,yes,no){
  return `<div class="progress"><span class="num"><b>${num}</b> / ${total}</span><div class="track"><i style="width:${num*100/total}%"></i></div><div class="counters">
  <span title="首次答对" class="yes">${icon('check',15)}</span>${yes}<span class="no" title="需复习">${icon('x',15)}</span>${no}</div></div>`
}
function topDaily(){
  return `<div class="row title dailyTitle"><div class="group"><h1>${round?.review?'到期复习':'日常练习'}</h1>
    ${round?.review?'':btn('config',levels[state.cfg.level]+icon('down',14),'','chip')}</div>
    <div class="group dailyActions">${btn('guide','识谱教程','book')}${btn('config','练习设置','sliders')}</div></div>`
}
function keyboardArea(songId){
  const songTools=songId?btn('previewSong','试听','play','tool previewSong','aria-pressed="false" disabled')+
    (state.songs[songId].kind==='take'?btn('editTake:'+songId,'继续编辑','pencil','tool'):''):'';
  return `<div class="keyboardArea"><div class="row tools"><div class="group">${btn('listen',view==='lesson'?'听目标音':'听音','ear','tool')}${btn('hint','提示','bulb','tool')}${songTools}</div>
    <div id="msg" role="status"></div>${toggle('显示音名','labels',state.labels)}</div>
    <div id="kb"></div></div>`
}
function daily(){
  if(!round)newRound();
  if(round.idx>=round.list.length){finish();return}
  const c=current()[0];
  app.innerHTML=topDaily()+`<section class="panel practice">
    ${progress(round.idx+1,round.list.length,round.yes,round.no)}
    <div class="scene">
    <div class="tag">${c.clef==='G'?'高音谱号':'低音谱号'}${c.mode?' · 找出对应的'+(c.mode==='major'?'大调':'小调'):''}</div>
    ${staff(c)}
    <div class="playedInfo" aria-live="polite"></div>
    </div>${keyPrompt(c)}${keyboardArea()}</section>
    <div class="row bottom dailyBottom">${btn('restart','重新开始','restart','link')}</div>`;
  resetInput();
  if(c.mode){
    if(round.keyOK)setKeyAnswer(c);
    else if(round.hint)keyHint(c);
    else message('先选调名，再弹出谱上的音');
    return
  }
  if(round.miss||round.hint)message('请点击亮起的正确琴键','warning');
  else message('请在琴键上弹出这个音')
}
function resetInput(){
  selected.clear();lock=false;
  helped=view==='daily'&&round.hint;
  wrong=view==='daily'?round.miss:!!player?.miss;
  keyboard()
}
function message(t,kind=''){
  const m=$('#msg');if(m){m.textContent=t;m.className=kind}
}
function keyboard(){
  const kb=$('#kb');if(!kb)return;
  const preview=view==='song'&&replay?.step;
  const cards=preview?preview.notes:current(),notes=cards.map(x=>x.n);if(!notes.length)return;
  const min=Math.min(...notes),max=Math.max(...notes);
  const free=view==='explore',lesson=view==='lesson',demo=lesson&&lessonPlayback;
  const guided=lesson&&(currentPage().guided||currentExample().follow);
  const spellings=lesson?cards.concat(currentExample().notes):cards;
  const landscape=matchMedia('(orientation:landscape) and (max-height:540px)').matches;
  const full=free||landscape;
  const compact=window.innerWidth<640;
  let lo=48,hi=72;
  if(view==='daily'&&!round.review){
    lo=Math.min(lo,state.cfg.low);hi=Math.max(hi,state.cfg.high)
  }
  if(view==='song'){
    lo=player.low;hi=player.high
  }else if(lesson){
    [lo,hi]=lessonRange(compact)
  }else if(!free&&compact&&!round.review&&state.cfg.low>=60&&state.cfg.high<=72){lo=60;hi=72}
  else if(!free&&compact&&!round.review&&state.cfg.low>=48&&state.cfg.high<=60){lo=48;hi=60}
  if(full){
    lo=21;hi=108
  }else if(!preview&&(min<lo||max>hi||!compact&&hi-lo>38||compact&&hi-lo>24)){
    const base=Math.min(96,12*Math.floor(min/12));
    lo=Math.max(21,base-(compact?0:12));hi=Math.min(108,Math.max(base+12,12*Math.ceil(max/12)));
    if(!compact&&hi-lo<24)hi=Math.min(108,lo+24);
  }
  lo=Math.max(21,lo);hi=Math.min(108,hi);
  if(isBlack(lo))lo--;if(isBlack(hi))hi++;
  const keys=Array.from({length:hi-lo+1},(_,i)=>lo+i);
  const whites=keys.filter(n=>!isBlack(n)).length;
  let idx=0;
  const minWidth=free?26:landscape?23:preview&&compact?22:compact&&lesson?Math.max(21,Math.floor((kb.clientWidth-4)/whites)):
    compact&&whites>10&&whites<=15?Math.max(21,Math.floor(kb.clientWidth/whites)):compact?31:29;
  kb.innerHTML=`<div class="board${full?' full':''}" style="--w:${100/whites}%;min-width:${whites*minWidth+4}px">${keys.map(n=>{
    const black=isBlack(n),on=preview?notes.includes(n):demo?demo.note?.n===n:selected.has(n);
    const show=!preview&&!demo&&(helped||wrong||guided)&&!(view==='daily'&&cards[0].mode&&!round.keyOK)&&notes.includes(n)&&!on;
    const spelling=demo?.note?.n===n?demo.note:spellings.find(c=>c.n===n);
    const name=pitchName(n,!!spelling?.flat);
    const label=state.labels||show||on||n%12===0||n===21?name:'';
    const x=idx-(black?.306:0);if(!black)idx++;
    return `<button data-key="${n}" class="key ${black?'black':'white'} ${show?'lit':''} ${on?'hit':''} ${n===60?'middle':''}" aria-label="${name}" style="left:${100*x/whites}%"><span>${label}</span></button>`
  }).join('')}</div>`;
  if(free){setupOverview(kb);return}
  if(kb.scrollWidth>kb.clientWidth){
    const n=demo?.note?.n??notes.find(n=>!selected.has(n))??min;
    const position=n=>kb.querySelector('[data-key="'+n+'"]').offsetLeft;
    if(preview){
      // Keep a stable keyboard until the next note or chord leaves the viewport.
      const left=position(min),right=position(max)+kb.querySelector('[data-key="'+max+'"]').offsetWidth;
      if(left<kb.scrollLeft||right>kb.scrollLeft+kb.clientWidth)kb.scrollLeft=(left+right-kb.clientWidth)/2;
      return
    }
    if(landscape){
      // Keep the same reference keys visible until the exercise needs a different register.
      const [low,high]=lesson?lessonRange(true):[min,max];
      const left=position(low)-12,right=position(high)+36;
      const center=position(60)+11-kb.clientWidth/2;
      kb.scrollLeft=right-left>kb.clientWidth?position(n)-kb.clientWidth/2:
        Math.min(left,Math.max(right-kb.clientWidth,center))
    }else kb.scrollLeft=position(n)-kb.clientWidth/2
  }
}
function hint(){
  if(view==='song')stopReplay();
  if(lock||!current().length)return;
  stopLessonDemo();helped=true;
  if(view==='daily'){round.hint=true;save()}
  else if(player){player.hint=true;saveSong()}
  if(view==='daily'&&current()[0].mode&&!round.keyOK)return keyHint(current()[0]);
  keyboard();message('提示 · '+current().map(nameOf).join('  +  '),'warning')
}
function press(n){
  if(view==='song'&&replay){stopReplay();soundNotes([n]);return}
  if(lock||!$('#kb'))return;
  if(view==='explore')return captureNote(n);
  if(view==='lesson'){stopLessonDemo();soundNotes([n]);lessonPress(n);return}
  const cards=current(),target=cards.find(c=>c.n===n),keys=new Set(cards.map(x=>x.n));
  if(!keys.size)return;
  soundNotes([n]);
  if(view==='daily'&&cards[0].mode&&!round.keyOK){
    const c=cards[0],played={n,clef:c.clef,flat:c.flat};
    $('.scene .staff').outerHTML=staff(c,played);
    $('.playedInfo').textContent='按下 '+nameOf(played);
    message('请先选择调名','warning');return
  }
  showPlayed(n,cards);
  const el=$('[data-key="'+n+'"]');
  if(el)el.querySelector('span').textContent=pitchName(n,!!target?.flat);
  if(!target){
    wrong=true;
    if(view==='daily'){round.miss=true;save()}
    else {player.miss=true;saveSong()}
    el?.classList.add('miss');setTimeout(()=>el?.classList.remove('miss'),360);
    for(const t of keys)if(!selected.has(t))$('[data-key="'+t+'"]')?.classList.add('lit');
    const diff=n-cards[0].n;
    const detail=keys.size===1?(Math.abs(diff)===12?(diff>0?'高了一个八度':'低了一个八度'):'请找 '+nameOf(cards[0])):'已保留正确的音';
    message('你按了 '+pitchName(n)+'，'+detail,'error');return
  }
  selected.add(n);el?.classList.remove('lit','miss');el?.classList.add('hit');
  if(selected.size<keys.size){
    message('已找到 '+selected.size+' / '+keys.size+' 个音','success');
    const next=$('[data-key="'+[...keys].find(x=>!selected.has(x))+'"]');
    const box=$('#kb'),rect=box.getBoundingClientRect(),k=next?.getBoundingClientRect();
    if(k&&(k.left<rect.left||k.right>rect.right))box.scrollLeft=next.offsetLeft-box.clientWidth/2;
    return
  }
  lock=true;
  const ok=!wrong&&!helped;
  message(wrong||helped?'找到了！':'正确！  '+[...keys].map(k=>nameOf(cards.find(x=>x.n===k))).join(' · '),'success');
  if(view==='daily'){
    const card=round.list[round.idx];grade(card,ok,card.retry);count(ok,'daily');
    if(!ok&&!card.retry&&round.idx+3<round.list.length&&!round.review){
      const slot=round.list.findIndex((item,i)=>i>=round.idx+3&&!item.retry&&cardId(item)===cardId(card));
      const dest=slot<0?round.idx+3:slot;
      if(!round.list[dest].retry)round.list[dest]={...card,retry:true}
    }
    round[ok?'yes':'no']++;round.idx++
    round.keyOK=round.miss=round.hint=false;save();
    advance=setTimeout(daily,680)
  }else advanceSong(ok,cards)
}
function finish(){
  const yes=round.yes,no=round.no;
  app.innerHTML=topDaily()+`<section class="panel done"><div class="badge">${icon('check',38)}</div><h1>本轮练习完成</h1>
  <p>独立答对 ${yes} 题 · 需要巩固 ${no} 题</p><div class="buttons">${btn('stats','学习记录','stats')}${btn('again','再练一轮','restart','primary')}</div></section>`
}
function config(){
  const c={...state.cfg};
  const options=(values,sel)=>values.map(([v,text])=>`<option value="${v}" ${String(v)===String(sel)?'selected':''}>${text}</option>`).join('');
  const range=Array.from({length:49},(_,i)=>[36+i,pitchName(36+i)]);
  popup('练习设置',`<form id="config"><p>选择难度，开始新一轮练习。已完成的记录会保留。</p>
  <button class="launchLesson" type="button" data-do="guide">${icon('book',21)}<span>识谱教程<small>认识五线谱，跟着提示找琴键</small></span>${icon('right',16)}</button>
  <div class="choices">${levels.slice(1).map((a,i)=>btn('level-'+(i+1),a,'','choice')).join('')}</div>
  <p id="rangeInfo"></p>
  <div id="custom">
  <label>谱号<select name="clef">${options([['G','高音谱号'],['F','低音谱号'],['both','高低音混合']],c.clef)}</select></label>
  <div id="bounds" class="duo"><label>最低音<select name="low">${options(range,c.low)}</select></label><label>最高音<select name="high">${options(range,c.high)}</select></label></div>
  <label id="accrow">包含升降号<input type="checkbox" name="acc" ${c.acc?'checked':''}></label></div>
  <label>每轮题数<select name="count">${options([5,10,15,20,30,50].map(n=>[n,n+' 题']),c.count)}</select></label>
  <label>显示琴键音名<input name="labels" type="checkbox" ${state.labels?'checked':''}></label>
  <div id="cfgWarn" class="error"></div><button class="primary wide" type="submit">开始练习</button></form>`);
  const f=$('#config'),inputs=f.elements;
  function level(i){
    c.level=i;
    $$('.choice').forEach((el,j)=>el.classList.toggle('chosen',j+1===i));
    $('#rangeInfo').textContent=['','高低音谱号混合 · C3 至 C5 的白键','加入临时升降号与加线音 · C2 至 C6','辨认调号 · 选出对应的大调或小调，再按调号弹奏','自由设置音域、谱号和升降号'][i];
    $('#custom').hidden=i!==4;
    $('#cfgWarn').textContent=''
  }
  level(c.level);
  $$('.choice').forEach((el,i)=>el.onclick=()=>level(i+1));
  f.onsubmit=e=>{
    e.preventDefault();const fd=new FormData(f);
    const [low,high,clef,acc]=c.level===4?[+fd.get('low'),+fd.get('high'),fd.get('clef'),fd.has('acc')]:
      presets[c.level];
    const cfg={level:c.level,low,high,clef,acc,count:+fd.get('count')};
    if(low>high||!makeCards(cfg).length){$('#cfgWarn').textContent='请检查音域，至少包含一个可练习的音。';return}
    state.cfg=cfg;state.labels=fd.has('labels');newRound();goto('daily')
  }
}
function accuracy({total,good}){
  return total?Math.round(good*1000/total)/10+'%':'—'
}
function stats(){
  const today=state.days[stamp()]||{total:0,good:0},due=dueCards();
  const legacy=state.levelStats.legacy;
  const metrics=[['今日练习',today.total,'题'],['今日正确率',accuracy(today),''],['到期复习',due.length,'个'],['累计练习',Object.keys(state.days).length,'天']];
  app.innerHTML=`<div class="row title statsTitle"><h1>学习记录</h1>
    <div class="group historyActions">
      ${btn('backup','导出备份','save')}${btn('importHistory','导入学习记录','upload')}${btn('clearHistory','清空学习记录','trash','btn clearHistory')}
    </div></div>
    <div class="metrics">${metrics.map(([a,b,c])=>`<div class="panel"><small>${a}</small><strong>${b}</strong> ${c}</div>`).join('')}</div>
    <section class="panel list levelSummary"><div class="row"><h2>各难度累计表现</h2>${btn('review','复习到期音符','restart','primary',due.length?'':'disabled')}</div>
    <table aria-label="各难度累计表现"><thead><tr><th>难度</th><th>练习音符数</th><th>首次答对</th><th>正确率</th></tr></thead>
    <tbody>${levels.slice(1).map((label,i)=>{
      const r=state.levelStats[i+1]||{total:0,good:0};
      return `<tr data-level="${i+1}"><th scope="row">${label}</th><td>${r.total}</td><td>${r.good}</td>
      <td><div class="rate"><div class="track" aria-hidden="true"><i style="width:${r.total?accuracy(r):'0%'}"></i></div><b>${accuracy(r)}</b></div></td></tr>`
    }).join('')}</tbody></table>
    <p>每完成一道识谱题计 1 个音符。首次答对且未看提示才算正确。独立复习和跟谱不计入此表。</p>
    ${legacy?.total?`<p>旧版有 ${legacy.total} 个音符未记录难度，正确率为 ${accuracy(legacy)}，未计入上表。</p>`:''}</section>
    <div class="row bottom statsBottom">${btn('daily','去练习','next','link')}</div>`
}
// Keep scores out of localStorage. A practice answer only writes small metadata.
let dbPromise;
function scores(mode,work){
  dbPromise??=new Promise((resolve,reject)=>{
    const r=indexedDB.open('puya-v1',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('scores');
    r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
  });
  return dbPromise.then(db=>new Promise((resolve,reject)=>{
    const tx=db.transaction('scores',mode);
    const result=work(tx.objectStore('scores'));
    tx.oncomplete=()=>resolve(result?.result);tx.onabort=()=>reject(tx.error)
  }))
}
const getScore=id=>builtins.has(id)?Promise.resolve(builtins.get(id).xml):scores('readonly',s=>s.get(id));
function songRecord(title){return {title,hand:'both',positions:{},errors:[],updated:Date.now()}}
function library(){
  const items=Object.entries(state.songs).sort((a,b)=>b[1].updated-a[1].updated);
  for(const [id,s] of builtins)if(!state.songs[id])items.push([id,songRecord(s.title)]);
  app.innerHTML=`<div class="row title"><h1>我的曲谱</h1>${btn('import','导入曲谱','upload','primary')}</div>
    <div id="drop" role="button" tabindex="0" data-do="import" class="panel"><div class="badge">${icon('music',32)}</div><h2>导入 MusicXML 乐谱</h2><p>点击选择文件，或拖放到这里</p><small>.musicxml、.xml、.mxl · 最大 10 MB</small></div>
    <section class="panel list"><div class="row"><h2>曲谱库</h2>${btn('settings','备份与恢复','settings','link')}</div>
    ${items.map(([id,s])=>{
      const h=s.positions[s.hand];
      const own=s.kind==='take';
      return `<div class="row piece${own?' ownPiece':''}"><button type="button" class="openPiece" data-do="open:${id}">
      <span class="pieceArt">${icon(own?'pencil':'music',25)}</span><span class="grow"><strong>${esc(s.title)}</strong>
      <small>${own?'自编 · ':id==='elise'?'贝多芬 · ':builtins.has(id)?'内置示例 · ':''}${!h?'未开始':h.idx>=h.len?'已完成':hands[s.hand]+' · 第 '+(h.bar+1)+(own?' 组':' 小节')+' · '+Math.floor(h.idx/h.len*100)+'%'}</small>
      </span>${icon('right')}</button>
      ${builtins.has(id)?'':ib('remove:'+id,'移除曲谱','trash')}</div>`
    }).join('')}</section>`;
  const drop=$('#drop');
  drop.ondragover=e=>{e.preventDefault();drop.classList.add('drag')};drop.ondragleave=()=>drop.classList.remove('drag');
  drop.ondrop=e=>{e.preventDefault();drop.classList.remove('drag');safe(()=>importFile(e.dataTransfer.files[0]))};
  drop.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')$('#file').click()}
}
async function importFile(file){
  if(!file||busy)return;busy=true;
  try{
    const {title,xml}=await readScore(file);
    const id=Date.now().toString(36);
    await scores('readwrite',s=>s.put(xml,id));
    state.songs[id]=songRecord(title);save();await playSong(id)
  }finally{busy=false}
}
function saveSong(){
  if(!player)return;
  const {song,steps,index,miss,hint,yes,no}=player;
  song.positions[song.hand]={idx:index,len:steps.length,bar:steps[Math.min(index,steps.length-1)].measure,miss,hint,yes,no};
  song.updated=Date.now();save()
}
async function playSong(id){
  leave();view='song';header();window.scrollTo(0,0);
  const token=requestNo;
  const song=state.songs[id]??={...songRecord(builtins.get(id).title),hand:builtins.get(id).hand};
  app.innerHTML=`<div class="row title songTitle">${ib('library','返回曲谱库','back')}<h1 class="grow">${esc(song.title)}</h1><select id="hand" aria-label="练习手">${Object.entries(hands).map(([v,l])=>`<option value="${v}">${l}练习</option>`).join('')}</select></div>
  <section class="panel practice song"><div id="pHead">正在读取乐谱…<progress class="scoreLoad" aria-label="正在读取乐谱"></progress></div><div class="scoreRow"><div id="sheetWrap"><div id="sheet"></div></div><aside id="livePanel"><small>刚才按下</small><div id="liveNote" aria-live="polite">—</div></aside></div>
  ${keyboardArea(id)}</section><div class="row bottom">${btn('prev','上一步','back','link')}<span id="where"></span>${btn('restart','重新开始','restart','link')}</div>`;
  try{
    $('#hand').disabled=true;$('[data-do="restart"]').disabled=true;
    const host=$('#sheet'),xml=await getScore(id);if(requestNo!==token)return;
    const music=song.kind==='take'?openTakeMusic(host.parentElement,parseTake(xml)):await openMusic(host,xml);if(requestNo!==token)return;
    player={id,song,music};
    $('#hand').disabled=false;$('.previewSong').disabled=false;$('[data-do="restart"]').disabled=false;
    $('#hand').onchange=e=>chooseHand(e.target.value);
    chooseHand(song.hand)
  }catch(e){
    if(requestNo!==token)return;
    const missing=song.kind!=='take'&&!window.opensheetmusicdisplay;
    goto('library');toast(missing?'曲谱组件加载失败，请联网后重新打开曲谱':'无法读取这份乐谱，请检查 MusicXML 内容。')
  }
}
function chooseHand(hand,reset=false){
  stopReplay();
  clearTimeout(advance);
  const {song,music}=player;
  const steps=music.events.map(e=>({...e,notes:e.notes.filter(n=>hand==='both'||n.hand===hand)})).filter(e=>e.notes.length);
  if(!steps.length){toast('该谱表没有可练习的音符');$('#hand').value=song.hand;if(!player.steps)return chooseHand('both');return songStep()}
  const h=song.positions[hand];
  const resume=!reset&&h&&h.idx<steps.length;
  song.hand=hand;$('#hand').value=hand;
  const all=steps.flatMap(e=>e.notes.map(x=>x.n));
  player.low=Math.max(21,Math.floor(all.reduce((a,b)=>Math.min(a,b),60)/12)*12);
  player.high=Math.min(108,Math.ceil(all.reduce((a,b)=>Math.max(a,b),60)/12)*12);
  if(player.high===player.low)player.high+=12;
  Object.assign(player,{steps,index:resume?h.idx:0,yes:resume?h.yes:0,no:resume?h.no:0,miss:resume&&h.miss,hint:resume&&h.hint});
  saveSong();songStep()
}
function songStep(){
  const {music,steps,index,yes,no}=player;
  if(index>=steps.length){
    $('#pHead').innerHTML=progress(steps.length,steps.length,yes,no);
    lock=true;
    $('#kb').innerHTML='';message('本曲已完成','success');
    const bars=player.song.errors.slice().sort((a,b)=>a-b).map(i=>i+1);
    popup('本曲练习完成',`<p>独立答对 ${yes} 组，需巩固 ${no} 组。</p>${bars.length?'<p>本曲曾出错的'+(player.song.kind==='take'?'音组':'小节')+' · '+bars.join('、')+'</p>':''}<div class="buttons">${btn('library','回到曲谱库')}${btn('again','再练一次','restart','primary')}</div>`);return
  }
  const step=steps[index];
  $('#pHead').innerHTML=progress(index+1,steps.length,yes,no);
  $('#where').textContent='第 '+(step.measure+1)+(player.song.kind==='take'?' 组 · ':' 小节 · ')+hands[player.song.hand];
  music.mark(step);resetInput();helped=!!player.hint;if(helped)keyboard();
  const total=new Set(step.notes.map(c=>c.n)).size;
  message(total>1?'找齐高亮的 '+total+' 个音，可逐个点击':'请弹出高亮的音')
}
function advanceSong(ok,cards){
  const p=player;
  if(p.miss){
    const m=p.steps[p.index].measure;if(!p.song.errors.includes(m))p.song.errors.push(m);
    if(cards.length===1){
      const id=cardId(cards[0]);state.mistakes[id]=(state.mistakes[id]||0)+1;
      if(state.mistakes[id]>=2){
        state.mistakes[id]=0;
        const h=state.cards[id]??={total:0,good:0};h.due=Date.now();h.stage=0;
        toast(nameOf(cards[0])+' 已加入日常复习')
      }
    }
  }
  p[ok?'yes':'no']++;count(ok,'song');p.miss=p.hint=false;p.index++;saveSong();
  advance=setTimeout(songStep,480)
}
async function backup(){
  const data=JSON.parse(JSON.stringify(state));
  const files={};
  for(const id of Object.keys(data.songs))if(!builtins.has(id)){
    files[id]=await getScore(id);if(!files[id])throw Error('曲谱库缺少文件，备份未完成')
  }
  const blob=new Blob([JSON.stringify({type:'puya-backup',data,files})],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='谱芽备份-'+stamp()+'.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);toast('已生成备份文件')
}
const validCard=c=>c&&Number.isInteger(c.n)&&c.n>=21&&c.n<=108&&['G','F'].includes(c.clef)&&
  (c.mode==null?c.fifths==null&&c.written==null:
   ['major','minor'].includes(c.mode)&&Number.isInteger(c.fifths)&&Math.abs(c.fifths)<=7&&
   Number.isInteger(c.written)&&c.written>=48&&c.written<72&&!isBlack(c.written)&&keyCard(c.clef,c.written,c.fifths,c.mode).n===c.n);
const uint=v=>Number.isSafeInteger(v)&&v>=0;
function validBackup(x){
  const d=x.data;
  if(x.type!=='puya-backup'||d?.v!==1||!d.cfg||!x.files)return false;
  const c=d.cfg;
  if(!uint(c.level)||c.level>4||!uint(c.low)||!uint(c.high)||c.low<36||c.high>84||!['G','F','both'].includes(c.clef)||!uint(c.count)||c.count<1||c.count>50||!makeCards(c).length)return false;
  for(const o of [d.songs,d.cards,d.days,d.mistakes,x.files])if(o?.constructor!==Object)return false;
  for(const [id,s] of Object.entries(d.songs)){
    if(!/^[a-z0-9]{1,20}$/.test(id)||typeof s.title!=='string'||!Object.hasOwn(hands,s.hand)||!Array.isArray(s.errors)||!s.errors.every(uint)||s.positions?.constructor!==Object)return false;
    for(const pos of Object.values(s.positions))if(![pos.len,pos.bar,pos.idx,pos.yes,pos.no].every(uint))return false;
    if(s.kind==='take'){
      if(builtins.has(id))return false;
      parseTake(x.files[id])
    }else if(!builtins.has(id))validateScore(x.files[id])
  }
  if(Object.keys(x.files).some(k=>!Object.hasOwn(d.songs,k)))return false;
  for(const [k,h] of Object.entries(d.cards))if(!validCard(fromId(k))||![h.total,h.good,h.due,h.stage].every(uint))return false;
  if(!Object.values(d.days).every(h=>uint(h.total)&&uint(h.good)&&uint(h.song)))return false;
  if(d.levelStats!==undefined&&(d.levelStats?.constructor!==Object||
    !Object.entries(d.levelStats).every(([id,r])=>['1','2','3','4','legacy'].includes(id)&&uint(r.total)&&uint(r.good)&&r.good<=r.total)))return false;
  if(!Object.values(d.mistakes).every(uint))return false;
  return [d.session,d.paused].every(r=>!r||([r.idx,r.yes,r.no].every(uint)&&Array.isArray(r.list)&&r.list.length>0&&r.list.length<=50&&r.list.every(validCard)))
}
async function readBackup(file){
  const x=JSON.parse(await file.text());
  if(!validBackup(x))throw Error();
  return x
}
// History-only imports never write to the score store or change practice settings.
let pendingHistory=null;
async function importHistoryFile(file){
  if(!file)return;
  pendingHistory=null;
  try{
    const {data,files}=await readBackup(file);
    migrate(data);
    const matches=[];
    for(const [id,song] of Object.entries(data.songs)){
      if(builtins.has(id)||Object.hasOwn(state.songs,id)&&await getScore(id)===files[id])matches.push([id,song])
    }
    if(view!=='stats')return;
    const sameConfig=['level','low','high','acc','clef','count'].every(k=>data.cfg[k]===state.cfg[k]);
    pendingHistory={data,matches,sameConfig};
    popup('导入学习记录？',`<p>备份包含 ${Object.keys(data.days).length} 天的学习记录。导入会替换当前统计、错题、复习计划和 ${matches.length} 份匹配曲谱的练习进度。</p>
      <p>保留本机的曲谱文件和设置。未匹配的曲谱进度不变。${sameConfig?'当前练习将替换为备份中的练习。':'练习设置不同，导入后将开始新一轮。'}</p>
      ${btn('backup','先导出当前备份','save','link guideline')}
      <div class="buttons">${btn('close','取消')}${btn('confirmHistory','确认导入','','primary')}</div>`)
  }catch{toast('无法导入，请选择由谱芽导出的完整 JSON 备份')}
}
function confirmHistory(){
  if(!pendingHistory||!modal.open||!modal.querySelector('[data-do="confirmHistory"]'))return;
  const {data,matches,sameConfig}=pendingHistory;
  const {days,cards,mistakes,levelStats}=data;
  const next={...state,days,cards,mistakes,levelStats,songs:{...state.songs},session:sameConfig?data.session:null};
  delete next.paused;
  if(sameConfig&&data.paused)next.paused=data.paused;
  for(const [id,s] of matches){
    const song=state.songs[id]||{...songRecord(builtins.get(id).title),hand:builtins.get(id).hand};
    next.songs[id]={...song,positions:s.positions,errors:s.errors,updated:s.updated}
  }
  try{localStorage.setItem(key,JSON.stringify(next))}
  catch{popup('未能导入','<p>浏览器无法保存更改，原有学习记录已保留。</p>');return}
  state=next;round=state.session;pendingHistory=null;
  goto('stats');toast('已导入学习记录')
}
async function restore(file){
  if(!file)return;
  try{
    const x=await readBackup(file);
    pendingBackup=x;
    confirmBox('恢复本地备份','备份包含 '+Object.keys(x.data.songs).length+' 份曲谱记录，将替换本机现有的曲谱与学习进度。建议先导出当前备份。','confirmRestore','确认恢复')
  }catch{toast('无法恢复，请选择完整的谱芽备份文件')}
}
async function commitRestore(){
  if(!pendingBackup)return;
  const {data,files}=pendingBackup;
  migrate(data);
  const serial=JSON.stringify(data);
  localStorage.setItem(key,serial);
  try{
    await scores('readwrite',s=>{
      for(const id of Object.keys(state.songs))if(!Object.hasOwn(files,id))s.delete(id);
      for(const [id,xml] of Object.entries(files))s.put(xml,id)
    })
  }catch(e){save();throw e}
  state=data;round=state.session;pendingBackup=null;takeBinding=null;goto('library');toast('已恢复曲谱和学习进度')
}
function leave(){
  clearTimeout(advance);clearTimeout(toastTimer);$('#toast').classList.remove('on');
  if(view==='explore'){resetTouches();stopReplay();silence()}
  if(view==='song')stopReplay();
  if(view==='lesson'){stopLessonDemo();silence()}
  requestNo++;modal.close();lock=false;
  player?.music.engine?.clear();player=null
}
function goto(v){
  leave();view=v;header();({daily,stats,library,explore})[v]();window.scrollTo(0,0)
}
async function safe(fn){try{await fn()}catch(e){console.error(e);toast(e instanceof TypeError?'操作失败，请检查文件和浏览器存储权限':(e.message||'操作失败，请重试').slice(0,65))}}
const actions={
  daily:()=>{
    if(round?.review){
      if(state.paused){round=state.paused;delete state.paused;save()}
      else newRound()
    }
    goto('daily')
  },
  library:()=>goto('library'),stats:()=>goto('stats'),settings,guide,config,backup,
  close:()=>modal.close(),hint,clearHistory,confirmClearHistory,
  importHistory:()=>$('#historyFile').click(),confirmHistory,
  sound:()=>{state.sound=!state.sound;if(!state.sound){stopReplay();stopLessonDemo();silence()}save();header();if(modal.open)settings();else toast(state.sound?'琴键声音已开启':'琴键声音已关闭')},
  labels:()=>{state.labels=!state.labels;save();$$('[data-do="labels"]').forEach(b=>b.setAttribute('aria-checked',state.labels));if(!lock)keyboard()},
  listen:()=>{if(view==='song')stopReplay();stopLessonDemo();if(!lock)soundNotes(current().map(c=>c.n),true)},
  restart:()=>confirmBox('重新开始练习','将从头开始，已记录的学习数据会保留。','again','重新开始'),
  again:()=>{modal.close();if(view==='song'&&player)chooseHand(player.song.hand,true);else{newRound();goto('daily')}},
  lastLesson:()=>turnLesson(-1),nextLesson:()=>turnLesson(1),
  lessonDemo:()=>playLessonDemo(),lessonTone:playLessonDemo,
  explore:()=>goto('explore'),replay:replayPiano,previewSong:replayPiano,answerKey,
  clearTake:()=>takeSource()&&unsavedTake()
    ?confirmBox('新建曲谱？','当前修改尚未保存。新建后，曲谱库里仍会保留上次保存的版本。','confirmNewTake','放弃修改并新建')
    :clearTake(),
  confirmNewTake:()=>{modal.close();clearTake()},
  saveTake:()=>saveTakeDialog(),editTake,loadTake,saveCopy:()=>saveTakeDialog(true),
  cancelEdit,insertBefore:()=>chooseInsert('before'),insertAfter:()=>chooseInsert('after'),deleteNote,undoTakeEdit,
  returnDaily:()=>goto('daily'),
  prev:()=>{stopReplay();if(!player||!player.index)return;clearTimeout(advance);player.index--;player.miss=player.hint=false;saveSong();songStep()},
  review:()=>{if(round&&!round.review&&round.idx<round.list.length)state.paused=round;newRound(true);goto('daily')},
  import:()=>$('#file').click(),restore:()=>$('#restore').click(),confirmRestore:commitRestore,
  open:playSong,remove:id=>confirmBox('移除曲谱','将移除《'+esc(state.songs[id].title)+'》及其跟谱进度，日常复习记录将保留。','delete:'+id,'确认移除'),
  delete:async id=>{await scores('readwrite',s=>s.delete(id));delete state.songs[id];save();goto('library')}
};
const heldPointers=new Map();
document.addEventListener('pointerdown',e=>{
  const k=e.target.closest('[data-key]');
  if(k&&e.button===0&&!modal.open){
    e.preventDefault();
    if(view==='explore'&&e.pointerType==='touch'){
      startTouch(e,+k.dataset.key);return
    }
    if(e.pointerType==='touch'&&$('#kb').scrollWidth>$('#kb').clientWidth){
      heldPointers.set(e.pointerId,{k,x:e.clientX});return
    }
    press(+k.dataset.key)
  }
});
document.addEventListener('pointercancel',e=>{
  heldPointers.delete(e.pointerId);endTouch(e,true)
});
document.addEventListener('pointerup',e=>{
  endTouch(e,false);
  const p=heldPointers.get(e.pointerId);heldPointers.delete(e.pointerId);
  if(p?.k.isConnected&&Math.abs(p.x-e.clientX)<10)press(+p.k.dataset.key)
});
document.addEventListener('click',e=>{
  const k=e.target.closest('[data-key]');
  if(k&&e.detail===0&&!modal.open){press(+k.dataset.key);return}
  const a=e.target.closest('[data-do]')?.dataset.do;if(!a)return;
  const [act,v]=a.split(':');if(Object.hasOwn(actions,act))safe(()=>actions[act](v))
});
for(const [id,fn] of [['file',importFile],['restore',restore],['historyFile',importHistoryFile]])$('#'+id).onchange=e=>{
  const file=e.target.files[0];e.target.value='';safe(()=>fn(file))
};
modal.addEventListener('click',e=>{if(e.target!==modal)return;const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()});
modal.addEventListener('close',()=>{pendingHistory=null});
let resizeTimer;
window.addEventListener('resize',()=>{
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(()=>{
    if(player&&player.index<player.steps.length)player.music.resize(replay?.step||player.steps[player.index]);
    if(view==='explore')drawTake();
    if(!lock)keyboard()
  },150)
});
document.addEventListener('DOMContentLoaded',()=>startup.start(()=>{
  goto('daily');
  if(!persist)toast('浏览器存储不可用，请在离开前导出备份');
  // Don't hold the browser's page load event open for the background sample bank.
  bankProgress();
  const warm=()=>warmPiano().then(prepareOffline);
  if(document.readyState==='complete')warm();
  else window.addEventListener('load',warm,{once:true})
}));

// Keep the development server uncached unless explicitly testing offline mode.
async function prepareOffline(){
  if(!$('#mainStyle')||!navigator.serviceWorker||
    !(location.protocol==='https:'||location.search==='?offline=1'))return;
  try{
    const first=!navigator.serviceWorker.controller;
    await navigator.serviceWorker.register('sw.js');
    if(first){
      const reg=await navigator.serviceWorker.ready;
      const urls=performance.getEntriesByType('resource').map(r=>r.name);
      reg.active.postMessage({type:'remember',urls:[location.href,...urls]})
    }
  }catch{ /* Private browsing can disable offline storage. */ }
}
