import * as THREE from 'three';
import { WebGLPathTracer, PhysicalCamera } from 'three-gpu-pathtracer';
const Q=new URLSearchParams(location.search);
const log=m=>fetch('/log',{method:'POST',body:String(m)});
addEventListener('error',e=>log('ERR '+e.message+' '+e.filename+':'+e.lineno));addEventListener('unhandledrejection',e=>log('REJ '+(e.reason?.stack||e.reason)));
const P={
'acne-night-cream-high-dose':{band:'silver',a:'NIGHT CREAM',b:'ACNE',p:'HIGH DOSE',l:['Calming | Soothing | Repairing'],t:['NIGHT CREAM ACNE','HIGH DOSE']},
'acne-night-cream-low-dose':{band:'silver',a:'NIGHT CREAM',b:'ACNE',p:'LOW DOSE',l:['Calming | Soothing | Repairing'],t:['NIGHT CREAM ACNE','LOW DOSE']},
'day-cream-acne':{band:'gold',a:'DAY CREAM',b:'ACNE',p:'ACNE CARE',l:['UVA / UVB Protection','Calming | Oil Control | Soothing'],t:['DAY CREAM ACNE','ACNE CARE']},
'sunscreen-acne':{band:'silver',a:'SUNSCREEN',b:'ACNE',p:'ACNE CARE',l:['Sensitive'],t:['SUNSCREEN ACNE']},
'brightening-night-cream-high-dose':{band:'silver',a:'NIGHT CREAM',b:'BRIGHTENING',p:'HIGH DOSE',l:['Brightening | Glowing | Moisturizing'],t:['NIGHT CREAM BRIGHTENING','HIGH DOSE']},
'brightening-night-cream-low-dose':{band:'gold',a:'NIGHT CREAM',b:'BRIGHTENING',p:'LOW DOSE',l:['Calming | Repairing | Soothing'],t:['NIGHT CREAM BRIGHTENING','LOW DOSE']},
'moisturizer':{band:'silver',a:'MOISTURIZER',b:'SENSITIVE SKIN',p:'SENSITIVE SKIN',l:['Calming | Hydrating | Strengthening'],t:['MOISTURIZER','SENSITIVE SKIN']},
'day-cream':{pot:1},'facial-wash':{bottle:1}};
const img=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s});
await Promise.all(['400 20px P','500 20px P','600 20px P','20px Ovo'].map(f=>document.fonts.load(f)));
const svg=await (await fetch('ranata-skincare.svg')).text();
const tint=(l,t)=>img('data:image/svg+xml;utf8,'+encodeURIComponent(svg.replace('viewBox','stroke-width="0" width="2068" height="1200" viewBox').replace('fill="#171C1B"','fill="'+l+'" stroke="'+l+'" stroke-width="3.5"').replace('#6F4722',t)));
const logoG=await tint('#33302c','#9a722a'), logoD=await tint('#2b2a28','#2b2a28');
const GOLD='#97712c',INK='#1d1b19';
function canvas(w,h,bg){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}return[c,x]}
function tex(c){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;t.generateMipmaps=true;return t}
const WHITE='#f7f6f3';
function jarLabel(p){ // cakupan 170 derajat
  const [c,x]=canvas(4096,1450,WHITE);x.textBaseline='alphabetic';
  x.drawImage(logoG,560,330,1290,749);
  x.fillStyle=INK;x.fillRect(2010,250,9,900);
  const X=2150;x.font='400 158px P';x.fillText(p.a,X,400);
  let s=258;do{x.font=`500 ${s}px P`;s-=4}while(x.measureText(p.b).width>1400);x.fillText(p.b,X,640);
  x.font='500 112px P';const w=x.measureText(p.p).width+96;x.fillStyle=GOLD;x.beginPath();x.roundRect(X,694,w,156,26);x.fill();x.fillStyle='#fff';x.fillText(p.p,X+48,812);
  x.fillStyle=INK;x.font='400 88px P';let y=960;for(const l of p.l){x.fillText(l,X,y);y+=122}
  if(p.l[0]==='Sensitive'){x.fillStyle=GOLD;x.fillRect(X+480,930,640,5);x.fillStyle=INK}
  x.fillText('Netto 10 g',X,y+34);return tex(c)}
