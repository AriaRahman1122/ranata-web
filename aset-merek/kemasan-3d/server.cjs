const http=require('http'),fs=require('fs'),path=require('path');
fs.mkdirSync('out',{recursive:true});
const T={'.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml','.ttf':'font/ttf'};
http.createServer((q,s)=>{const u=new URL(q.url,'http://x');
if(q.method==='POST'){const b=[];q.on('data',d=>b.push(d));q.on('end',()=>{if(u.pathname==='/log')console.log(Buffer.concat(b).toString().replace(/[\r\n]+/g,' '));else fs.writeFileSync('out/'+path.basename(u.pathname),Buffer.concat(b));s.end('ok')});return}
const f=path.join(__dirname,decodeURIComponent(u.pathname));fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('content-type',T[path.extname(f)]||'application/octet-stream');s.end(d)})}).listen(4777,'127.0.0.1');
