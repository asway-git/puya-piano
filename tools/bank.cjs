// Preserve every encoded sample. The manifest is tiny enough for the initial page.
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../web');
module.exports=function writeBank(bank){
  const roots=Object.keys(bank).map(Number);
  if(roots.length!==30||roots.some((n,i)=>n!==21+i*3||!bank[n]))throw Error('Incomplete piano samples');
  const credit='// FreePats Upright Piano KW, CC0 · https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html#UprightKW\n';
  const groups=[];
  fs.mkdirSync(path.join(dir,'samples'),{recursive:true});
  // Load the two middle registers first. Other registers can be requested on demand.
  for(const start of [51,66,36,81,21,96]){
    const keys=roots.filter(n=>n>=start&&n<start+15);
    const file='samples/'+start+'.js';
    const data=Object.fromEntries(keys.map(n=>[n,bank[n]]));
    fs.writeFileSync(path.join(dir,file),credit+'Object.assign(pianoBank,'+JSON.stringify(data)+');\n');
    groups.push({file,keys})
  }
  fs.writeFileSync(path.join(dir,'piano-bank.js'),credit+'const pianoBank={},pianoGroups='+JSON.stringify(groups,null,2)+';\n')
}