function topLabel(p){const [c,x]=canvas(2048,2048,WHITE);x.textAlign='center';x.fillStyle=INK;let s=120;do{x.font=`500 ${s}px P`;s-=2}while(x.measureText(p.t[0]).width>1240);x.fillText(p.t[0],1024,1010);if(p.t[1]){x.fillStyle=GOLD;x.fillText(p.t[1],1024,1160)}return tex(c)}
const phys=o=>new THREE.MeshPhysicalMaterial(o);
const gloss=o=>phys({color:0xffffff,roughness:.24,clearcoat:.6,clearcoatRoughness:.12,...o});
const plain=()=>gloss({color:WHITE});
const metal=b=>phys({color:b==='gold'?'#d9a650':'#dedbd6',metalness:1,roughness:.1});
const lathe=(pts,m,seg=192)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg);return new THREE.Mesh(g,m)};
const arc=(cx,cy,r,a0,a1,n=10)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
function patch(r,h,y,deg,map,m){const th=deg*Math.PI/180;const g=new THREE.CylinderGeometry(r,r,h,160,1,true,-th/2,th);const e=new THREE.Mesh(g,m||gloss({map}));if(m)m.map=map;e.position.y=y;return e}
function disc(r,y,map,m){const g=new THREE.CircleGeometry(r,128);const e=new THREE.Mesh(g,m||gloss({map}));if(m)m.map=map;e.rotation.x=-Math.PI/2;e.position.y=y;return e}
function jar(p){const G=new THREE.Group;const R=1,Rc=1.035;
  G.add(lathe([[0,0],[.86,0],...arc(R-.12,.12,.12,-90,0),[R,1.0],[.97,1.02],[0,1.02]],plain()));
  G.add(patch(R+.0015,.72,.55,170,jarLabel(p)));
  G.add(lathe([[.9,1.0],[Rc-.004,1.0],[Rc,1.004],[Rc,1.1],[Rc-.004,1.104],[.9,1.104]],metal(p.band)));
  G.add(lathe([[.9,1.106],[Rc-.012,1.106],...arc(Rc-.012,1.116,.01,-90,0,4),...arc(Rc-.088,1.62,.09,0,90),[0,1.71]],plain()));
  G.add(disc(.92,1.7112,topLabel(p)));return G}
const frost=o=>phys({color:'#f1ede6',roughness:.5,clearcoat:.35,clearcoatRoughness:.35,...o});
function pot(){const G=new THREE.Group;
  G.add(lathe([[0,0],[.88,0],...arc(.88,.1,.1,-90,0),[.98,.82],[.9,.84],[0,.84]],frost({color:'#e6ddd0'})));
  G.add(lathe([[.88,.8],[1.02,.8],...arc(1.02,.82,.02,-90,0,4),...arc(.98,1.36,.06,0,90),[.95,1.42],[.94,1.4],[0,1.4]],frost({})));
  const [c,x]=canvas(2048,2048,'#f7f5f1');x.textAlign='center';x.drawImage(logoD,500,330,1048,608);x.fillStyle='#4a4642';x.font='138px Ovo';x.fillText('Brightening',1024,1170);x.fillText('Booster Cream',1024,1310);x.font='84px Ovo';x.fillText('with Chromabright',1024,1430);x.font='64px Ovo';x.fillText('Netto : 10 g',1024,1590);
  G.add(disc(.9,1.4012,tex(c),phys({roughness:.35})));return G}
