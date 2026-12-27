'use strict';
// One page-local take. Pauses spent outside this view or listening to the take do not count.
const take=[],takeLimit=100;
let takeBinding=null;
function takeSource(){
  const song=takeBinding&&state.songs[takeBinding.id];
  return song?.kind==='take'?song:null
}
function parseTake(raw){
  const entries=JSON.parse(raw);
  if(!Array.isArray(entries)||!entries.length||entries.length>takeLimit)throw Error('弹奏记录长度无效');
  let prev=-1;
  for(const {notes,t} of entries){
    if(!Number.isFinite(t)||t<0||t<prev||!Array.isArray(notes)||!notes.length||
      notes.length>88||new Set(notes).size!==notes.length||
      !notes.every(n=>Number.isInteger(n)&&n>=21&&n<=108))throw Error('弹奏记录内容无效');
    prev=t
  }
  return entries
}
function unsavedTake(){
  return take.length&&(!takeSource()||JSON.stringify(take)!==takeBinding.raw)
}
function editTake(id){
  stopReplay();
  if(unsavedTake()){
    if(takeBinding?.id===id)return goto('explore');
    popup('自由探索中有未保存的内容',`<p>打开其他曲谱会替换当前弹奏。可以先返回自由探索保存。</p>
      <div class="buttons">${btn('explore','返回自由探索')}${btn('loadTake:'+id,'放弃并打开','','btn danger')}</div>`);
    return
  }
  return loadTake(id)
}
async function loadTake(id){
  if(state.songs[id]?.kind!=='take')return;
  const token=requestNo,raw=await getScore(id);
  if(token!==requestNo)return;
  const entries=parseTake(raw);
  take.splice(0,take.length,...entries);
  takeBinding={id,raw};previousTake=null;lastPress=null;freeCenter=middleSpot;
  goto('explore');
  const el=$('#kb .hit');
  if(el)$('#kb').scrollLeft=el.offsetLeft-($('#kb').clientWidth-el.offsetWidth)/2
}
function saveTakeDialog(copy=false){
  if(!take.length||view!=='explore')return;
  stopReplay();resetTouches();silence();
  const source=takeSource(),update=source&&!copy,raw=JSON.stringify(take);
  const changed=update&&raw!==takeBinding.raw;
  const title=source?(copy?source.title.slice(0,35)+' · 副本':source.title):'';
  popup(update?'保存修改':copy?'另存为新曲谱':'保存到我的曲谱',`
    <form id="saveTakeForm">
      <label for="takeName">曲谱名称</label>
      <input id="takeName" type="text" maxlength="40" autocomplete="off" placeholder="例如，午后的练习" value="${esc(title)}" required>
      <p>${take.length} 组音符 · 保留和弦与回放间隔</p>
      ${changed?'<p>更新音符会重置本曲的跟谱进度。另存为新曲谱可保留原曲和进度。</p>':''}
      <div class="error" id="saveTakeError" role="alert"></div>
      <div class="buttons">${btn('close','取消')}${update?btn('saveCopy','另存为'):''}
        <button class="primary" type="submit">${update?'更新原曲':'保存曲谱'}</button></div>
    </form>`);
  const form=$('#saveTakeForm'),input=$('#takeName'),error=$('#saveTakeError');
  input.focus();input.select();
  form.onsubmit=async e=>{
    e.preventDefault();
    if(busy)return;
    const name=input.value.trim();
    if(!name){error.textContent='请填写曲谱名称';input.focus();return}
    const id=update?takeBinding.id:'t'+Date.now().toString(36);
    if(Object.entries(state.songs).some(([k,s])=>k!==id&&s.kind==='take'&&s.title===name)){
      error.textContent='已有同名自编曲谱，请换一个名称';input.focus();return
    }
    busy=true;
    const controls=[...modal.querySelectorAll('button,input')];
    controls.forEach(el=>el.disabled=true);
    try{
      const record=update&&!changed?{...source,title:name,updated:Date.now()}:{...songRecord(name),kind:'take'};
      await storeTake(id,record,raw,update?takeBinding.raw:null);
      takeBinding={id,raw};
      goto('library');toast('已保存到「我的曲谱」')
    }catch{
      error.textContent='未能保存，请检查浏览器存储空间和权限。当前弹奏仍在。';
    }finally{busy=false;controls.forEach(el=>el.disabled=false)}
  }
}
async function storeTake(id,record,raw,original){
  // Store editable pitch groups with their timestamps alongside imported scores.
  await scores('readwrite',s=>s.put(raw,id));
  const next={...state,songs:{...state.songs,[id]:record}};
  try{localStorage.setItem(key,JSON.stringify(next))}
  catch(e){
    await scores('readwrite',s=>original===null?s.delete(id):s.put(original,id));
    throw e
  }
  state=next
}
let editing=null,previousTake=null,takeFocus=-1,freeNote=60,lastPress=null,replay=null;
const insertGap=400;
// The centre of C4 is 23.5 white keys from the start of the piano.
const middleSpot=23.5/52;
let freeCenter=middleSpot;
function setupOverview(kb){
  let nav=$('#keyNav');
  if(!nav){
    nav=document.createElement('div');nav.id='keyNav';
    nav.innerHTML=`<button aria-label="移到最低音 A0">A0</button>
      <div id="keyMap" role="slider" tabindex="0" aria-label="移动琴键显示范围" aria-valuemin="0" aria-valuemax="100">
      <div class="miniKeys"></div><i></i></div>
      <button aria-label="移到最高音 C8">C8</button>
      <button class="homeKey" aria-label="回到中央 C">中央 C</button>`;
    kb.before(nav);
    let white=0;
    $('.miniKeys').innerHTML=Array.from({length:88},(_,i)=>{
      const black=isBlack(21+i),x=white-(black?.31:0);
      if(!black)white++;
      return `<b class="${black?'ebony':''}" style="left:${x*100/52}%"></b>`
    }).join('');
    const [low,high,home]=nav.querySelectorAll('button');
    low.onclick=()=>move(0);high.onclick=()=>move(1);home.onclick=()=>move(middleSpot);
    const bar=$('#keyMap');
    let offset=0;
    function drag(e){
      const rect=bar.getBoundingClientRect();
      move((e.clientX-rect.left-offset)/rect.width)
    }
    bar.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return;
      const win=bar.querySelector('i').getBoundingClientRect();
      offset=e.clientX>=win.left&&e.clientX<=win.right?e.clientX-win.left-win.width/2:0;
      bar.setPointerCapture(e.pointerId);drag(e)
    };
    bar.onpointermove=e=>{if(bar.hasPointerCapture(e.pointerId))drag(e)};
    bar.onkeydown=e=>{
      const positions={Home:0,End:1,ArrowLeft:freeCenter-7/52,ArrowRight:freeCenter+7/52};
      if(Object.hasOwn(positions,e.key)){e.preventDefault();move(positions[e.key])}
    }
  }
  function sync(){
    if(kb.scrollWidth<=kb.clientWidth)return;
    const left=kb.scrollLeft/kb.scrollWidth,width=kb.clientWidth/kb.scrollWidth;
    freeCenter=left+width/2;
    const bar=nav.querySelector('#keyMap'),win=bar.querySelector('i');
    win.style.left=left*100+'%';win.style.width=width*100+'%';
    bar.setAttribute('aria-valuenow',Math.round(100*left/(1-width)));
    const whites=kb.querySelectorAll('.white');
    const note=i=>pitchName(+whites[Math.max(0,Math.min(51,i))].dataset.key);
    bar.setAttribute('aria-valuetext',note(Math.floor(left*52))+' 至 '+note(Math.ceil((left+width)*52)-1))
  }
  function move(fraction){kb.scrollLeft=fraction*kb.scrollWidth-kb.clientWidth/2;sync()}
  nav.hidden=kb.scrollWidth<=kb.clientWidth;
  kb.onscroll=sync;
  move(freeCenter)
}
function explore(){
  resetTouches();editing=null;takeFocus=take.length-1;
  const source=takeSource();
  app.innerHTML=`<div class="row title takeTitle"><div class="group"><h1>${esc(source?.title||'自由探索')}</h1><span class="chip" id="takeCount"></span></div>
    <div id="takeStatus" aria-live="polite"></div>${btn('saveTake','保存曲谱','store','primary saveTake','disabled')}</div>
    <section class="panel practice free">
    <div id="takeScore" tabindex="0" role="region" aria-label="弹奏记录，点击音符编辑，上下滑动查看"></div>
    ${keyboardArea()}</section>
    <div class="row bottom"><span>和弦算 1 次，未保存的修改刷新后会丢失</span>${btn('returnDaily','返回练习','back','link')}</div>`;
  resetInput();bindTakeScore();
  if(take.length){lastKeys=take.at(-1).notes;displayNotes(lastKeys)}
  takeControls();drawTake()
}
function takeControls(){
  const controls=$('.free .tools .group');
  controls.classList.toggle('editActions',!!editing);
  if(editing){
    const {index,pitch,side}=editing,notes=take[index].notes;
    const menu=notes.length===1?'':`<select id="editPart" aria-label="编辑范围" ${side?'disabled':''}><option value="">整个和弦</option>
      ${notes.map(n=>`<option value="${n}" ${pitch===n?'selected':''}>仅 ${pitchName(n)}</option>`).join('')}</select>`;
    const insertButton=(act,dir,label)=>btn(act,`<span>在</span>${label}插<span>入</span>`,'','tool insertTool',
      `aria-label="在选中位置${label}插入" aria-pressed="${side===dir}"`);
    controls.innerHTML=menu+insertButton('insertBefore','before','前')+insertButton('insertAfter','after','后')+
      btn('deleteNote','删除','','tool removePitch',side?'disabled':'')+btn('cancelEdit','取消','','tool');
    if(menu)$('#editPart').onchange=e=>startEdit(index,e.target.value===''?null:+e.target.value);
    message(side?'弹奏新音，插入第 '+(index+1)+' 次'+(side==='before'?'之前':'之后'):'直接弹奏可替换选中的音','warning');
    return
  }
  const disabled=take.length?'':'disabled';
  controls.innerHTML=btn('replay',replay?'停止回放':'再听一次',replay?'stop':'ear','tool',disabled)+btn('clearTake',takeSource()?'新建':'清空',takeSource()?'music':'trash','tool',takeSource()?'':disabled)+
    (previousTake&&!replay?btn('undoTakeEdit','撤销','','tool','aria-label="撤销上次编辑"'):'');
  message(replay?'正在回放…':take.length?'点音符可编辑，上下滑动查看':'弹奏后，音符会依次写在谱上')
}
function takeStatus(){
  const notes=take[takeFocus]?.notes;
  const names=notes?.map(n=>pitchName(n)).join(' + ');
  const where='第 '+(takeFocus+1)+' 次';
  const tag=editing?.side?where+(editing.side==='before'?'前插入':'后插入'):editing?'编辑'+where:replay?'回放 '+(takeFocus+1)+' / '+take.length:where;
  $('#takeStatus').innerHTML=notes?`<small>${tag}</small> <b>${names}</b>`:'<small>88 键 · A0 至 C8</small>'
}
function drawTake(){
  $('#takeCount').textContent=take.length+' / '+takeLimit+' 次';
  $('.saveTake').disabled=!take.length;
  renderTakeScore();takeStatus()
}
function startEdit(index,pitch){
  if(!take[index])return;
  resetTouches();stopReplay();silence();
  editing={index,pitch,side:null};takeFocus=index;
  const notes=pitch===null?take[index].notes:[pitch];
  displayNotes(notes);markStrike(index);takeStatus();takeControls()
}
function cancelEdit(){
  editing=null;takeFocus=take.length-1;lastPress=null;
  lastKeys=take.at(-1).notes;freeNote=lastKeys.at(-1);
  highlightKeys([]);markStrike(takeFocus,true);takeStatus();takeControls()
}
function chooseInsert(side){
  if(!editing)return;
  if(take.length>=takeLimit){toast('已录满 100 次，请先删除一组再插入');return}
  editing={...editing,side:editing.side===side?null:side};
  markStrike(editing.index,true);takeStatus();takeControls()
}
// Entries are replaced, never mutated, so a shallow copy is enough for undo and swipe cancellation.
function saveTakeEdit(){
  previousTake={entries:take.slice(),index:editing.index}
}
function finishTakeEdit(index,feedback,play=false){
  editing=null;lastPress=null;
  takeFocus=Math.min(index,take.length-1);
  lastKeys=take[takeFocus]?.notes||[60];
  freeNote=lastKeys.at(-1);
  if(play){soundNotes(lastKeys);displayNotes(lastKeys)}
  else highlightKeys([]);
  drawTake();takeControls();message(feedback,'success')
}
function undoTakeEdit(){
  if(!previousTake||replay)return;
  resetTouches();silence();
  const {entries,index}=previousTake;
  previousTake=null;
  take.splice(0,take.length,...entries);
  finishTakeEdit(index,'已撤销上次编辑')
}
function shiftTimes(from,delta){
  for(let i=from;i<take.length;i++)take[i]={...take[i],t:take[i].t+delta}
}
function deleteNote(){
  if(!editing||editing.side)return;
  resetTouches();silence();saveTakeEdit();
  const {index,pitch}=editing;
  const entry=take[index];
  if(pitch!==null&&entry.notes.length>1){
    take[index]={...entry,notes:entry.notes.filter(n=>n!==pitch)};
    finishTakeEdit(index,'已从和弦中删除 '+pitchName(pitch));return
  }
  const gap=index?entry.t-take[index-1].t:0;
  take.splice(index,1);
  if(gap)shiftTimes(index,-gap);
  finishTakeEdit(index,'已删除第 '+(index+1)+' 次弹奏')
}
function insertStrike(index,notes){
  const t=index?take[index-1].t+insertGap:take[0].t;
  shiftTimes(index,insertGap);
  take.splice(index,0,{notes,t});
  finishTakeEdit(index,'已插入第 '+(index+1)+' 次弹奏',true)
}
let lastKeys=[60];
function highlightKeys(notes){
  for(const prev of $$('#kb .hit')){
    prev.classList.remove('hit');
    const old=+prev.dataset.key;
    prev.firstElementChild.textContent=state.labels||old%12===0||old===21?pitchName(old):''
  }
  selected.clear();
  for(const n of notes){
    selected.add(n);
    const el=$('[data-key="'+n+'"]');
    el.classList.add('hit');el.firstElementChild.textContent=pitchName(n)
  }
}
function displayNotes(notes){
  freeNote=notes.at(-1);
  highlightKeys(notes);
  if(replay||editing){
    const kb=$('#kb'),keys=$$('#kb .hit');
    const left=keys[0].offsetLeft,right=keys.at(-1).offsetLeft+keys.at(-1).offsetWidth;
    if(left<kb.scrollLeft||right>kb.scrollLeft+kb.clientWidth)
      kb.scrollLeft=(left+right-kb.clientWidth)/2
  }
}
function captureNotes(notes,now=performance.now(),active=notes){
  if(replay)stopReplay();
  if(editing){
    saveTakeEdit();
    const {index,pitch,side}=editing;
    if(side)return insertStrike(index+(side==='after'?1:0),notes);
    const previous=take[index];
    const kept=pitch===null?[]:previous.notes.filter(n=>n!==pitch);
    const replacement=[...new Set([...kept,...notes])].sort((a,b)=>a-b);
    take[index]={...previous,notes:replacement};
    finishTakeEdit(index,'已替换第 '+(index+1)+' 次弹奏',true);
    return
  }
  const t=take.length?take.at(-1).t+(lastPress===null?insertGap:Math.max(.01,now-lastPress)):0;
  lastPress=now;
  const refreshControls=!take.length||previousTake;
  previousTake=null;
  // One attack occupies one slot, including all notes of a chord.
  take.push({notes,t});
  if(take.length>takeLimit)take.shift();
  takeFocus=take.length-1;lastKeys=notes;
  soundNotes(notes);displayNotes(active);drawTake();
  if(refreshControls||$('#msg').classList.contains('success'))takeControls()
}
function captureNote(n){captureNotes([n])}

