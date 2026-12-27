const {createServer}=require('node:http')
const path=require('node:path'),fs=require('node:fs')
const root=path.resolve(__dirname,'../web')
const port=Number(process.argv[2]||4174)
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.svg':'image/svg+xml','.txt':'text/plain'}
createServer((req,res)=>{
  let url;
  try{url=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400).end();return}
  const file=path.resolve(root,'.'+(url==='/'?'/index.html':url))
  if(!file.startsWith(root+path.sep)||!['GET','HEAD'].includes(req.method)||file.includes('\0'))return res.writeHead(404).end()
  fs.readFile(file,(err,data)=>{
    if(err)return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'text/plain','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(data)
  })
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