function bottle(){const G=new THREE.Group;const R=.62;
  const glass=phys({color:'#ffffff',roughness:.03,transmission:1,thickness:1,ior:1.4});
  const H=3.05;
  G.add(lathe([[0,.0],[R-.1,0],...arc(R-.1,.1,.1,-90,0),[R,H-.12],...arc(R-.12,H-.12,.12,0,90),[.4,H],[.4,H+.1],[0,H+.1]],glass));
  const [c,x]=canvas(2600,3400,'#f3f0ea');x.textAlign='center';const C=1300;
  x.drawImage(logoD,C-640,190,1280,743);x.fillStyle=INK;x.font='600 205px P';x.fillText('FACIAL WASH',C,1240);x.font='400 118px P';x.fillText('for all skin type',C,1410);
  x.fillStyle=GOLD;x.fillRect(C-640,1510,1280,200);x.fillStyle='#fff';x.font='500 118px P';x.fillText('GENTLE',C,1652);
  x.fillStyle=INK;x.font='400 104px P';['Niacinamide','Aloevera Extract','Chamomile Extract'].forEach((t,i)=>x.fillText(t,C,1930+i*150));['Deeply Cleanse','Hydrating'].forEach((t,i)=>x.fillText(t,C,2550+i*150));x.fillText('100 ml',C,3120);
  const lab=patch(R+.004,2.2,1.4,170,tex(c),phys({roughness:.4,side:THREE.DoubleSide}));G.add(lab);
  const S=metal('silver');const y=H+.06;
  G.add(lathe([[0,y],[.42,y],[.43,y+.01],[.43,y+.56],[.41,y+.58],[0,y+.58]],S));
  G.add(lathe([[0,y+.56],[.2,y+.56],[.2,y+1.0],[0,y+1.0]],S));
  G.add(lathe([[0,y+.98],[.235,y+.98],[.24,y+.985],[.24,y+1.42],...arc(.22,y+1.44,.03,0,90,5),[0,y+1.47]],S));
  const cv=new THREE.CatmullRomCurve3([[0,y+1.36,0],[-.3,y+1.37,0],[-.55,y+1.35,0],[-.78,y+1.26,0]].map(v=>new THREE.Vector3(...v)));
  const sp=new THREE.Mesh(new THREE.TubeGeometry(cv,60,.062,32,false),S);G.add(sp);
  const tube=lathe([[0,.1],[.045,.1],[.045,H],[0,H]],phys({color:'#efece6',roughness:.4}));G.add(tube);
  return G}
const make=k=>P[k].pot?pot():P[k].bottle?bottle():jar(P[k]);
// Panorama studio buatan sendiri: dinding hangat, dua softbox, strip gelap agar logam punya kontras.
function env(){const w=1024,h=512,d=new Float32Array(w*h*4);const box=(u,v,cu,cv,su,sv)=>{const a=Math.max(0,1-Math.max(0,(Math.abs(u-cu)-su)/.012)),b=Math.max(0,1-Math.max(0,(Math.abs(v-cv)-sv)/.02));return a*b};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w,v=j/h;let r=.6,g=.57,b=.53;const f=.25+.85*v;r*=f;g*=f;b*=f;
    const k=box(u,v,.13,.62,.07,.22)*7+box(u,v,.62,.62,.03,.25)*3.2+box(u,v,.36,.9,.2,.06)*2.4;r+=k;g+=k*.98;b+=k*.94;
    let q=0;for(const [c,z] of [[.215,.014],[.02,.018],[.3,.022],[.41,.02],[.5,.03],[.7,.025],[.8,.012],[.93,.03]])q+=box(u,v,c,.5,z,.34);r*=1-.88*Math.min(1,q);g*=1-.88*Math.min(1,q);b*=1-.88*Math.min(1,q);
    const o=(j*w+i)*4;d[o]=r;d[o+1]=g;d[o+2]=b;d[o+3]=1}
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat,THREE.FloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.wrapS=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
var W=+Q.get('w')||1600,H=+Q.get('h')||2000,N=+Q.get('n')||300;
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});r.setPixelRatio(1);r.setSize(W,H);r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.32;
const gl=r.getContext();const di=gl.getExtension('WEBGL_debug_renderer_info');await log(gl.getParameter(di.UNMASKED_RENDERER_WEBGL));

