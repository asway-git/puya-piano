'use strict';
// Keep the written pitch as well as the sounding key (e.g. C♭4 and B3).
function lessonNote(name,clef,fifths){
  const written=12*(Number(name.at(-1))+1)+natural[letters.indexOf(name[0])];
  const delta=name.includes('♯')?1:name.includes('♭')?-1:0;
  return {written,n:written+delta,clef,fifths,flat:delta<0,naturalSign:name.includes('♮')}
}
function example(label,pitches,goal,task,clef='G',fifths=0){
  const parse=name=>lessonNote(name,clef,fifths);
  return {label,notes:pitches.split(' ').map(parse),target:parse(goal),task}
}
function scale(label,pitches){
  return {label,notes:pitches.split(' ').map(name=>lessonNote(name,'G',0)),follow:true}
}
function withSignature(ex,fifths){
  return {...ex,notes:ex.notes.map(c=>({...c,fifths}))}
}
const scaleExamples={
  c:scale('C 大调','C4 D4 E4 F4 G4 A4 B4 C5'),
  g:scale('G 大调','G4 A4 B4 C5 D5 E5 F♯5 G5'),
  f:scale('F 大调','F4 G4 A4 B♭4 C5 D5 E5 F5'),
  aMinor:scale('A 自然小调','A3 B3 C4 D4 E4 F4 G4 A4'),
  eMinor:scale('E 自然小调','E4 F♯4 G4 A4 B4 C5 D5 E5'),
  dMinor:scale('D 自然小调','D4 E4 F4 G4 A4 B♭4 C5 D5'),
  cMinor:scale('C 自然小调','C4 D4 E♭4 F4 G4 A♭4 B♭4 C5'),
  aHarmonic:scale('A 和声小调','A3 B3 C4 D4 E4 F4 G♯4 A4'),
  aUp:scale('A 旋律小调上行','A3 B3 C4 D4 E4 F♯4 G♯4 A4'),
  aDown:scale('A 旋律小调下行','A4 G4 F4 E4 D4 C4 B3 A3')
};

