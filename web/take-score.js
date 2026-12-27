'use strict';
// One column per attack. C4 and higher go on the treble staff.
// The same outline is used for every note, independently of playback timing.
function takeStack(keys,base,first){
  if(!keys.length)return null;
  const notes=keys.map(n=>{
    const name=pitchName(n),step=7*Number(name.at(-1))+letters.indexOf(name[0])-first;
    return {n,step,y:base-9*step}
  }).sort((a,b)=>a.y-b.y);
  const high=notes[0].y,low=notes.at(-1).y,down=(high+low)/2<=base-36;
  if(!down)notes.reverse();
  const stem=down?-10.6:10.6,columns=[],signs=[];
  const heads=notes.map(({n,step,y})=>{
    // Seconds and unisons use adjacent noteheads on the same stem.
    let col=0;
    while(Math.abs(columns[col]-y)<18)col++;
    columns[col]=y;
    const x=col*(down?-21:21);
    let ledger='';
    for(let j=step<0?-2:10;step<0?j>=step:j<=step;j+=step<0?-2:2)
      ledger+='<path d="M'+(x-20)+' '+(base-9*j)+'h40"/>';
    return `<g class="chordNote" data-pitch="${n}"><g stroke="currentColor" stroke-width="1.7">${ledger}</g>
      <text x="${x-11.8}" y="${y}">&#xe0a4;</text><ellipse cx="${x}" cy="${y}" rx="18" ry="12" fill="transparent" pointer-events="all"/></g>`
  });
  const left=down?-21*(columns.length-1):0;
  const accidentals=notes.filter(({n})=>isBlack(n)).map(({n,y})=>{
    let col=0;
    while(Math.abs(signs[col]-y)<55)col++;
    signs[col]=y;
    return `<text data-pitch="${n}" x="${left-39-20*col}" y="${y}">&#xe262;</text>`
  });
  const html=`<g class="${first===30?'treble':'bass'}" fill="currentColor">
    <path stroke="currentColor" stroke-width="2.3" d="M${stem} ${down?high+2:low-2}V${down?low+60:high-60}"/>
    ${heads.join('')}${accidentals.join('')}</g>`;
  return {html,high,low,left:22-left+20*signs.length,right:22+(down?0:21*(columns.length-1))}
}
function takeColumn({notes},index){
  const stacks=[takeStack(notes.filter(n=>n>=60),126,30),takeStack(notes.filter(n=>n<60),278,18)].filter(Boolean);
  const left=Math.max(...stacks.map(s=>s.left)),right=Math.max(...stacks.map(s=>s.right));
  return {index,notes,left,right,top:Math.min(...stacks.map(s=>s.high))-38,bottom:Math.max(...stacks.map(s=>s.low))+38,
    html:stacks.map(s=>s.html).join('')}
}
function takeSystem(row,scale,pixels,height,editable){
  const top=Math.min(0,...row.map(c=>c.top)),bottom=Math.max(324,...row.map(c=>c.bottom));
  const unit=Math.min(scale,height/(bottom-top)),width=pixels/unit,end=width-12;
  const lines=[54,72,90,108,126,206,224,242,260,278].map(y=>`<path d="M35 ${y}H${end}"/>`).join('');
  let x=121;
  const entries=row.map(c=>{
    const dx=c.left+c.pad/2;
    const label=c.notes.map(n=>pitchName(n)).join(' + ');
    const html=`<g class="strike" data-entry="${c.index}" ${editable?'tabindex="0" role="button"':''} aria-label="${editable?'编辑':''}第 ${c.index+1} 次，${label}" transform="translate(${x+dx} 0)">
      <rect x="${-dx}" y="${top+6}" width="${c.span}" height="${bottom-top-12}" rx="9"/>${c.html}
      <path class="insertMark before" d="M${-dx} ${top+10}V${bottom-10}"/>
      <path class="insertMark after" d="M${c.span-dx} ${top+10}V${bottom-10}"/></g>`;
    x+=c.span;
    return html
  }).join('');
  return `<svg class="takeLine" viewBox="0 ${top} ${width} ${bottom-top}" style="height:${height}px" width="100%" font-family="Bravura" font-size="72" aria-label="钢琴大谱表">
    <g stroke="#3c3c50" stroke-width="1.65" fill="none">${lines}<path d="M35 54V278 M${end} 54V278"/></g>
    <g fill="#25253b"><path d="M29 53C1 85 44 143 11 166C44 189 1 247 29 279C-5 249 36 190 5 166C36 142 -5 83 29 53Z"/>
    <text class="trebleClef" x="51" y="108">&#xe050;</text><text class="bassClef" x="51" y="224">&#xe062;</text></g>
    ${entries}</svg>`
}
function renderTakeScore(){
  const host=$('#takeScore');
  layoutTake(host,take,true);
  markStrike(takeFocus,true)
}
function layoutTake(host,entries,editable){
  const width=host.clientWidth,height=host.clientHeight;
  if(!width||!height)return;
  const scale=Math.min(height/324,width<480?.55:.83);
  const fit=width/scale-140,rows=[[]];
  let used=0;
  for(const [i,item] of entries.entries()){
    const column=takeColumn(item,i);
    column.span=Math.max(46/scale,78,column.left+column.right+18);
    column.pad=column.span-column.left-column.right;
    if(used&&used+column.span>fit){rows.push([]);used=0}
    rows.at(-1).push(column);used+=column.span
  }
  // Only replace rows whose music or dimensions changed.
  rows.forEach((row,i)=>{
    const html=takeSystem(row,scale,width,height,editable),prev=host.children[i];
    if(prev?.scoreSource===html)return;
    if(prev)prev.outerHTML=html;
    else host.insertAdjacentHTML('beforeend',html);
    host.children[i].scoreSource=html
  });
  while(host.children.length>rows.length)host.lastElementChild.remove();
}
function markStrike(index,follow=false,host=$('#takeScore')){
  const prev=host.querySelector('.current');
  const el=host.querySelector('[data-entry="'+index+'"]');
  const changeLine=prev?.parentNode!==el?.parentNode;
  prev?.classList.remove('current','editing','before','after');
  for(const head of host.querySelectorAll('.chosenPitch'))head.classList.remove('chosenPitch');
  if(!el)return;
  el.classList.add('current');
  if(editing&&host.id==='takeScore'){
    el.classList.add('editing');
    if(editing.side)el.classList.add(editing.side);
    else if(editing.pitch!=null)for(const head of el.querySelectorAll('[data-pitch="'+editing.pitch+'"]'))head.classList.add('chosenPitch')
  }
  if(follow||changeLine){
    const rect=host.getBoundingClientRect(),row=el.parentNode.getBoundingClientRect();
    if(row.bottom>rect.bottom+.5||row.top<rect.top-.5)host.scrollTop+=row.top-rect.top
  }
}
// Use actual attacks, not inferred durations or a fabricated time signature.
function openTakeMusic(host,entries){
  const events=entries.map(({notes},measure)=>({measure,notes:notes.map(n=>({
    n,clef:n<60?'F':'G',hand:n<60?'left':'right'
  }))}));
  host.classList.add('takePractice');
  host.replaceChildren();
  const render=()=>layoutTake(host,entries,false);
  const mark=step=>{
    markStrike(step.measure,true,host);
    const current=host.querySelector('.current');
    if(current){
      current.classList.toggle('leftOnly',step.notes.every(c=>c.hand==='left'));
      current.classList.toggle('rightOnly',step.notes.every(c=>c.hand==='right'))
    }
  };
  render();
  const timeline=steps=>steps.map(step=>({step,t:entries[step.measure].t,notes:step.notes.map(c=>c.n)}));
  return {events,mark,timeline,resize(step){render();mark(step)}}
}
function bindTakeScore(){
  const host=$('#takeScore');
  function choose(e){
    const el=e.target.closest('[data-entry]');if(!el)return;
    const index=+el.dataset.entry;
    const head=e.target.closest('[data-pitch]');
    startEdit(index,head&&take[index].notes.length>1?+head.dataset.pitch:null)
  }
  host.onclick=choose;
  host.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(e)}
    if(e.key==='Escape'&&editing)cancelEdit()
  }
}
