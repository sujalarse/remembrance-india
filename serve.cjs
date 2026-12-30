const fs=require('node:fs')
const types={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp'}
require('node:http').createServer((req,res)=>{
const file=req.url==='/'?'index.html':req.url.slice(1)
if(!/^[\w-]+\.(html|js|css|json|webp)$/.test(file)||!fs.existsSync(__dirname+'/'+file)){res.writeHead(404);return res.end()}
res.setHeader('Content-Type',types[file.split('.')[1]])
res.end(fs.readFileSync(__dirname+'/'+file))
}).listen(4176,'127.0.0.1',()=>console.log('http://127.0.0.1:4176'))
