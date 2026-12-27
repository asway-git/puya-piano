'use strict';
// Lessons use the real keyboard without modifying any round, review or song statistics.
const lessons=[
  ['中央 C 在哪里？','找到两个一组的黑键，紧挨左侧的白键就是 C。钢琴中间的 C 叫作中央 C（C4），写在高音谱表的下加一线上。',60,'G','按下紫点标记的 C4'],
  ['认识五线谱的线和间','五条线从下往上数，线与线之间叫作「间」。高音谱表最下方的第一线是 E4，在 C4 右边第二个白键。',64,'G','按下第一线的 E4'],
  ['从线走到间','符头夹在两条线之间，就是间上的音。第一线的 E4 往上走到第一间是 F4，对应右边相邻的白键。',65,'G','找到第一间的 F4'],
  ['高音谱号的定位点','高音谱号卷曲的中心绕着第二线，这条线表示 G4。白键按 C、D、E、F、G、A、B 的顺序循环。',67,'G','试着独立找到第二线的 G4'],
  ['低音谱号的定位点','低音谱号右侧两个点夹住第四线，这条线是 F3。先找中央 C，再向左走四个白键。',53,'F','在中央 C 左边找到 F3'],
  ['两种谱号，同一个键','低音谱表的上加一线和高音谱表的下加一线都表示中央 C。读谱时，要先看最左边的谱号。',60,'F','按下低音谱表上的中央 C'],
  ['同名音与八度','从 C4 向右走七个白键，下一个 C 就是 C5。它在高音谱表第三间。音名相同，琴键位置不同。',72,'G','找到比中央 C 高一个八度的 C5'],
  ['升号与降号','♯ 表示升高半音，♭ 表示降低半音。半音是相邻两个琴键的距离，黑键也算。C4 向右紧邻的黑键是 C♯4。',61,'G','按下 C4 和 D4 之间的黑键'],
  ['同一个黑键的两种写法','D4 降低半音就是 D♭4。它和刚才的 C♯4 是同一个黑键，但符头在谱上的位置不同。',61,'G','找到 D♭4',true],
  ['升调与降调','把旋律里的每个音都移高半音，就是升半音。移低半音则是降半音。E 和 F 之间没有黑键，E4 升半音要弹 F4。',65,'G','把 E4 升高半音，按 F4',false,0,64],
  ['降半音也可能是白键','C 和 B 之间也没有黑键。中央 C 降低半音写成 C♭4，位置仍是下加一线，实际弹左边的 B3。',59,'G','把 C4 降低半音，按 B3',true,0,60],
  ['从临时记号到调号','音符前的临时升降号通常只管本小节内同一高度的音。谱号后的升降号叫调号，直到换调号前，各个八度的同名音都要变。',66,'G','调号升 F，第一间的 F4 要弹 F♯4',false,1,65],
  ['升号调怎么认？','升号依次是 F、C、G、D、A、E、B。最后一个升记号对应的音再上行半音，就是大调主音。这里最后是 C♯，所以是 D 大调。',61,'G','D 大调中，弹出升高的中央 C',false,2,60],
  ['一个降号是 F 大调','降号依次是 B、E、A、D、G、C、F。一个降号要单独记，是 F 大调。调号中的 B♭ 也管低音谱表的 B。',58,'F','在中央 C 左边找到 B♭3',true,-1,59],
  ['多个降号看倒数第二个','有两个或更多降号时，倒数第二个降记号对应的音就是大调主音。这里依次降 B、E、A，倒数第二个是 E♭，所以是 E♭ 大调。',63,'G','按下 E♭4',true,-3,64],
  ['还原号 ♮','还原号会暂时取消升降。G 大调本来要升 F，但这里有还原号，本小节同一高度的 F 改弹白键，除非又出现新的变音记号。',65,'G','注意还原号，按白键 F4',false,1,65],
  ['同一调号，两种答案','调号本身不能唯一确定调性。大调主音向下数三个半音，就得到关系小调主音。一个升号可以是 G 大调，也可以是 E 小调，两者都升 F。',54,'F','按 E 小调的调号，弹出 F♯3',false,1,53],
  ['没有升降号的调','空调号对应 C 大调或 A 小调。实际读曲子还要听主音、看终止音等线索。进阶练习会指明要找大调还是小调，再让你按调号弹奏。',69,'G','找到 A 小调的主音 A4']
];
let lessonIndex=0,lessonHit=false;
function lessonCard(){
  const [,,n,clef,,flat,fifths,written]=lessons[lessonIndex];
  return {n,clef,flat:!!flat,fifths,written}
}
function startLesson(i=0){
  leave();view='lesson';header();lessonIndex=i;lessonHit=false;
  const [title,body,,,task]=lessons[i],last=i===lessons.length-1;
  const card=lessonCard();
  app.innerHTML=`<div class="row title"><div class="group"><h1>识谱教程</h1><span class="chip">${i+1} / ${lessons.length}</span></div>
    ${btn('returnDaily','返回练习','back','btn')}</div>
    <section class="panel practice lesson">
      <div class="lessonText"><div class="row"><h2>${title}</h2>
      <label class="lessonMenu">${icon('book',16)}课程目录${icon('down',13)}<select id="lessonList" aria-label="选择课程">${lessons.map((l,j)=>`<option value="${j}" ${i===j?'selected':''}>${j+1}. ${l[0]}</option>`).join('')}</select></label></div><p>${body}</p></div>
      <div class="scene"><div class="tag">${card.clef==='F'?'低音谱号':'高音谱号'}</div>
      ${staff(card)}<div class="playedInfo" aria-live="polite"></div></div>
      ${keyboardArea()}</section>
      <div class="row bottom">${btn('lastLesson','上一课','back','link',i?'':'disabled')}
      ${btn(last?'returnDaily':'nextLesson',last?'完成教程':'下一课','next','primary')}</div>`;
  $('#lessonList').onchange=e=>startLesson(+e.target.value);
  resetInput();
  message(task)
}
function lessonPress(n,card){
  lessonHit=n===card.n;
  helped=false;wrong=!lessonHit;selected.clear();
  if(lessonHit)selected.add(n);
  keyboard();
  if(!lessonHit)$('[data-key="'+n+'"]')?.classList.add('miss');
  message(lessonHit?'答对了！可以进入下一课':'对照紫色目标音再试一次',lessonHit?'success':'error')
}