const ENV=env();
// Acak berbenih supaya set selalu sama di setiap render.
function acak(n){return()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Marmer krem dengan urat cokelat keemasan.
function marmer(benih){const [c,x]=canvas(2048,2048,'#efe6da');const R=acak(benih);
  for(let i=0;i<70;i++){const X=R()*2048,Y=R()*2048,q=180+R()*420;const g=x.createRadialGradient(X,Y,0,X,Y,q);const w=R()>.5?'255,250,243':'221,203,182';g.addColorStop(0,`rgba(${w},.32)`);g.addColorStop(1,`rgba(${w},0)`);x.fillStyle=g;x.fillRect(0,0,2048,2048)}
  const urat=(X,Y,a,L,l,op)=>{x.beginPath();x.moveTo(X,Y);for(let i=0;i<L;i++){a+=(R()-.5)*.62;X+=Math.cos(a)*24;Y+=Math.sin(a)*24;x.lineTo(X,Y);if(l>1.4&&R()<.07)cabang.push([X,Y,a+(R()>.5?.8:-.8),L*.45,l*.5,op*.8])}x.strokeStyle=`rgba(158,116,72,${op})`;x.lineWidth=l;x.lineJoin='round';x.stroke();x.strokeStyle=`rgba(170,130,90,${op*.22})`;x.lineWidth=l*7;x.stroke()};
  const cabang=[];for(let i=0;i<15;i++)cabang.push([R()*2048,R()*2048,R()*6.3,70,1.2+R()*2.2,.2+R()*.2]);while(cabang.length){const k=cabang.shift();if(k[3]>4)urat(...k)}
  return tex(c)}
const uvDatar=(g,k)=>{const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=.5+p.getX(i)*k;u[i*2+1]=.5+p.getZ(i)*k+p.getY(i)*k*.8}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g};
// Kain satin: bidang dengan lipatan yang mengalir.
function kain(l,d,f,o={}){const n=150,g=new THREE.PlaneGeometry(l,d,n,n);const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i);p.setZ(i,f(X/l+.5,Y/d+.5))}g.computeVertexNormals();return new THREE.Mesh(g,phys({color:'#ecdcc4',roughness:.42,sheen:1,sheenRoughness:.35,sheenColor:new THREE.Color('#fff2dd'),side:THREE.DoubleSide,...o}))}
// Bunga kering halus (gypsophila) dari ranting tipis dan butir kecil.
function bunga(benih,batang,tinggi,sebar){const G=new THREE.Group,R=acak(benih);const ranting=phys({color:'#b08a5a',roughness:.8});const kelopak=['#fff3df','#f6e2c4','#ecd0a6'].map(c=>phys({color:c,roughness:.75}));const bola=new THREE.IcosahedronGeometry(1,1);const titik=[[],[],[]];
  const cab=(A,dir,L,t,lv)=>{const m=A.clone().addScaledVector(dir,L*.5).add(new THREE.Vector3((R()-.5)*.12*L,0,(R()-.5)*.12*L)),B=A.clone().addScaledVector(dir,L);G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A,m,B]),8,t,5,false),ranting));
    if(lv===0){for(let i=0;i<5;i++)titik[R()*3|0].push([B.clone().add(new THREE.Vector3((R()-.5)*.2,(R()-.2)*.16,(R()-.5)*.2)),.028+R()*.034]);return}
    const n=lv>1?4:4;for(let i=0;i<n;i++){const d=dir.clone().add(new THREE.Vector3((R()-.5)*1.25,R()*.35,(R()-.5)*1.25)).normalize();cab(A.clone().addScaledVector(dir,L*(.45+.55*(i+1)/n)),d,L*(.42+R()*.16),t*.62,lv-1)}};
  for(let i=0;i<batang;i++){const d=new THREE.Vector3((R()-.5)*sebar,1,(R()-.5)*sebar*.6).normalize();cab(new THREE.Vector3((R()-.5)*.25,0,(R()-.5)*.25),d,tinggi*(.75+R()*.4),.014,2)}
  titik.forEach((a,i)=>{const M=new THREE.Matrix4;for(const [v,s] of a){const e=new THREE.Mesh(bola,kelopak[i]);e.position.copy(v);e.scale.set(s,s*.8,s);G.add(e)}});return G}

