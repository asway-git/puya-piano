// Produce a single offline document and a static site archive from web/.
const fs=require('fs'),path=require('path');
const {zipSync}=require('../web/vendor/fflate/umd/index.js');
const dir=path.resolve(__dirname,'../web');
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const data=(name,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path.join(dir,name)).toString('base64');
const css=read('style.css')
  .replaceAll('lake.svg',data('lake.svg','image/svg+xml'))
  .replaceAll('vendor/bravura/bravura.woff2',data('vendor/bravura/bravura.woff2','font/woff2'));
const scripts=['vendor/fflate/umd/index.js','vendor/opensheetmusicdisplay.min.js','music.js','piano-bank.js','piano.js','lessons.js','take-score.js','explore.js','keys.js','app.js']
  .map(n=>'<script>\n'+read(n).replace(/<\/script/ig,'<\\/script')+'\n</script>').join('\n');
const notices=['vendor/LICENSE','vendor/opensheetmusicdisplay.min.js.LICENSE.txt','vendor/bravura/LICENSE.txt','vendor/fflate/LICENSE'].map(read).join('\n');
const single=read('index.html').replaceAll('mark.svg',data('mark.svg','image/svg+xml'))
  .replace(/<script defer[^\n]+\n/g,'')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('</body>',()=>scripts+'\n<!--\n'+notices.replaceAll('--','–')+'\n-->\n</body>');
fs.writeFileSync(path.join(dir,'../谱芽.html'),single);
const files={};
for(const s of fs.readdirSync(dir,{recursive:true})){
  const full=path.join(dir,s);
  if(fs.statSync(full).isFile())files[s.replaceAll('\\','/')]=fs.readFileSync(full);
}
fs.writeFileSync(path.join(dir,'../谱芽-静态网站.zip'),zipSync(files,{level:6}));
