'use strict';
// Use MIDI note numbers throughout. A flashcard additionally keeps its clef and spelling.
const natural=[0,2,4,5,7,9,11], letters='CDEFGAB';
const isBlack=n=>!natural.includes(n%12);
const pitchName=(n,flat=false)=>(flat?'C Db D Eb E F Gb G Ab A Bb B':'C C# D D# E F F# G G# A A# B').split(' ')[n%12].replace('#','♯').replace('b','♭')+(Math.floor(n/12)-1);
const tonics={
  major:'C♭ G♭ D♭ A♭ E♭ B♭ F C G D A E B F♯ C♯'.split(' '),
  minor:'A♭ E♭ B♭ F C G D A E B F♯ C♯ G♯ D♯ A♯'.split(' ')
};
const keyName=(f,mode)=>tonics[mode][f+7]+(mode==='major'?' 大调':' 小调');
const altered=f=>(f>0?'FCGDAEB':'BEADGCF').slice(0,Math.abs(f));
const alteration=(f,letter)=>altered(f).includes(letter)?Math.sign(f):0;
function nameOf(c){
  if(c.written==null)return pitchName(c.n,c.flat);
  const w=pitchName(c.written);
  return w[0]+['♭','','♯'][c.n-c.written+1]+w.slice(1)
}
function keyCard(clef,written,fifths,mode){
  return {clef,written,fifths,mode,flat:fifths<0,n:written+alteration(fifths,pitchName(written)[0])}
}
const cardId=c=>c.mode?[c.clef,c.written,c.fifths,c.mode].join('/'):[c.clef,c.n,c.flat?1:0].join('/');
function fromId(id){
  const [clef,n,f,mode]=id.split('/');
  return mode?keyCard(clef,+n,+f,mode):{clef,n:+n,flat:f==='1'}
}
function makeCards(config){
  const out=[];
  if(config.level===3){
    // Sample signatures uniformly later, independently of how many notes they alter.
    for(let f=-7;f<=7;f++)for(const mode of ['major','minor'])for(const clef of ['G','F']){
      for(const offset of natural){
        const written=(clef==='G'?60:48)+offset;
        const card=keyCard(clef,written,f,mode);
        if(!f||card.n!==written)out.push(card)
      }
    }
    return out
  }
  for(let n=config.low;n<=config.high;n++){
    if(isBlack(n)&&!config.acc) continue;
    const clefs=config.clef==='both'?(n===60?['G','F']:[n<60?'F':'G']):[config.clef];
    for(const clef of clefs) for(const flat of (isBlack(n)?[false,true]:[false])) out.push({n,flat,clef});
  }
  return out
}
function staffStep(note,clef){
  const text=nameOf(note);
  return 7*Number(text.at(-1))+letters.indexOf(text[0])-(clef==='F'?18:30)
}
// Exercises and scale diagrams use the same staff coordinates and written accidentals.
function staffPosition(note,clef){
  const step=staffStep(note,clef);
  return {step,y:134-9*step}
}
function staffNote(card,x,style,reference=card){
  const {step,y}=staffPosition(card,reference.clef),down=step>=4;
  let ledger='';
  for(let i=step<0?-2:10;step<0?i>=step:i<=step;i+=step<0?-2:2)
    ledger+='<path stroke="#35374e" stroke-width="1.75" d="M-21 '+(134-i*9)+'H21"/>';
  const letter=nameOf(card)[0],change=card.n%12-natural[letters.indexOf(letter)];
  const delta=change===-11?1:change===11?-1:change;
  const sign=!card.naturalSign&&delta===alteration(reference.fifths||0,letter)?'':['&#xe260;','&#xe261;','&#xe262;'][delta+1];
  return `<g class="glyph ${style}" transform="translate(${x} 0)" fill="currentColor">
    ${ledger}<text x="-11.8" y="${y}">&#xe0a4;</text>
    ${sign?`<text x="${style==='scaleGlyph'?-34:-41}" y="${y}">${sign}</text>`:''}
    <path stroke="currentColor" stroke-width="2.3" d="${down?'M-10.6 '+(y+2)+'v61':'M10.5 '+(y-2)+'v-61'}"/></g>`
}
function staffLines(c,end){
  const bass=c.clef==='F';
  const positions=c.fifths>0?[8,5,9,6,3,7,4]:[4,7,3,6,2,5,1];
  const signature=positions.slice(0,Math.abs(c.fifths||0)).map((s,i)=>
    `<text x="${90+16*i}" y="${134-9*(s-(bass?2:0))}">${c.fifths>0?'&#xe262;':'&#xe260;'}</text>`).join('');
  return `<g stroke="#35374e" stroke-width="1.75" stroke-linecap="round">
    ${[62,80,98,116,134].map(y=>'<path d="M15 '+y+'H'+end+'"/>').join('')}<path d="M${end} 62V134"/></g>
    <g font-family="Bravura" font-size="72" fill="#222438">
      <text x="31" y="${bass?80:116}">${bass?'&#xe062;':'&#xe050;'}</text>
      <g class="signature">${signature}</g>
    </g>`
}
function staff(c,played=null,compact=false,guidePosition=false){
  const bass=c.clef==='F',cls=played?(played.n===c.n?'correct':'compare'):'';
  const coords=[c,played].filter(Boolean).map(note=>staffPosition(note,c.clef));
  const top=Math.min(compact?12:0,...coords.map(p=>p.y-44)),bot=Math.max(compact?183:196,...coords.map(p=>p.y+44));
  const end=compact?235:365,guideHeight=coords[0].step%2?16:7;
  return `<svg class="staff ${cls}" viewBox="0 ${top} ${end+15} ${bot-top}" role="img" aria-label="${bass?'低':'高'}音谱号${c.fifths?'，'+Math.abs(c.fifths)+'个'+(c.fifths>0?'升号':'降号'):''}${played?'，按下 '+nameOf(played):''}">
  ${guidePosition?`<rect x="15" y="${coords[0].y-guideHeight/2}" width="${end-15}" height="${guideHeight}" rx="3" fill="#dcd4ff"/>`:''}
  ${staffLines(c,end)}
  <g font-family="Bravura" font-size="72">
    ${staffNote(c,compact?165:225,cls==='correct'?'played':'target')}
    ${cls==='compare'?staffNote(played,312,'played',c):''}
  </g></svg>`
}
// The original score remains untouched. In score mode, show a separate staff for the key played.
function showPlayed(n,cards){
  const target=cards.find(x=>x.n===n);
  const ref=target||cards.reduce((a,b)=>Math.abs(n-a.n)<=Math.abs(n-b.n)?a:b);
  const played=target||{n,clef:ref.clef,flat:!!ref.flat};
  if(view==='song'){
    const box=$('#liveNote');
    box.innerHTML=staff(played,played,true)+'<strong>'+nameOf(played)+'</strong>';
    box.className=target?'ok':'off';return
  }
  const scene=$('.scene');
  scene.querySelector('.staff').outerHTML=staff(ref,played);
  const feedback=scene.querySelector('.playedInfo');
  if(target)feedback.innerHTML='<b class="success">✓ '+nameOf(played)+' · 位置正确</b>';
  else feedback.innerHTML='<b>目标 '+nameOf(ref)+'</b><b class="error">按下 '+nameOf(played)+'</b>'
}
// A short original two-staff reading exercise, with chords and a sustained note.
function sampleScore(){
  const note=(s,d=1,ch=false)=>`<note>${ch?'<chord/>':''}<pitch><step>${s[0]}</step><octave>${s[1]}</octave></pitch><duration>${d}</duration><voice>${s[1]==='3'?2:1}</voice><type>${['','quarter','half','','whole'][d]}</type><staff>${s[1]==='3'?2:1}</staff></note>`;
  const data=[['C4 D4 E4 G4','C3'],['F4 A4 E4 G4','F3'],['E4 G4 D4 B4','G3'],['C4 E4 G4','C3']];
  return '<?xml version="1.0" encoding="utf-8"?><score-partwise version="4.0"><work><work-title>初见 · 双手练习</work-title></work><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">'+data.map(([up,lo],i)=>`<measure number="${i+1}">${i?'':'<attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef></attributes>'}${up.split(' ').map((v,j)=>note(v,i===3?4:1,i===3&&j>0)).join('')}<backup><duration>4</duration></backup>${note(lo,4)}</measure>`).join('')+'</part></score-partwise>'
}
// Beethoven, WoO 59. Breitkopf & Härtel, 1888, Serie 25 Nr. 298.
// Pickup and first phrase, ending on A. Durations are in sixteenth notes.
function eliseScore(){
  const theme='E5 D#5 E5 B4 Dn5 C5',a='A2 E3 A3 -:3',e='E2 E3 G#3 -:3';
  const bars=[
    ['E5 D#5','-:2'],[theme,'-:6'],
    ['A4:2 - C4 E4 A4',a],['B4:2 - E4 G#4 B4',e],
    ['C5:2 - E4 E5 D#5',a],[theme,'-:6'],
    ['A4:2 - C4 E4 A4',a],['B4:2 - E4 C5 B4',e],
    ['A4:4 -:2',a]
  ];
  function voice(line,part){
    const run=token=>!token.includes(':')&&token!=='-';
    return line.split(' ').map((item,i,items)=>{
      const [p,d=1]=item.split(':'),sharp=p.includes('#');
      const pitch=p==='-'?'<rest/>':`<pitch><step>${p[0]}</step>${sharp?'<alter>1</alter>':''}<octave>${p.at(-1)}</octave></pitch>`;
      const sign=sharp?'sharp':p.includes('n')?'natural':'';
      const before=i>0&&run(items[i-1]),after=i+1<items.length&&run(items[i+1]);
      const beam=run(item)&&(before||after)?[1,2].map(level=>`<beam number="${level}">${!before?'begin':!after?'end':'continue'}</beam>`).join(''):'';
      return `<note>${pitch}<duration>${d}</duration><voice>${part}</voice><type>${[null,'16th','eighth','eighth','quarter',null,'quarter'][d]}</type>${d%3===0?'<dot/>':''}${sign?'<accidental>'+sign+'</accidental>':''}<staff>${part}</staff>${beam}</note>`
    }).join('')
  }
  const attrs='<attributes><divisions>4</divisions><key><fifths>0</fifths><mode>minor</mode></key><time><beats>3</beats><beat-type>8</beat-type></time><staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef></attributes>';
  return '<score-partwise version="4.0"><work><work-title>致爱丽丝 · 开头选段</work-title></work><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">'+
    bars.map(([up,lo],i)=>`<measure number="${i}"${i?'':' implicit="yes"'}>${i?'':attrs}${voice(up,1)}<backup><duration>${i?6:2}</duration></backup>${voice(lo,2)}</measure>`).join('')+'</part></score-partwise>'
}
function validateScore(xml){
  if(typeof xml!=='string'||xml.length>10_000_000||/<!ENTITY/i.test(xml))throw Error('乐谱过大或包含不支持的内容');
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  if(doc.documentElement.localName!=='score-partwise'||doc.querySelector('parsererror')||!doc.querySelector('part measure note pitch'))throw Error('请导入分谱式 MusicXML 钢琴谱（score-partwise）');
  if(doc.querySelector('script,foreignObject,image,iframe,object,embed,style,link[href],a[href]')||doc.getElementsByTagName('note').length>30000)throw Error('请使用不含嵌入内容且少于三万音符的钢琴谱');
  return doc
}
async function readScore(file){
  if(file.size>10_000_000)throw Error('乐谱文件不能超过 10 MB');
  let buf=new Uint8Array(await file.arrayBuffer());
  if(buf[0]===80&&buf[1]===75){
    if(!window.fflate)await loadScript('vendor/fflate/umd/index.js');
    let size=0;
    const files=fflate.unzipSync(buf,{filter(f){
      if(!/\.(xml|musicxml)$/i.test(f.name))return false;
      size+=f.originalSize;
      if(size>12000000)throw Error('解压后的乐谱过大');
      return true;
    }});
    const manifest=files['META-INF/container.xml'];
    const name=manifest&&new DOMParser().parseFromString(fflate.strFromU8(manifest),'application/xml').querySelector('rootfile')?.getAttribute('full-path');
    buf=files[name]||files[Object.keys(files).find(k=>!k.startsWith('META-INF/'))];
    if(!buf)throw Error('压缩文件中没有找到乐谱');
  }
  const xml=new TextDecoder().decode(buf);
  const doc=validateScore(xml);
  const title=(doc.querySelector('work-title, movement-title')?.textContent.trim()||file.name.replace(/\.[^.]*$/,'')).slice(0,90);
  return {xml,title}
}
function prepareScore(xml){
  const doc=validateScore(xml);
  // Some exporters only write playback ties. Supply their matching engraving tags
  // so the renderer and the exercise iterator agree on which notes are held.
  for(const note of doc.querySelectorAll('note:has(> tie)')){
    let notation=note.querySelector('notations');
    if(!notation)notation=note.appendChild(doc.createElementNS(note.namespaceURI,'notations'));
    for(const tie of note.querySelectorAll(':scope > tie')){
      const type=tie.getAttribute('type');
      if(!['start','stop'].includes(type)||notation.querySelector('tied[type="'+type+'"]'))continue;
      const tied=doc.createElementNS(note.namespaceURI,'tied');
      tied.setAttribute('type',type);
      notation.appendChild(tied)
    }
  }
  return doc
}
function pianoPitch(obj){
  if(obj.isRest()||!obj.Pitch||obj.IsCueNote||obj.PrintObject===false)return;
  if(obj.NoteTies?.some(t=>t.StartNote&&t.StartNote!==obj&&t.Type===opensheetmusicdisplay.TieTypes.SIMPLE))return;
  const n=Math.round(69+12*Math.log2(obj.Pitch.Frequency/440));
  if(n>=21&&n<=108)return n
}
// Reuse the rendered cursor's steps, including the selected hand and unfolded repeats.
function scoreTimeline(steps,tempos){
  function millis(time){
    let lo=0,hi=tempos.length;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(tempos[mid].time<=time)lo=mid;else hi=mid
    }
    const segment=tempos[lo];
    return segment.ms+(time-segment.time)*segment.rate
  }
  const groups=[];
  for(const step of steps){
    const {time}=step,t=millis(time);
    if(!Number.isFinite(t)||t<groups.at(-1)?.t)throw Error('无法读取乐谱时间');
    const pitches=new Map();
    for(const {n,obj} of step.notes){
      const tie=obj.NoteTies?.find(t=>t.StartNote===obj&&t.Type===opensheetmusicdisplay.TieTypes.SIMPLE);
      const length=(tie?.Duration||obj.Length).RealValue;
      if(length>0&&Number.isFinite(length))pitches.set(n,Math.max(time+length,pitches.get(n)||0))
    }
    if(pitches.size)groups.push({step,t,notes:[...pitches.keys()],ends:[...pitches.values()].map(millis)})
  }
  if(!groups.length)throw Error('没有可试听的钢琴音符');
  return groups
}

