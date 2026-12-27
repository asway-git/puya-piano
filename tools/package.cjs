// Produce a single offline document and a static site archive from web/.
const fs=require('fs'),path=require('path');
const {zipSync}=require('../web/vendor/fflate/umd/index.js');
const dir=path.resolve(__dirname,'../web');
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const data=(name,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path.join(dir,name)).toString('base64');
const css=read('style.css')
  .replaceAll('lake.svg',data('lake.svg','image/svg+xml'))
  .replaceAll('vendor/bravura/puya-notation.woff2',data('vendor/bravura/puya-notation.woff2','font/woff2'))
  .replaceAll('vendor/bravura/bravura.woff2',data('vendor/bravura/bravura.woff2','font/woff2'));
const entry=read('index.html');
const core=Array.from(entry.matchAll(/<script defer src="([^"?]+)/g),m=>m[1]);
const samples=fs.readdirSync(path.join(dir,'samples')).filter(n=>n.endsWith('.js')).map(n=>'samples/'+n);
const scripts=[...core,...samples,'vendor/fflate/umd/index.js','vendor/opensheetmusicdisplay.min.js']
  .map(n=>'<script>\n'+read(n).replace(/<\/script/ig,'<\\/script')+'\n</script>').join('\n');
const notices=['vendor/LICENSE','vendor/opensheetmusicdisplay.min.js.LICENSE.txt','vendor/bravura/LICENSE.txt','vendor/fflate/LICENSE'].map(read).join('\n');
const single=entry.replaceAll('mark.svg',data('mark.svg','image/svg+xml'))
  .replace(/<script id="preloadFont">[\s\S]*?<\/script>/,'')
  .replace(/<script defer[^\n]+\n/g,'')
  .replace(/<link id="mainStyle"[^>]+>/,()=>'<style>'+css+'</style>')
  .replace('</body>',()=>scripts+'\n<!--\n'+notices.replaceAll('--','–')+'\n-->\n</body>');
fs.writeFileSync(path.join(dir,'../谱芽.html'),single);
const files={};
for(const s of fs.readdirSync(dir,{recursive:true})){
  const full=path.join(dir,s);
  if(fs.statSync(full).isFile())files[s.replaceAll('\\','/')]=fs.readFileSync(full);
}
fs.writeFileSync(path.join(dir,'../谱芽-静态网站.zip'),zipSync(files,{level:6}));