// Each page pairs a short explanation with a playable example and a keyboard task.
const lessons=[
  {title:'琴键与音名',pages:[
    {title:'先找到中央 C',guided:true,
      text:[
        '看琴键上方的黑键，它们两个一组、三个一组地重复。找到<b>两个一组</b>的黑键，紧挨着它们左边的白键就叫 <b>C</b>。',
        '钢琴中间附近的 C 叫<b>中央 C</b>，记作 C4。谱芽用紫点标出它。先听三个音，注意越往右声音越高，越往左越低。'
      ],
      examples:[example('从中央 C 出发','C4 D4 E4','C4','按下紫点标记的中央 C')]},
    {title:'七个字母，怎样排满一架钢琴？',guided:true,
      text:[
        '表示音高的名字叫<b>音名</b>。从 C 开始，每次向右走一个白键，依次是 <b>C D E F G A B</b>。再走一步，又回到字母 C。',
        '两个黑键中间的白键是 D，右边是 E。三个黑键左边的白键是 F。听一遍，再点下方任一音名，看看它在键盘上的位置。'
      ],
      examples:[example('白键的顺序','C4 D4 E4 F4 G4 A4 B4 C5','F4','找到三个黑键左边的 F4')]},
    {title:'两个 C 相隔多远？',
      text:[
        '音名后的数字帮你分清高低。每到下一个 C，数字就加 1，所以 B4 的右边是 C5。向左看，C4 的左边是 B3。',
        '从 C4 开始，连起点一起数，第八个白键就是 C5。这段距离叫<b>八度</b>。听这两个音，音高不同，却有相似的听感。'
      ],
      examples:[example('高一个八度','C4 C5','C5','弹出比中央 C 高一个八度的音'),
        example('低一个八度','C4 C3','C3','弹出比中央 C 低一个八度的音','F')]}
  ]},
  {title:'线、间与半音',pages:[
    {title:'看符头，分清线和间',guided:true,
      text:[
        '五线谱有五条横线，夹在中间的四个空隙叫<b>间</b>。线和间都从下往上数。看音符椭圆形的<b>符头</b>，横线穿过中心就是在线上。',
        '左边的高音谱号规定了各位置的音高。听 E4、F4、G4，看符头怎样从<b>第一线</b>走到<b>第一间</b>，再到第二线。这里每步都移一个白键。'
      ],
      examples:[example('线和间','E4 F4 G4','F4','从第一线 E4 向上，弹出第一间的音'),
        example('反过来读','G4 F4 E4','E4','从第一间向下，弹出第一线的音')]},
    {title:'谱上走一步，音高差多少？',steps:true,
      text:[
        '在钢琴上，向左或向右走到<b>紧邻的键</b>，黑键也算，这段距离叫<b>半音</b>。两个半音合起来叫<b>全音</b>。数距离时数走了几步，起点不算。',
        'E 到 F 中间没有黑键，只走半音。F 到 G 要经过一个黑键，走了全音。谱上都只移一个位置，听听哪两个音靠得更近。'
      ],
      examples:[example('先半音，再全音','E4 F4 G4','F4','比 E4 高半音的是哪个键？'),
        example('先全音，再半音','D4 E4 F4','E4','比 D4 高全音的是哪个键？')]},
    {title:'白键之间的两处半音',steps:true,
      text:[
        '每个八度里，白键之间有两处没有黑键，分别是 <b>E 到 F</b> 和 <b>B 到下一个 C</b>。其余相邻白键都隔一个全音。',
        '从 B3 向上走半音就到 C4。从 C4 再到 D4，中间多了一个黑键。这样数完七段，五个全音加两个半音，正好是<b>十二个半音</b>。'
      ],
      examples:[example('跨过中央 C','B3 C4 D4','B3','从中央 C 向左走半音'),
        example('听一个八度','C4 D4 E4 F4 G4 A4 B4 C5','B4','找出比 C5 低半音的白键')]}
  ]},
  {title:'高低音谱号',pages:[
    {title:'高音谱号绕着哪个音？',
      text:[
        '<b>谱号</b>写在谱表左端，给音的位置定下参照。高音谱号的卷曲部分绕着第二线，这条线就是 <b>G4</b>。往下退一个位置是 F4，再退一个是 E4。',
        '从下往上，五条线依次是 E G B D F，四个间是 F A C E。试听时看符头怎样隔着一个位置跳，试着从 G4 向两边推。'
      ],
      examples:[example('五条线','E4 G4 B4 D5 F5','G4','找出高音谱表第二线的音'),
        example('四个间','F4 A4 C5 E5','C5','高音谱表的第三间是哪个 C？')]},
    {title:'低音谱号的两个点夹着什么？',
      text:[
        '换了谱号，同一条线上的音也会变。低音谱号的两个点夹着<b>第四线 F3</b>。从中央 C 向左数白键，经过 B3、A3、G3，就能找到 F3。',
        '低音谱表的五条线依次是 G B D F A，四个间是 A C E G。记住第四线，再往上移到第四间，就是更高的 G3。'
      ],
      examples:[example('五条线','G2 B2 D3 F3 A3','F3','找到低音谱号两点之间的 F3','F'),
        example('四个间','A2 C3 E3 G3','G3','从第四线向上，找到第四间的音','F')]},
    {title:'中央 C 为什么有两种写法？',
      text:[
        '五条线不够用时，可以在上方或下方添短横线，叫<b>加线</b>。高音谱表第一线是 E4，往下一个位置是 D4，再往下的<b>下加一线</b>就是 C4。',
        '低音谱表第五线是 A3，往上经过 B3，<b>上加一线</b>也是 C4。切换两种谱号听一听，最后一个音都落在同一个白键上。'
      ],
      examples:[example('低音谱号','A3 B3 C4','C4','弹出低音谱表上加一线的音','F'),
        example('高音谱号','E4 D4 C4','C4','弹出高音谱表下加一线的音')]}
  ]},
  {title:'升降号与还原号',pages:[
    {title:'符头不动，琴键移半音',steps:true,
      text:[
        '先看符头在哪条线或哪个间，再看它左边的记号。<b>♯</b> 读作「升」，从原键往右移半音。<b>♭</b> 读作「降」，往左移半音。',
        'C4 和 D4 相隔全音。把这段距离分成两步，C4 升半音叫 C♯4，D4 降半音叫 D♭4。切换示范，留意中间那个音。'
      ],
      examples:[example('从 C 往右','C4 C♯4 D4','C♯4','从 C4 升半音，弹出 C♯4'),
        example('从 D 往左','D4 D♭4 C4','D♭4','从 D4 降半音，弹出 D♭4')]},
    {title:'同一个黑键，两种写法',
      text:[
        'C♯4 的符头写在 C 的位置，D♭4 的符头写在 D 的位置。它们在钢琴上<b>同音、同键</b>，名字却告诉你从哪个音改变而来。',
        '这能帮你看清音名的顺序。比如从 D 到 E 之间插入一个升高的 D，可以写 D♯。如果要表达 E 降低了半音，就写 E♭。'
      ],
      examples:[example('C♯ 和 D♭','C♯4 D♭4','D♭4','对照谱上的 D♭4，找到它的黑键'),
        example('D♯ 和 E♭','D♯4 E♭4','E♭4','找到 D♯4 和 E♭4 共用的键')]},
    {title:'升降后也可能是白键',steps:true,
      text:[
        '升降号规定的是<b>移动的方向和距离</b>。先找原来的音，再移动到最近的键。E 和 F 之间没有黑键，所以 E♯4 要弹白键 F4。',
        'B 和 C 也紧挨着。C4 下降半音写作 C♭4，符头还在下加一线，实际按的是左边的 B3。注意数字也随琴键的位置变了。'
      ],
      examples:[example('升 E','E4 E♯4','E♯4','把 E4 升高半音，按对应的白键'),
        example('降 C','C4 C♭4','C♭4','把 C4 降低半音，按对应的白键')]},
    {title:'一个升号能管多久？',steps:true,
      text:[
        '竖着穿过五条线的短线叫<b>小节线</b>，把音乐分成一个个小节。音符前的升降号叫临时记号，通常管到本小节结束，只影响同一谱表上同一高度的同名音。',
        '<b>还原号 ♮</b> 把音变回原来的白键音。听 F♯4 回到 F4，符头一直在第一间。后面同一个 F4 也弹白键，直到再遇到新记号或跨过小节线。'
      ],
      examples:[example('还原 F','F♯4 F♮4','F♮4','读出还原号，弹出 F4'),
        example('还原 B','B♭4 B♮4','B♮4','看清还原号，弹出 B4')]}
  ]},
  {title:'大调与小调音阶',pages:[
    {title:'为什么 C 大调全用白键？',
      text:[
        '把一组音按高低排好，就得到<b>音阶</b>。听 C4 到 C5，最后的 C 听起来像回到了起点。作为中心的音叫<b>主音</b>，从它开始数，第几个音就叫第几级。',
        '自然大调的走法是<b>全全半，全全全半</b>。从 C 数白键，第 3 到 4 级是 E 到 F，第 7 到 8 级是 B 到 C，半音恰好都在需要的位置。'
      ],
      examples:[scaleExamples.c,scaleExamples.g,scaleExamples.f]},
    {title:'换个起点，为什么要用黑键？',
      text:[
        '从 G 开始，想保留大调的听感，就要保留<b>每一步的距离</b>。只弹白键，最后三音 E、F、G 走的是半、全。升高 F 后，E、F♯、G 才是需要的全、半。',
        '切换到 F 大调。第 3 到 4 级需要半音，A 到 B 却是全音。把 B 降到 B♭，A 到 B♭ 就是半音，B♭ 到 C 也正好是全音。'
      ],
      examples:[scaleExamples.g,scaleExamples.f,scaleExamples.c]},
    {title:'同样的白键，换成 A 做主音',
      text:[
        '听从 A 到 A 的白键，再对比 C 大调。E 与 F、B 与 C 仍然紧邻，但从 A 重新数，半音移到了<b>第 2 到 3 级、第 5 到 6 级</b>。',
        '这样走出来的是<b>自然小调</b>，顺序为<b>全半全，全半全全</b>。换到 E，第一步要走全音，所以要用 F♯。试着推一推 D 自然小调里哪个音要降。'
      ],
      examples:[scaleExamples.aMinor,scaleExamples.c,scaleExamples.eMinor,scaleExamples.dMinor]},
    {title:'从同一个 C 出发，听第三个音',
      text:[
        '主音相同的大调和小调叫<b>同主音大小调</b>。先点听 C 大调的 C、E，再切换到 C 自然小调听 C、E♭。从 C 到第三级，距离从四个半音缩到三个。',
        '前一种距离叫<b>大三度</b>，后一种叫<b>小三度</b>，这是分辨大小调的重要线索。对比完整音阶，C 自然小调的第 3、6、7 级都比 C 大调低半音。'
      ],
      examples:[scaleExamples.c,scaleExamples.cMinor]},
    {title:'为什么小调里有时还要升一个音？',
      text:[
        'A 自然小调最后的 G 到 A 隔了全音。把第 7 级升到 G♯，离主音就只差半音。先停在 G♯ 上听一听，再点 A，感受它向主音靠拢的倾向。',
        '这样的第七级常叫<b>导音</b>。保留其他音，只升高自然小调第 7 级，就得到<b>和声小调</b>。这样做也让 F 到 G♯ 扩大为三个半音，叫增二度。'
      ],
      examples:[scaleExamples.aHarmonic,scaleExamples.aMinor]},
    {title:'旋律小调上下行为什么不同？',
      text:[
        '如果想保留 G♯ 到 A 的半音，又想唱得连贯，可以让 F 也升半音。这样 E、F♯、G♯、A 依次走全、全、半，避开了三个半音的大跨步。',
        '古典<b>旋律小调</b>常见的练法是上行升高自然小调的第 6、7 级，下行恢复自然小调。对比上下行的 F 和 G，实际乐曲里也会灵活选用。'
      ],
      examples:[scaleExamples.aUp,scaleExamples.aDown,scaleExamples.aHarmonic]}
  ]},
  {title:'调号与关系大小调',pages:[
    {title:'谱号旁的升降号管哪些音？',
      text:[
        'G 大调每次遇到 F 都要升。为了省去重复的记号，把升号集中写在谱号后面，这就是<b>调号</b>。它跨小节生效，管各个八度的 F，直到调号改变。',
        '切到「临时还原」。这个 F4 前的 ♮ 暂时取消调号的升 F，同小节的 F5 仍然要升。到了下一小节，新弹的 F4 又按调号升高。'
      ],
      examples:[example('按调号升 F','E4 F♯4 G4','F♯4','看调号，弹出第一间的音','G',1),
        example('临时还原','F♯4 F♮4','F♮4','调号升 F，这个还原的 F4 怎么弹？','G',1)]},
    {title:'升号调，看最后一个升号',
      text:[
        '调号里的升号按 <b>F C G D A E B</b> 的顺序增加。找大调时，从最后一个已经升高的音再往上走半音，就到主音。',
        '两个升号是 F♯、C♯。最后的 C♯ 正好是第 7 级，离第 8 级差半音，所以主音是 D。换到三个升号，最后是 G♯，再走半音就到了 A。'
      ],
      examples:[example('D 大调','D3 E3 F♯3 G3 A3 B3 C♯4 D4','C♯4','D 大调的第 7 级要弹哪个键？','F',2),
        example('A 大调','A3 B3 C♯4 D4 E4 F♯4 G♯4 A4','G♯4','A 大调的第 7 级要弹哪个键？','G',3)]},
    {title:'降号调，从一个降号开始',
      text:[
        '降号依次是 <b>B E A D G C F</b>。只有一个降号时，记住 F 大调。回想 A 到 B♭ 的半音，它恰好是 F 大调的第 3 到 4 级。',
        '有两个或更多降号时，<b>倒数第二个降音</b>就是大调主音。比如依次降 B、E、A，倒数第二个是 E♭，所以是 E♭ 大调。注意主音也带降号。'
      ],
      examples:[example('F 大调','F2 G2 A2 B♭2 C3 D3 E3 F3','B♭2','按调号，弹出 F 大调的第 4 级','F',-1),
        example('E♭ 大调','E♭4 F4 G4 A♭4 B♭4 C5 D5 E♭5','E♭4','三个降号，弹出这个大调的主音','G',-3)]},
    {title:'一个调号，为什么能有两个答案？',
      text:[
        '<b>关系大小调</b>共用调号，主音却不同。大调第 6 级就是关系小调的主音。也可以从大调主音向下数三个半音，比如 C4 → B3 → B♭3 → A3。',
        '空调号可以是 C 大调或 A 小调。一个升号可以是 G 大调或 E 小调。切换示范，两两比较，你能听出每组最后停在哪个音上吗？'
      ],
      examples:[scaleExamples.c,scaleExamples.aMinor,withSignature(scaleExamples.g,1),withSignature(scaleExamples.eMinor,1)]},
    {title:'读一遍进阶练习题',
      text:[
        '先看题目要大调还是小调。假如要找小调，调号只有一个升号，先由 F♯ 找到 G 大调，再从 G 向下数三个半音，得到 <b>E 小调</b>。',
        '接着看谱号、符头和临时记号。第四线是 F3，调号升 F，所以要弹 F♯3。实际读曲子时，还可以听哪些音常被强调、乐句在哪里结束，综合判断主音。'
      ],
      examples:[example('E 小调','E3 F♯3 G3','F♯3','选好 E 小调后，弹出低音谱表第四线的音','F',1),
        example('A 小调','A3 B3 C4','A3','空调号，找到 C 大调的关系小调主音','F')]}
  ]}
];