// OSMD's iterator handles the timeline, including repetitions and independent voices.
async function openMusic(host,xml){
  const doc=prepareScore(xml);
  if(!window.opensheetmusicdisplay)await loadScript('vendor/opensheetmusicdisplay.min.js','high');
  if(!host.isConnected)return;
  const engine=new opensheetmusicdisplay.OpenSheetMusicDisplay(host,{
    autoResize:false,backend:'svg',drawTitle:false,drawSubtitle:false,drawComposer:false,
    drawCredits:false,drawPartNames:false,drawPartAbbreviations:false,drawLyrics:false,
    followCursor:false,drawMeasureNumbers:true,drawMetronomeMarks:false,
    cursorsOptions:[{type:0,color:'#9c7aff',alpha:.5,follow:false}]
  });
  await engine.load(doc);
  function fit(){
    engine.Zoom=host.clientWidth<600?.8:host.clientWidth<850?1:1.24;
    if(matchMedia('(orientation:landscape) and (max-height:540px)').matches)
      engine.Zoom=Math.min(engine.Zoom,Math.max(.68,host.parentElement.clientHeight/176));
    engine.EngravingRules.StretchLastSystemLine=true;
  }
  fit();
  engine.render();
  const clefs=[],active={};
  const parts=Array.from(doc.querySelectorAll('score-partwise>part'));
  for(const [m,bar] of Array.from(parts[0].querySelectorAll('measure')).entries()){
    for(const cl of bar.querySelectorAll('attributes clef')){
      active[cl.getAttribute('number')||1]=cl.querySelector('sign')?.textContent
    }
    clefs.push({...active})
  }
  const cur=engine.cursor,events=[],tempos=[];
  cur.hide();cur.reset();
  let tick=0;
  while(!cur.Iterator.EndReached&&tick<65000){
    const measure=cur.Iterator.CurrentMeasureIndex;
    // OSMD uses whole notes. Include changes during rests and held notes.
    const time=cur.Iterator.CurrentEnrolledTimestamp.RealValue,bpm=cur.Iterator.CurrentBpm;
    const rate=240000/(bpm>0?bpm:100),prevTempo=tempos.at(-1);
    if(rate!==prevTempo?.rate){
      const ms=prevTempo?prevTempo.ms+(time-prevTempo.time)*prevTempo.rate:0;
      tempos.push({time,rate,ms})
    }
    const notes=[];
    for(const obj of cur.NotesUnderCursor()){
      const n=pianoPitch(obj);
      if(n==null)continue;
      const s=engine.Sheet.Staves.indexOf(obj.ParentStaff)+1||1;
      const clef=clefs[measure]?.[s]||(s>1?'F':'G');
      const hand=engine.Sheet.Staves.length===1?(clef==='F'?'left':'right'):(s===1?'right':'left');
      notes.push({n,clef,hand,flat:obj.Pitch.AccidentalHalfTones<0,obj});
    }
    if(notes.length)events.push({tick,measure,notes,time});
    cur.next();tick++;
  }
  if(tick>=65000||!events.length)throw Error('没有可练习的钢琴音符，或乐谱过长');
  let pos=0,prev=[];
  cur.reset();
  function mark(e){
    for(const g of prev)g?.setColor?.('#252435',{applyToNoteheads:true,applyToStem:true});
    cur.hide();
    if(pos>e.tick){cur.reset();pos=0}
    while(pos<e.tick&&!cur.Iterator.EndReached){cur.next();pos++}
    cur.show();
    prev=cur.GNotesUnderCursor().filter(g=>e.notes.some(x=>x.obj===g.sourceNote));
    for(const g of prev)g?.setColor?.('#7151e6',{applyToNoteheads:true,applyToStem:true});
    const box=host.parentElement, a=box.getBoundingClientRect(), b=cur.cursorElement.getBoundingClientRect();
    if(b.bottom>a.bottom-12||b.top<a.top+12)box.scrollTop+=(b.top+b.bottom-a.top-a.bottom)/2;
    if(b.left<a.left+16||b.right>a.right-16)box.scrollLeft+=(b.left+b.right-a.left-a.right)/2;
  }
  return {engine,events,mark,timeline:steps=>scoreTimeline(steps,tempos),
    resize(e){fit();engine.render();pos=0;engine.cursor.hide();engine.cursor.reset();prev=[];mark(e)}}
}