function bangun(id,W,H){
const sc=new THREE.Scene;sc.environment=ENV;sc.environmentIntensity=.56;sc.background=new THREE.Color('#e6d5bd');
const wall=phys({color:'#ebe0cf',roughness:.95});
// Latar tanpa sambungan
const g=new THREE.BufferGeometry;const vs=[],ix=[];const prof=[[9,0]];for(let i=0;i<=24;i++){const a=i/24*Math.PI/2;prof.push([-5-2.5*Math.sin(a),2.5-2.5*Math.cos(a)])}prof.push([-7.5,16]);
prof.forEach(([z,y])=>{vs.push(-22,y,z,22,y,z)});for(let i=0;i<prof.length-1;i++){const o=i*2;ix.push(o,o+1,o+2,o+1,o+3,o+2)}g.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals();const uv=new Float32Array(vs.length/3*2);g.setAttribute('uv',new THREE.BufferAttribute(uv,2));wall.side=THREE.DoubleSide;sc.add(new THREE.Mesh(g,wall));
const kuningan=phys({color:'#d9b277',metalness:1,roughness:.24});const batu=phys({map:marmer(7),roughness:.22,clearcoat:.5,clearcoatRoughness:.1});
const podium=(R,h,x=0,z=0)=>{const m=lathe([[0,.1],[R,.1],[R,h-.05],...arc(R-.05,h-.05,.05,0,90,6),[0,h]],batu);uvDatar(m.geometry,.21);const c=lathe([[0,0],[R+.16,0],...arc(R+.16,.05,.05,-90,90,8),[R+.02,.1],[0,.1]],kuningan);for(const e of [m,c]){e.position.set(x,0,z);sc.add(e)}};
// Cakram bercahaya di belakang produk, seperti latar foto produk di Canva.
const cakram=(R,x,y,z)=>{const d=new THREE.Mesh(new THREE.CircleGeometry(R,160),phys({color:'#f3e7d6',roughness:.9}));d.position.set(x,y,z);sc.add(d);
  const n=new THREE.Mesh(new THREE.TorusGeometry(R,.045,20,200),phys({color:'#000',emissive:'#ffe4c2',emissiveIntensity:5.5}));n.position.set(x,y,z+.02);sc.add(n);
  const e=new THREE.Mesh(new THREE.TorusGeometry(R+.09,.035,20,200),kuningan);e.position.set(x,y,z+.06);sc.add(e)};
const lipat=(a,b)=>(u,v)=>.2*Math.sin(u*a+Math.sin(v*4+1)*1.4)+.11*Math.sin(u*a*2.3+v*b)+.06*Math.sin(v*17+u*9);
const taruh=(e,x,y,z,rx=0,ry=0,rz=0,s=1)=>{e.position.set(x,y,z);e.rotation.set(rx,ry,rz);e.scale.setScalar(s);sc.add(e);return e};
const put=(k,x,y,z,ry=0,s=1)=>taruh(make(k),x,y,z,0,ry,0,s);
const key=new THREE.RectAreaLight('#ffeed8',36,1.8,1.8);key.position.set(-6.5,7.2,4.5);key.lookAt(0,.6,0);sc.add(key);
const fill=new THREE.RectAreaLight('#fff0e0',1.2,6,6);fill.position.set(8,4,5);fill.lookAt(0,1,0);sc.add(fill);
const cam=new PhysicalCamera(20,W/H,.1,100);let T=new THREE.Vector3,fokus=1;
if(id==='keluarga'){
  cakram(3.5,1.2,3.5,-4.2);podium(1.75,.55,-.1,-1.5);put('facial-wash',-.1,.55,-1.5,.0);
  put('brightening-night-cream-high-dose',-2.35,0,-.45,.12);put('day-cream-acne',2.25,0,-.5,-.1);put('moisturizer',-.95,0,1.35,.06);put('day-cream',1.35,0,1.45,-.05);
  taruh(kain(7,15,lipat(17,6)),-7.4,4.4,-4.6,-.12,.35,.1);taruh(bunga(11,7,2.3,1.5),-4.9,.1,-2.6,0,0,-.12);taruh(bunga(23,6,1.9,1.4),5.3,0,-2.6,0,0,.16);
  cam.position.set(0,5.2,17.5);cam.fov=19.5;T.set(0,2.2,0);
}else if(id==='latar'){ // set tanpa produk, untuk latar halaman dan cetakan
  cakram(3.1,3.4,3.1,-3.6);podium(2.1,.5,3.4,-.6);podium(1.25,.95,5.1,-2.2);
  taruh(kain(8,15,lipat(17,6)),-6.6,4.4,-4.6,-.1,.3,.12);taruh(kain(9,5,(u,v)=>.35*lipat(12,9)(u,v)+.12),-3.4,.12,1.2,-Math.PI/2,0,.35);
  taruh(bunga(5,8,2.5,1.5),6.6,.1,-1.4,0,0,.1);taruh(bunga(41,6,2.1,1.6),-6.4,.1,-1.2,0,0,-.12);
  cam.position.set(0,4.6,18);cam.fov=17;T.set(0,2.5,0);fokus=.98;
}else{
  const btl=P[id].bottle,pt=P[id].pot;
  if(btl)cakram(2.35,.7,3.25,-3);else cakram(2.05,1.35,2.2,-3.1);
  podium(btl?1.55:1.72,btl?.42:.4);put(id,btl?.05:0,btl?.42:.4,0,btl||pt?0:-.02);
  taruh(kain(5,13,lipat(15,6)),-3.9,4,-4.2,-.1,.35,.1);
  taruh(kain(7,3.4,(u,v)=>.3*lipat(11,8)(u,v)+.1),-1.2,.02,-2.1,-Math.PI/2,0,.2);
  taruh(bunga(11,7,btl?2.3:1.55,1.3),btl?-2.5:-2.15,.05,-1.5,0,0,-.08);
  if(btl)taruh(bunga(23,5,1.6,1.2),2.5,0,-1.6,0,0,.12);
  if(btl){cam.position.set(0,3.9,16);cam.fov=22.5;T.set(-.02,2.45,0)}else if(pt){cam.position.set(0,7.2,11.4);cam.fov=20.5;T.set(0,1.05,0)}else{cam.position.set(0,4.5,12.6);cam.fov=19.5;T.set(0,1.3,0)}
}
// Foto bersama diberi ruang 20% di atas botol, tempat navbar menumpang. Bingkai bawahnya tetap.
if(id==='keluarga'){const k=1.4,inti=W/1.5;cam.fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov)/2)*k));cam.aspect=W/(inti*k);cam.setViewOffset(W,inti*k,0,0,W,H)}
cam.lookAt(T);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.focusDistance=cam.position.distanceTo(T)*fokus-(id==='latar'?0:.9);cam.fStop=id==='latar'?.9:1.4;cam.apertureBlades=0;
if(Q.get('tajam'))cam.bokehSize=0;
return [sc,cam]}
r.domElement.addEventListener("webglcontextlost",()=>log("ERR konteks GPU hilang"));const pt=new WebGLPathTracer(r);pt.tiles.set(10,10);pt.bounces=8;pt.transmissiveBounces=10;pt.filterGlossyFactor=.4;pt.minSamples=1;pt.fadeDuration=0;pt.renderDelay=0;pt.dynamicLowRes=false;pt.rasterizeScene=false;pt.renderToCanvas=false;
const tidur=ms=>new Promise(a=>setTimeout(a,ms));const ch=new MessageChannel;const giliran=()=>new Promise(a=>{ch.port1.onmessage=a;ch.port2.postMessage(0)});
for(const id of Q.get('id').split(',')){
  const w=id==='latar'?W*1.5:id==='keluarga'?W*1.5:W,h=id==='latar'?W*.75:id==='keluarga'?W*1.2:H;r.setSize(w,h);
  const [sc,cam]=bangun(id,w,h);pt.renderToCanvas=false;pt.setScene(sc,cam);const t0=performance.now();let c=0;
  while(pt.samples<N-1){const s=pt.samples;pt.renderSample();if(pt.samples===s)await tidur(200);else if(++c%2===0){gl.finish();await giliran()}}
  pt.renderToCanvas=true;pt.renderSample();
  const blob=await new Promise(d=>r.domElement.toBlob(d,'image/png'));await fetch('/'+encodeURIComponent(id)+'.png',{method:'POST',body:blob});await log(id+' '+Math.round((performance.now()-t0)/1000)+'s '+pt.samples);
}
await fetch('/selesai.png',{method:'POST',body:'x'});