// Collect near-simultaneous touch starts into a single Web Audio onset.
// Touches already sounding stay lit, but never retrigger when another finger lands.
const fingers=new Map();
let touchTimer;
function fingerNotes(){
  return [...new Set([...fingers.values()].map(f=>f.n))].sort((a,b)=>a-b)
}
function flushTouches(){
  clearTimeout(touchTimer);
  const fresh=[...fingers.values()].filter(f=>f.pending);
  if(!fresh.length)return;
  const keys=[...new Set(fresh.map(f=>f.n))].sort((a,b)=>a-b);
  // A single touch may still become a horizontal swipe after the first attack.
  if(fingers.size===1)fresh[0].before={take:take.slice(),lastKeys,lastPress,freeNote,editing,takeFocus,previousTake};
  for(const f of fresh)f.pending=false;
  captureNotes(keys,fresh[0].time,fingerNotes())
}
function startTouch(e,n){
  if(replay)stopReplay();
  for(const f of fingers.values())delete f.before;
  if(state.sound){
    try{initPiano();if(ac.state!=='running')ac.resume().catch(()=>{})}catch{}
  }
  const pending=!fingerNotes().includes(n);
  if(pending&&![...fingers.values()].some(f=>f.pending))touchTimer=setTimeout(flushTouches,25);
  fingers.set(e.pointerId,{n,pending,time:performance.now()})
}
function endTouch(e,cancelled){
  const f=fingers.get(e.pointerId);if(!f)return;
  if(!cancelled){
    if(state.sound&&ac?.state==='suspended')ac.resume().catch(()=>{});
    flushTouches()
  }
  fingers.delete(e.pointerId);
  if(cancelled&&f.before){
    silence();
    take.splice(0,take.length,...f.before.take);
    ({lastKeys,lastPress,freeNote,editing,takeFocus,previousTake}=f.before);
    drawTake();takeControls();
    if(editing){highlightKeys(editing.pitch===null?take[takeFocus].notes:[editing.pitch]);return}
  }
  const held=fingerNotes();
  if(held.length)displayNotes(held);
  else{
    if(take.length)displayNotes(lastKeys);
    highlightKeys([])
  }
}
function resetTouches(){
  clearTimeout(touchTimer);
  if(fingers.size&&view==='explore'&&$('#kb'))highlightKeys([]);
  fingers.clear()
}
window.addEventListener('blur',resetTouches);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resetTouches();if(replay?.id)stopReplay()}
});
// Keep practice selections, grading and the editor draft independent of preview.
function startSongPreview(run){
  const msg=$('#msg');
  run.restore={text:msg.textContent,kind:msg.className,live:$('#livePanel').innerHTML,
    head:$('#pHead').innerHTML,where:$('#where').textContent};
  $('.previewSong').setAttribute('aria-pressed','true');
  $('.previewSong').innerHTML=icon('stop')+'停止';
  message('准备试听…')
}
function showSongPreview(run,step,index,total){
  run.step=step;
  player.music.mark(step);
  keyboard();
  const names=[...new Set(step.notes.map(nameOf))];
  $('#livePanel small').textContent='当前音符';
  const live=$('#liveNote');
  live.className='ok';
  live.innerHTML=(names.length===1?staff(step.notes[0],step.notes[0],true):'')+
    '<strong>'+names.join(' · ')+'</strong>';
  $('#pHead').innerHTML=`<div class="progress"><span class="num"><b>${index+1}</b> / ${total}</span><div class="track"><i style="width:${(index+1)*100/total}%"></i></div><span>试听中</span></div>`;
  $('#where').textContent='第 '+(step.measure+1)+(player.song.kind==='take'?' 组 · ':' 小节 · ')+hands[player.song.hand];
  message('按琴键可停止试听')
}
function endSongPreview({restore}){
  $('.previewSong').setAttribute('aria-pressed','false');
  $('.previewSong').innerHTML=icon('play')+'试听';
  $('#livePanel').innerHTML=restore.live;
  $('#pHead').innerHTML=restore.head;
  $('#where').textContent=restore.where;
  if(player.index<player.steps.length){
    player.music.mark(player.steps[player.index]);keyboard()
  }else $('#kb').replaceChildren();
  message(restore.text,restore.kind)
}
function stopReplay(){
  if(view==='explore')lastPress=null;
  const run=replay;
  if(!run)return;
  replay=null;
  cancelAnimationFrame(run.frame);
  for(const src of run.sources)src.stop();
  if(run.id)endSongPreview(run);
  else{takeControls();takeStatus()}
}
async function replayPiano(){
  if(replay){stopReplay();return}
  const song=view==='song'&&player;
  if(!song&&(view!=='explore'||!take.length))return;
  if(song&&lock&&song.index<song.steps.length){clearTimeout(advance);songStep()}
  silence();
  const run=replay={id:song?.id,sources:[]},score=song&&song.song.kind!=='take';
  if(song)startSongPreview(run);
  else{resetTouches();lastPress=null;takeControls()}
  try{
    initPiano();
    await ac.resume();
    if(run!==replay)return;
    const groups=song?song.music.timeline(song.steps):take.slice();
    const root=n=>Math.round(n/3)*3;
    const roots=new Set(groups.flatMap(g=>g.notes.map(root)));
    const buffers=new Map(await Promise.all([...roots].map(async n=>[n,await sampleBuffer(n)])));
    if(run!==replay)return;
    const start=ac.currentTime+.04,prior=new Map(),origin=groups[0].t;
    const end=score?groups.reduce((last,g)=>Math.max(last,...g.ends),0)+160:groups.at(-1).t+1600;
    let next=0,i=0;
    function schedule({notes,t,ends}){
      const at=start+(t-origin)/1000;
      notes.forEach((n,j)=>{
        const release=ends?at+Math.max(.04,(ends[j]-t)/1000-.02):undefined;
        const prev=prior.get(n);
        if(prev&&(prev.release==null||prev.release>at))quiet(prev,at);
        const v=pianoVoice(n,buffers.get(root(n)),at,notes.length,release);
        prior.set(n,v);run.sources.push(v.src);
        if(score)v.src.onended=()=>{
          run.sources.splice(run.sources.indexOf(v.src),1);
          if(prior.get(n)===v)prior.delete(n)
        }
      })
    }
    function frame(){
      if(run!==replay)return;
      const elapsed=(ac.currentTime-start)*1000+origin;
      if(elapsed>=end){stopReplay();return}
      // Imported scores can contain thousands of notes. Only queue the next second.
      while(next<groups.length&&(!score||groups[next].t<=elapsed+1000))schedule(groups[next++]);
      while(i<groups.length&&groups[i].t<=elapsed){
        if(song)showSongPreview(run,groups[i].step,i,groups.length);
        else{
          takeFocus=i;displayNotes(groups[i].notes);
          markStrike(i,i===0);takeStatus();
          message('回放中 · '+(i+1)+' / '+groups.length+' 次')
        }
        i++
      }
      run.frame=requestAnimationFrame(frame)
    }
    frame()
  }catch{if(run===replay){stopReplay();toast(song?'无法试听，请检查曲谱内容和声音权限':'无法回放，请检查浏览器的声音权限')}}
}
function clearTake(){
  takeBinding=null;
  stopReplay();silence();take.length=0;previousTake=null;freeNote=60;lastKeys=[60];freeCenter=middleSpot;explore()
}
