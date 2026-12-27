// Convert the CC0 FreePats Upright Piano KW low velocity layer for offline playback.
// Run after unpacking the SFZ/WAV archive and lamejs 1.2.1 into tools/packages.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const folder=path.join(__dirname,'packages/UprightPianoKW-SFZ-20220221');
const lame=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'packages/lame.min.js'),'utf8')+';lamejs');
const bank={};
const sfz=fs.readFileSync(path.join(folder,'UprightPianoKW-20220221.sfz'),'utf8');
for(const line of sfz.split('<region>').slice(1)){
 const file=line.match(/sample=(.+vL\.wav)/)?.[1];
 if(!file)continue;
 const key=Number(line.match(/pitch_keycenter=(\d+)/)[1]);
 const b=fs.readFileSync(path.join(folder,file));
 const pos=b.indexOf('data'),size=b.readUInt32LE(pos+4),rate=b.readUInt32LE(24),bytes=b.readUInt16LE(32);
 if(pos<0||b.readUInt16LE(22)!==2||![4,6].includes(bytes))throw Error(file);
 const count=Math.floor(size/bytes);
 const get=(i,ch)=>b.readIntLE(pos+8+i*bytes+ch*bytes/2,bytes/2)/2**(bytes*4-1);
 let peak=0,start=0;
 for(let i=0;i<Math.min(rate,count);i++)peak=Math.max(peak,Math.abs(get(i,0)),Math.abs(get(i,1)));
 while(start<rate/3&&Math.abs(get(start,0))+Math.abs(get(start,1))<peak*.03)start++;
 start=Math.max(0,start-Math.round(rate*.004));
 const len=Math.min(count-start,Math.floor(rate*(key<75?3.6:2.3)));
 const pcm=[new Int16Array(len),new Int16Array(len)];
 for(let i=0;i<len;i++)for(let ch=0;ch<2;ch++){
   const fade=Math.min(1,i/(rate*.001),(len-i)/(rate*.52));
   pcm[ch][i]=Math.max(-30000,Math.min(30000,Math.round(get(start+i,ch)*fade*24100/peak)));
 }
 const encoder=new lame.Mp3Encoder(2,rate,128);
 const encoded=[];
 for(let i=0;i<len;i+=1152)encoded.push(Buffer.from(encoder.encodeBuffer(...pcm.map(x=>x.subarray(i,i+1152)))));
 encoded.push(Buffer.from(encoder.flush()));
 bank[key]=Buffer.concat(encoded).toString('base64');
 console.log(key,file,rate,peak.toFixed(3),Math.round(start*1000/rate)+'ms');
}
if(Object.keys(bank).length!==30)throw Error('Missing samples');
fs.writeFileSync(path.join(__dirname,'../web/piano-bank.js'),'// FreePats Upright Piano KW, CC0 · https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html#UprightKW\nconst pianoBank='+JSON.stringify(bank)+';\n');
