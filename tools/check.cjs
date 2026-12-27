const {chromium}=require('playwright');
const path=require('path'),{pathToFileURL}=require('url')
async function run(test,width=1366,height=860){
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try {
 const page=await browser.newPage({viewport:{width,height},hasTouch:true,acceptDownloads:true})
 page.on('pageerror',e=>console.error(e)); page.on('console',m=>{if(m.type()==='error'||m.type()==='warning') console.log(m.text().slice(0,240))})
 await page.goto(pathToFileURL(path.resolve('web/index.html')).href);
 await test(page);
 } finally {await browser.close()}
}
module.exports=run
if(require.main===module)run(async p=>{
console.log(await p.evaluate(async()=>{
const host=document.createElement('div');document.body.append(host);host.style.width='900px';
const m=await openMusic(host,sampleScore());
m.mark(m.events[0])
return [opensheetmusicdisplay.TieTypes,m.events.map(e=>[e.measure,e.notes.map(o=>o.n+o.clef+o.hand).join(',')]),m.engine.cursor.cursorElement.outerHTML.slice(0,150)]
}))
})
