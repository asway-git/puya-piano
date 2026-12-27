'use strict';
function pick(list){return list[Math.floor(Math.random()*list.length)]}
function nextKeyCard(pool,list){
  // Cover both directions and modes even in short rounds, without a predictable order.
  const least=(rows,group)=>{
    const counts=new Map();
    for(const c of list)counts.set(group(c),(counts.get(group(c))||0)+1);
    const count=c=>counts.get(group(c))||0;
    const min=Math.min(...rows.map(count));
    return rows.filter(c=>count(c)===min)
  };
  let rows=least(pool,c=>c.fifths);
  rows=least(rows,c=>Math.sign(c.fifths));
  rows=least(rows,c=>c.mode);
  return pick(rows)
}
function keyPrompt(c){
  if(!c.mode)return '';
  const other=tonics[c.mode].map((_,i)=>i-7).filter(f=>f!==c.fifths);
  const choices=[c.fifths];
  while(choices.length<4){
    const f=pick(other);
    choices.splice(Math.floor(Math.random()*(choices.length+1)),0,f);
    other.splice(other.indexOf(f),1)
  }
  return `<div class="keyQuiz"><div class="keyOptions">${choices.map(f=>btn('answerKey:'+f,keyName(f,c.mode),'','keyChoice')).join('')}</div></div>`
}
function explainKey(c){
  const f=c.fifths;
  const changes=altered(f).split('').map(l=>l+(f>0?'♯':'♭')).join('、');
  return keyName(f,c.mode)+' · '+(changes||'无升降号')
}
function setKeyAnswer(c){
  $('.scene .staff').outerHTML=staff(c);
  $('.playedInfo').textContent='';
  $('.keyQuiz').innerHTML='<strong class="success">✓ '+explainKey(c)+'</strong>';
  message('按调号弹出谱上的音')
}
function answerKey(f){
  const c=current()[0];
  if(lock||!c?.mode||round.keyOK)return;
  if(+f===c.fifths){
    round.keyOK=true;setKeyAnswer(c);save();keyboard()
  }else{
    round.miss=true;wrong=true;save();
    const el=$('[data-do="answerKey:'+f+'"]');
    el.classList.add('incorrect');el.disabled=true;
    const n=Math.abs(c.fifths);
    message(n?'再看一下，有 '+n+' 个'+(c.fifths>0?'升号':'降号'):'没有升降号，再想一想','error')
  }
}
function keyHint(c){
  $('[data-do="answerKey:'+c.fifths+'"]').classList.add('suggest');
  const f=c.fifths;
  const rule=f>0?'最后一个升音再升半音':f===-1?'一个降号':f<0?'看倒数第二个降号':'没有升降号';
  message(rule+'是 '+keyName(f,'major')+(c.mode==='minor'?'，下行三个半音找小调':''),'warning')
}
