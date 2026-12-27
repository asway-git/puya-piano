'use strict';
// Optional scripts share one in-flight request and can be retried on a later tap.
const pendingScripts=new Map();
function loadScript(path,priority='auto'){
  if(pendingScripts.has(path))return pendingScripts.get(path);
  const pending=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=path;script.fetchPriority=priority;
    function finish(ok){
      clearTimeout(timer);script.remove();
      pendingScripts.delete(path);
      if(ok)resolve();else reject(Error('资源未加载成功，请联网后重试'))
    }
    script.onload=()=>finish(true);script.onerror=()=>finish(false);
    const timer=setTimeout(()=>{script.onerror=script.onload=null;finish(false)},45000);
    document.head.append(script)
  });
  pendingScripts.set(path,pending);
  return pending
}
function bankProgress(){
  const n=Object.keys(pianoBank).length;
  $('#bankStatus').hidden=n===30;
  $('#bankText').textContent='琴音 '+n+'/30';
  $('#bankBar').value=n
}
async function loadGroup(group,priority){
  if(group.keys.every(n=>pianoBank[n]))return;
  await loadScript(group.file,priority);
  if(!group.keys.every(n=>pianoBank[n]))throw Error('琴音未加载完整');
  bankProgress()
}
async function warmPiano(){
  $('#bankRetry').hidden=true;$('#bankText').hidden=$('#bankBar').hidden=false;
  bankProgress();
  const queue=pianoGroups.slice();
  async function worker(){
    while(queue.length){
      try{await loadGroup(queue.shift(),'low')}catch{ /* Offer one retry for all missing groups. */ }
    }
  }
  await Promise.all([worker(),worker()]);
  if(Object.keys(pianoBank).length<30){
    $('#bankText').hidden=$('#bankBar').hidden=true;
    $('#bankRetry').hidden=false;$('#bankRetry').onclick=warmPiano
  }
}
// FreePats Kawai upright. Each recorded pitch covers only its immediate neighbours.
let ac,master,audioEpoch=0;
const samples=new Map(),voices=new Map();
function initPiano(){
  if(ac)return;
  ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
  const limiter=ac.createDynamicsCompressor();
  limiter.threshold.value=-10;limiter.knee.value=8;limiter.ratio.value=12;
  limiter.attack.value=.002;limiter.release.value=.18;
  master=ac.createGain();master.gain.value=.60;
  master.connect(limiter).connect(ac.destination)
}
async function sampleBuffer(root){
  if(!pianoBank[root])await loadGroup(pianoGroups.find(g=>g.keys.includes(root)),'high');
  if(!samples.has(root)){
    const bytes=Uint8Array.from(atob(pianoBank[root]),ch=>ch.charCodeAt(0));
    samples.set(root,ac.decodeAudioData(bytes.buffer).then(buffer=>{
      // Skip codec padding while preserving the leading hammer attack.
      let i=0;const a=buffer.getChannelData(0);
      while(i<a.length&&Math.abs(a[i])<.012)i++;
      return {buffer,offset:Math.max(0,i/buffer.sampleRate-.002)}
    }).catch(e=>{samples.delete(root);throw e}))
  }
  return samples.get(root)
}
function pianoVoice(n,sample,start,count=1,release){
  const src=ac.createBufferSource(),gain=ac.createGain();
  src.buffer=sample.buffer;
  src.playbackRate.value=2**((n-Math.round(n/3)*3)/12);
  gain.gain.setValueAtTime(.88/Math.sqrt(count),start);
  if(release==null)gain.gain.setTargetAtTime(0,start+.58,.32);
  else gain.gain.setTargetAtTime(0,release,.025);
  src.connect(gain).connect(master);
  src.start(start,sample.offset);
  if(release!=null)src.stop(release+.15);
  return {gain,src,release}
}
function quiet(v,t=ac.currentTime){
  if(v.gain.gain.cancelAndHoldAtTime)v.gain.gain.cancelAndHoldAtTime(t);
  else{
    const level=v.gain.gain.value;
    v.gain.gain.cancelScheduledValues(t);v.gain.gain.setValueAtTime(level,t)
  }
  v.gain.gain.setTargetAtTime(0,t,.022);v.src.stop(t+.15)
}
function silence(){
  audioEpoch++;
  for(const v of voices.values())quiet(v);
  voices.clear()
}
let lastWaitingPress=0;
async function soundNotes(notes,force=false){
  if(!force&&!state.sound)return;
  try{
    initPiano();
    const epoch=audioEpoch;
    const keys=Array.from(new Set(notes));
    const roots=keys.map(n=>Math.round(n/3)*3),waiting=roots.some(n=>!pianoBank[n]);
    const pressNo=++lastWaitingPress;
    const [,decoded]=await Promise.all([ac.resume(),Promise.all(roots.map(sampleBuffer))]);
    // Never play a backlog of stale keystrokes together after a slow download.
    if(epoch!==audioEpoch||waiting&&pressNo!==lastWaitingPress)return;
    const start=ac.currentTime+.004;
    for(const [i,n] of keys.entries()){
      if(voices.has(n))quiet(voices.get(n));
      const voice=pianoVoice(n,decoded[i],start,keys.length);
      voices.set(n,voice);voice.src.onended=()=>{if(voices.get(n)===voice)voices.delete(n)};
    }
  }catch{toast('琴音未能播放，请检查浏览器的声音权限或重新加载网页')}
}