let lessonIndex=0,lessonPage=0,exampleIndex=0,lessonStep=0,lessonHit=false,lessonMiss=null,lessonPlayback=null;
const currentPage=()=>lessons[lessonIndex].pages[lessonPage];
const currentExample=()=>currentPage().examples[exampleIndex];
function lessonCard(){
  const ex=currentExample();
  return ex.target||ex.notes[lessonStep]
}
function lessonRange(compact){
  // Keep every note in the example in view, including the octave above or below C4.
  const keys=currentExample().notes.map(c=>c.n).concat(lessonCard().n);
  if(lessonCard().clef==='F')keys.push(60);
  const min=Math.min(...keys),max=Math.max(...keys),span=compact?12:24;
  const low=Math.min(min,Math.max(compact?54:48,max-span));
  return [low,Math.max(max,low+span)]
}
function lessonPosition(c){
  const step=staffStep(c,c.clef),digits='一二三四五六七八';
  if(step>=0&&step<=8)return '第'+digits[Math.floor(step/2)]+(step%2?'间':'线');
  const offset=step<0?-step:step-8;
  return (step<0?'下加':'上加')+digits[Math.ceil(offset/2)-1]+(offset%2?'间':'线')
}
function lessonScene(c,playing=false){
  const clef=c.clef==='G'?'高音谱号':'低音谱号';
  return `<div class="tag">${clef} · ${lessonPosition(c)}</div>${staff(c,null,false,lessonIndex===1||lessonIndex===2)}
    <div class="playedInfo" aria-live="polite">${playing?nameOf(c):''}</div>`
}
// A scale stays mounted throughout listening and practice, including the two octave endpoints.
function hasScale(ex=currentExample()){
  return ex.notes.length===8&&Math.abs(ex.notes.at(-1).n-ex.notes[0].n)===12
}
function scaleStaff(ex){
  const notes=ex.notes,first=notes[0],x0=111+Math.abs(first.fifths)*16,end=648;
  const gap=(end-35-x0)/(notes.length-1);
  const intervals=notes.slice(1).map((c,i)=>{
    const distance=Math.abs(c.n-notes[i].n),x=x0+gap*(i+.5),w=gap/2-4;
    const label=['','半音','全音','3半音'][distance];
    return `<g class="scaleGap ${distance===1?'semitone':distance===3?'augmented':''}" transform="translate(${x} 0)">
      <path d="M${-w} 223v4q0 5 5 5H${w-5}q5 0 5-5v-4"/>
      <text y="259" text-anchor="middle">${label}</text></g>`
  }).join('');
  const tones=notes.map((c,i)=>{
    const name=nameOf(c),x=x0+gap*i;
    return `<g class="scaleNote" data-do="lessonTone:${i}" data-pitch="${c.n}" transform="translate(${x} 0)"
      role="button" tabindex="0" aria-label="试听 ${name}，${lessonPosition(c)}">
      <rect class="noteArea" x="${-gap/2}" y="24" width="${gap}" height="196" rx="12"/>
      ${staffNote(c,0,'scaleGlyph')}
      <text class="tone" y="211" text-anchor="middle">${name}</text></g>`
  }).join('');
  return `<svg class="scaleStaff" viewBox="0 15 660 253" role="group" aria-label="${ex.label}，点音符试听">
    ${staffLines(first,end)}
    <g font-family="Bravura" font-size="72">${tones}</g>${intervals}</svg>`
}
function markScale(index=-1){
  const ex=currentExample(),playing=index>=0;
  const miss=playing?null:lessonMiss;
  const goal=ex.follow?lessonStep:ex.notes.findIndex(c=>c.n===ex.target.n);
  const active=playing?index:goal,c=playing?ex.notes[index]:lessonCard();
  const degree=ex.notes[0].n>ex.notes.at(-1).n?ex.notes.length-active:active+1;
  $$('.scaleNote').forEach((el,j)=>{
    const current=!playing&&!lessonHit&&j===goal;
    const done=!playing&&(ex.follow?j<lessonStep||lessonHit:j===goal&&lessonHit);
    const tone=el.querySelector('.tone');
    el.classList.toggle('target',current);
    el.classList.toggle('played',done);
    el.classList.toggle('miss',!playing&&ex.notes[j].n===miss);
    el.classList.toggle('sounding',playing&&j===index);
    tone.classList.toggle('sounding',playing&&j===index);
    tone.classList.toggle('doneStep',done);
    if(current)el.setAttribute('aria-current','step');
    else el.removeAttribute('aria-current')
  });
  const where=lessonPosition(c);
  $('.scaleScene .tag').textContent=lessonIndex>=4?'第 '+degree+' 级 · '+where:where;
  const info=$('.scaleScene .playedInfo');
  info.textContent=playing?nameOf(c):miss!=null?'按下 '+pitchName(miss,c.flat):lessonHit?'✓ '+nameOf(c):'点音符试听';
  info.classList.toggle('error',miss!=null)
}
function startLesson(i=0){
  leave();view='lesson';header();
  app.innerHTML=`<div class="row title lessonTitle"><div class="group"><h1>识谱教程</h1>
    <label class="lessonMenu">${icon('book',16)}课程目录${icon('down',13)}
    <select id="lessonList" aria-label="选择课程">${lessons.map((l,j)=>`<option value="${j}">第 ${j+1} 课 · ${l.title}</option>`).join('')}</select></label></div>
    ${btn('returnDaily','返回练习','back')}</div>
    <section class="panel practice lesson"><div id="lessonPage"></div>${keyboardArea()}</section>`;
  $('#lessonList').onchange=e=>openLessonPage(+e.target.value,0);
  let swipe;
  const page=$('#lessonPage');
  page.ontouchstart=e=>{
    swipe=e.touches.length===1&&e.target.closest('.lessonSpread')&&!e.target.closest('button,select')?e.touches[0]:null
  };
  // Claim horizontal motion early. Otherwise some browsers consume the next tap to stop a fling.
  const horizontal=t=>Math.abs(t.clientX-swipe.clientX)>1.6*Math.abs(t.clientY-swipe.clientY);
  page.addEventListener('touchmove',e=>{
    if(swipe&&e.cancelable&&horizontal(e.touches[0]))e.preventDefault()
  },{passive:false});
  page.ontouchcancel=()=>{swipe=null};
  page.ontouchend=e=>{
    if(!swipe)return;
    const end=e.changedTouches[0],dx=end.clientX-swipe.clientX;
    if(Math.abs(dx)>48&&horizontal(end))turnLesson(dx<0?1:-1);
    swipe=null;
  };
  page.onkeydown=e=>{
    const note=e.target.closest('.scaleNote');
    if(note&&(e.key==='Enter'||e.key===' ')){
      e.preventDefault();
      if(!e.repeat)playLessonDemo(note.dataset.do.split(':')[1])
    }
  };
  openLessonPage(i,0);
  window.scrollTo(0,0)
}
function turnLesson(direction){
  let i=lessonIndex,p=lessonPage+direction;
  if(p<0&&i>0)p=lessons[--i].pages.length-1;
  if(p===lessons[i].pages.length){i++;p=0}
  if(!lessons[i]?.pages[p])return;
  openLessonPage(i,p,direction)
}
document.addEventListener('keydown',e=>{
  if(view!=='lesson'||modal.open||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('select,input'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();turnLesson(e.key==='ArrowRight'?1:-1)
  }
});
function openLessonPage(i,p,direction=0){
  stopLessonDemo();
  const focus=document.activeElement.closest('.lessonPager button')?.dataset.do;
  lessonIndex=i;lessonPage=p;
  const chapter=lessons[i],page=currentPage(),end=p===chapter.pages.length-1,last=end&&i===lessons.length-1;
  $('#lessonList').value=i;
  $('#lessonPage').innerHTML=`
    <div class="lessonSpread${direction>0?' pageForward':direction<0?' pageBack':''}">
      <div class="lessonText">
        <div class="row lessonHead"><strong>第 ${i+1} 课 · ${chapter.title}</strong>
          <div class="lessonPager">
            ${btn('lastLesson','','right','priorPage',`aria-label="${p?'上一页':'上一课'}" ${i||p?'':'disabled'}`)}
            <span aria-label="本课第 ${p+1} 页，共 ${chapter.pages.length} 页">${p+1} / ${chapter.pages.length}</span>
            ${btn(last?'returnDaily':'nextLesson','',last?'check':'right','forwardPage',`aria-label="${last?'完成教程':end?'下一课':'下一页'}"`)}
          </div>
        </div>
        <h2>${page.title}</h2>${page.text.map(t=>`<p>${t}</p>`).join('')}
      </div>
      <div class="scene"></div>
    </div>
    <div class="lessonDemo"><div class="demoControls">
      ${btn('lessonDemo','','','primary')}
      ${page.examples.length>1?`<select id="lessonExample" aria-label="切换示范">${page.examples.map((ex,j)=>`<option value="${j}">${ex.label}</option>`).join('')}</select>`:''}
    </div>
    <div class="noteStrip" role="group" aria-label="点音名逐个试听" title="点音名逐个试听"></div></div>`;
  if($('#lessonExample'))$('#lessonExample').onchange=e=>chooseExample(+e.target.value);
  chooseExample(0);
  if(focus)$(focus==='lastLesson'&&!$('.priorPage').disabled?'.priorPage':'.forwardPage').focus({preventScroll:true})
}
function chooseExample(index){
  stopLessonDemo();silence();
  exampleIndex=index;lessonStep=0;lessonHit=false;lessonMiss=null;
  const ex=currentExample(),scene=$('.lesson .scene'),demo=$('.lessonDemo'),strip=$('.noteStrip');
  const full=hasScale(ex);
  $('.lessonSpread').classList.toggle('scaleSpread',full);
  scene.classList.toggle('scaleScene',full);
  if(full){
    if(!scene.contains(demo)){
      strip.replaceChildren();
      scene.replaceChildren(demo);
      demo.insertAdjacentHTML('beforeend','<div class="scaleInfo"><div class="tag"></div><div class="playedInfo" aria-live="polite"></div></div>')
    }
    scene.querySelector('.scaleStaff')?.remove();
    scene.insertAdjacentHTML('beforeend',scaleStaff(ex));
    markScale()
  }else{
    if(scene.contains(demo)){
      demo.querySelector('.scaleInfo').remove();
      $('#lessonPage').append(demo)
    }
    scene.innerHTML=lessonScene(lessonCard());
    strip.style.setProperty('--notes',ex.notes.length);
    strip.innerHTML=ex.notes.map((c,j)=>{
      const next=ex.notes[j+1],diff=next?Math.abs(next.n-c.n):0;
      const interval=currentPage().steps?['','半','全'][diff]:'';
      const name=c.naturalSign?nameOf(c)[0]+'♮'+nameOf(c).slice(1):nameOf(c);
      return `<div class="demoStep">${btn('lessonTone:'+j,name,'','tone',`aria-label="试听 ${name}"`)}
        ${interval?`<small class="${diff===1?'semitone':''}">${interval}</small>`:''}</div>`
    }).join('')
  }
  demoButton();resetInput();lessonTask()
}
function lessonTask(){
  const ex=currentExample();
  message(ex.follow?`跟弹 ${lessonStep+1} / ${ex.notes.length} · 请弹 ${nameOf(lessonCard())}`:ex.task)
}
function lessonPress(n){
  const ex=currentExample();
  if(ex.follow&&lessonHit){lessonStep=0;lessonHit=false}
  const card=lessonCard();
  if(!hasScale(ex))showPlayed(n,[card]);
  helped=false;wrong=n!==card.n;selected.clear();
  lessonMiss=wrong?n:null;
  if(wrong){
    lessonHit=false;keyboard();
    if(hasScale(ex))markScale();
    $('[data-key="'+n+'"]')?.classList.add('miss');
    const diff=Math.abs(n-card.n),dir=n>card.n?'左':'右';
    const distance=diff===12?'一个八度':diff===1?'半音':diff===2?'全音':diff+' 个半音';
    message(lessonIndex>1||lessonIndex===1&&lessonPage>0?'向'+dir+'移'+distance+'，再试一次':'找一找'+dir+'边亮起的琴键','error');
    return
  }
  selected.add(n);
  if(ex.follow&&lessonStep<ex.notes.length-1){
    lessonStep++;
    markScale();keyboard();lessonTask();return
  }
  lessonHit=true;keyboard();
  if(hasScale(ex))markScale();
  message(ex.follow?'弹完了！从 '+nameOf(ex.notes[0])+' 开始可再弹一次':'答对了！ '+nameOf(card), 'success')
}

// Schedule the sample voices on the audio clock. A preview never calls press() or records a take.
function demoButton(){
  const button=$('[data-do="lessonDemo"]');
  button.innerHTML=lessonPlayback?icon('stop',16)+'停止试听':icon('play',16)+(hasScale()?'试听音阶':'试听示范')
}
function stopLessonDemo(){
  const run=lessonPlayback;
  if(!run)return;
  lessonPlayback=null;
  cancelAnimationFrame(run.frame);
  for(const v of run.voices){
    if(v.at>ac.currentTime)v.src.stop();
    else quiet(v)
  }
  $('.lessonDemo').classList.remove('playing');
  if(run.full)markScale();
  else{
    $('.lesson .scene').innerHTML=run.scene;
    $('.tone.sounding')?.classList.remove('sounding')
  }
  demoButton();keyboard();
  if(lessonMiss!=null)$('[data-key="'+lessonMiss+'"]')?.classList.add('miss');
  message(run.text,run.kind)
}
async function playLessonDemo(single){
  if(lessonPlayback){
    stopLessonDemo();
    if(single===undefined)return
  }
  silence();
  const ex=currentExample(),indices=single===undefined?ex.notes.map((_,i)=>i):[Number(single)];
  const scene=$('.lesson .scene'),msg=$('#msg');
  const full=hasScale(ex);
  const run=lessonPlayback={voices:[],full,scene:full?null:scene.innerHTML,text:msg.textContent,kind:msg.className};
  $('.lessonDemo').classList.add('playing');
  demoButton();message('正在试听 · '+ex.label);
  try{
    initPiano();
    await ac.resume();
    const buffers=await Promise.all(indices.map(i=>sampleBuffer(Math.round(ex.notes[i].n/3)*3)));
    if(lessonPlayback!==run)return;
    const start=ac.currentTime+.035,beat=indices.length<=3?.72:.54;
    indices.forEach((i,j)=>{
      const at=start+j*beat,voice=pianoVoice(ex.notes[i].n,buffers[j],at);
      if(j<indices.length-1)quiet(voice,at+beat-.045);
      run.voices.push({...voice,at})
    });
    let j=0;
    function frame(){
      if(lessonPlayback!==run)return;
      while(j<indices.length&&ac.currentTime>=run.voices[j].at){
        const i=indices[j++];
        run.note=ex.notes[i];
        if(full)markScale(i);
        else{
          $('.tone.sounding')?.classList.remove('sounding');
          $$('.tone')[i].classList.add('sounding');
          scene.innerHTML=lessonScene(run.note,true)
        }
        keyboard()
      }
      if(ac.currentTime>=run.voices.at(-1).at+.95){stopLessonDemo();return}
      run.frame=requestAnimationFrame(frame)
    }
    frame()
  }catch{
    if(lessonPlayback===run){stopLessonDemo();toast('试听未能播放，请检查浏览器的声音权限')}
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLessonDemo()});
