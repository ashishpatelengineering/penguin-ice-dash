const IMG=ART.map(a=>a.map(load)),FLAGIMG=FLAGART.map(load),FISHIMG=FISHART.map(load);
const HEADS=[[-16,74]];
const TUNES=['Flute and harp','Clarinet skip','Piano pop','Swing vibes','Horn glow','Kalimba','Little waltz','Bells and brass','Choir dream'];
const goalAt=n=>n<=0?0:n===1?900:(n-1)*STAGE;   // the first goal comes early
const STAGE=2400,DAY_LEN=180,M=4.4,FAR=30,ZMAX=36;
let W=400,H=700,HZ,PY,u=1,ac;
let st='title',x=0,air=0,jv=0,dist=0,time=0,speed=1,stumble=0,t=0,run=0,vx=0,lastX=0,pan=0,pop=0,saved=0,lastHole=0,party=0,fishN=0,flagN=0,giftN=0,lean=0,tumble=0,fall={from:0,to:0,dir:1},nextPet=800;
const PARTY=3.2;
// gifts open a sky surprise at the next goal; lost = stars dropped in holes
const newFam=()=>({gift:0,opened:0,wonder:-1,lost:0});
let fam=newFam(),show=null,falling=[],hint=0,hinted=false;
try{hinted=!!localStorage.getItem('iceDashHand')}catch(e){}
let objs=[],sparks=[],held={},nextItem=70,nextProp=8,side=1,lastKind='',who=0,tune=0,level=0;
try{const m=+localStorage.getItem('iceDashMusic');if(m>=0&&m<9)tune=m}catch(e){}
const flakes=Array.from({length:70},()=>({}));
// each flake has a place in the air (across, down, ahead): it sinks at its own steady rate while you travel into it,
// so the faster you go the faster it comes down past you, spreading out and growing as it gets near
const TOP=-40;
// snow comes in short spells: about 20 seconds in every 75, easing in and out
const flurry=()=>{const q=(t+50)%75;return clamp(Math.min(q,20-q)/4)};
function drop(f,first){f.z=1+Math.random()*11;const s=proj(f.z);f.x=(Math.random()*W-W/2)/s;f.y=(Math.random()*H*(first?1:.7)-TOP)/s;f.r=1+Math.random()*2.2;f.a=first?1:0}
function snow(dt){
  const ahead=st==='play'?speed*2.5*pace():0;
  for(const f of flakes){
    if(f.z===undefined)drop(f,true);
    f.z-=ahead*dt;f.y+=130*dt;f.x+=Math.sin(t*1.3+f.r*9)*16*dt;f.a=Math.min(1,f.a+dt*4);
    const s=proj(f.z),a=W/2+f.x*s,b=TOP+f.y*s;
    if(f.z<-.5||a<-12||a>W+12||b>H+12)drop(f);
  }
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function size(){const d=devicePixelRatio||1,cw=innerWidth,ch=innerHeight;u=Math.min(cw/400,ch/640);W=cw/u;H=ch/u;cv.width=cw*d;cv.height=ch*d;g.setTransform(d*u,0,0,d*u,0,0);HZ=H*.36;PY=H-112}
addEventListener('resize',size);size();

function E(cx,cy,rx,ry,c,a=0){g.fillStyle=c;g.beginPath();g.ellipse(cx,cy,Math.max(0,rx),Math.max(0,ry),a,0,7);g.fill()}
function P(c,f){g.fillStyle=c;g.beginPath();f();g.fill()}
function box(a,b,w,h,r,c){P(c,()=>g.roundRect(a,b,w,h,r))}
function lin(y0,y1,...c){const l=g.createLinearGradient(0,y0,0,y1);c.forEach((v,i)=>l.addColorStop(i/(c.length-1),v));return l}
function ball(cx,cy,r,a,b){const l=g.createRadialGradient(cx-r*.35,cy-r*.45,r*.05,cx,cy,r*1.15);l.addColorStop(0,a);l.addColorStop(1,b);return l}
function text(s,a,b,n=20,c='#17305c'){g.font='700 '+n+'px Fredoka,system-ui,sans-serif';g.textAlign='center';g.fillStyle=c;g.fillText(s,a,b)}
function glow(a,b,r,c,al=1){g.globalAlpha=.1*al;E(a,b,r*2.8,r*2.8,c);g.globalAlpha=.22*al;E(a,b,r*1.6,r*1.6,c);g.globalAlpha=al;E(a,b,r,r,c);g.globalAlpha=1}
// time of day (0..1), then: sky top, middle, horizon, far hills, near hills, peaks, snow, ice near, ice far, cloud
const DAY=[
 [0.00,'#3f5f93','#93abcb','#f6d3a4','#7c90b4','#a4b6d2','#f4e6dc','#e4e9f2','#a9c8e6','#cadcee','#f8e4d2'],
 [0.12,'#4a86cc','#9cc6ea','#fbe8c6','#84a6d0','#aec9e8','#fffaf0','#f0f6fc','#9fd0f2','#c6e3f8','#fffaf0'],
 [0.26,'#3584d8','#7dbaee','#d3ebfa','#86aede','#b2d0f0','#ffffff','#f6faff','#8ecbf4','#c2e3fa','#ffffff'],
 [0.40,'#1f6fce','#57a6ea','#c2e3f8','#7fa8da','#acccee','#ffffff','#f8fbff','#86c8f4','#c0e2fa','#ffffff'],
 [0.54,'#2e6fbc','#7cb0de','#ece7d4','#809fc8','#afc4de','#fffdf4','#f4f6f8','#93c6e8','#c9deee','#fffaf0'],
 [0.66,'#35548c','#c08a6c','#ffc677','#6f6f93','#9b8fa4','#ffe2bc','#ecdfd4','#a9b8cf','#dccdc2','#ffd3a0'],
 [0.76,'#1f3362','#52618c','#c98c66','#43527a','#647298','#d8c4bc','#b9c2d8','#7f9ac2','#a7a9bd','#c99a86'],
 [0.85,'#0c1838','#1a2c55','#3a4f78','#23345c','#34486f','#a9b8d6','#93a8cc','#5f84b6','#7e98bf','#56688c'],
 [0.92,'#08122c','#122149','#263c64','#1b2a4e','#2a3c60','#9aabcc','#849bc2','#5178aa','#6d8ab4','#44547a'],
 [1.00,'#3f5f93','#93abcb','#f6d3a4','#7c90b4','#a4b6d2','#f4e6dc','#e4e9f2','#a9c8e6','#cadcee','#f8e4d2']];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const mix=(a,b,k)=>{const A=rgb(a),B=rgb(b);return hex(A.map((v,i)=>v+(B[i]-v)*k))};
const dayNow=()=>(time/DAY_LEN+.07)%1;
function palette(){
  const d=dayNow();let i=0;while(i<DAY.length-2&&d>DAY[i+1][0])i++;
  const a=DAY[i],b=DAY[i+1],k=clamp((d-a[0])/(b[0]-a[0])),c=a.map((v,n)=>n?mix(v,b[n],k):v);
  return{sky:[c[1],c[2],c[3]],far:c[4],near:c[5],cap:c[6],snow:c[7],path:[c[9],c[8]],cloud:c[10]};
}
// half, none, crescent, full, nearly full: one per night, changing in the middle of the day
const NIGHTS=[.5,0,.25,1,.75],moonLit=()=>NIGHTS[((Math.floor(time/DAY_LEN+.07-.2)%5)+5)%5];
const nightness=()=>{const d=dayNow();return clamp((d-.74)/.12)*clamp((1-d)/.07)};

// ---- curving road ----
const bendAt=w=>clamp(1.5*Math.sin(w*.11)*(.65+.35*Math.sin(w*.037+2)),-1,1);
const table=new Float32Array(ZMAX*2+1);
function survey(){const u0=dist/M;let d=0,o=0;table[0]=0;for(let i=1;i<table.length;i++){d+=bendAt(u0+i*.5)*.5;o+=d*.5;table[i]=o}}
const proj=z=>1/(1+z*.55);
const Y=s=>HZ+(PY+46-HZ)*s;
function center(z){
  const s=proj(z),k=clamp(z*2,0,table.length-1.001),i=Math.floor(k);
  return W/2-x*138*s+(table[i]+(table[i+1]-table[i])*(k-i))*s*7;
}
const half=s=>540*s+42;

// ---- sky: the sun rises and sets, then the moon and stars ----
function sky(p){
  const d=dayNow(),night=nightness();
  g.fillStyle=lin(0,HZ,...p.sky);g.fillRect(0,0,W,HZ+1);
  if(night)for(let i=0;i<(moonLit()?60:100);i++){g.globalAlpha=night*(.55+.45*Math.sin(t*2+i));E((i*97.3)%W,(i*53.7)%(HZ-24),1+i%3*.45,1+i%3*.45,'#fff')}
  g.globalAlpha=1;
  const sun=((d+.03)%1)/.76;
  if(sun<1){const h=Math.sin(Math.PI*sun),c=mix('#ffa24a','#fff5c0',clamp(h*1.3-.2));glow(W*(.08+.84*sun),HZ+40-h*(HZ-87),30-h*6,c)}
  const v=((d-.70+1)%1)/.36,lit=moonLit();
  if(v<1&&lit){const a=W*(.12+.5*v),b=HZ+40-Math.sin(Math.PI*v)*(HZ-80),R=26;
    g.globalAlpha=night*.18*lit;E(a,b,58,58,'#dfe8ff');g.globalAlpha=clamp(.3+1.4*night);
    g.save();g.translate(a,b);g.rotate(-.35);g.beginPath();g.arc(0,0,R,-Math.PI/2,Math.PI/2);g.ellipse(0,0,R*Math.abs(1-2*lit),R,0,Math.PI/2,Math.PI*1.5,lit<.5);g.closePath();
    g.fillStyle=ball(0,0,R+2,'#fffef4','#e6e2c4');g.fill();g.clip();
    for(const[dx,dy,r]of[[-8,-6,5],[7,4,7],[-4,11,4],[9,-11,3]])E(dx,dy,r,r,'#cfcbb088');g.restore();g.globalAlpha=1}
  g.globalAlpha=.85-night*.65;
  for(let i=0;i<3;i++){const span=W+160,a=((i*170+t*6+pan*.5)%span+span)%span-80,b=HZ*(.34+i*.13);for(const[dx,dy,r]of[[0,0,30],[-22,6,20],[24,6,21]])E(a+dx,b+dy,r,r*.55,p.cloud)}
  g.globalAlpha=1;
  mountains(p);
}
// ---- cute mountains: each one rises over the horizon, grows as he gets nearer and slides past; a new one follows ----
const RANGES=[{life:9000,h:112,n:3},{life:2800,h:80,n:4}],smooth=k=>{k=clamp(k);return k*k*(3-2*k)};
const rnd=(n,k)=>{const v=Math.sin(n*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
function mountains(p){
  const sway=Math.sin(pan/260)*26;   // the range turns a little with the bends in the path
  RANGES.forEach((r,layer)=>{
    const list=[];
    for(const side of[-1,1])for(let i=0;i<r.n;i++){
      const v=dist/r.life+(i+(side>0?.5:0))/r.n,q=v-Math.floor(v);
      list.push({q,side,id:Math.floor(v)*16+i*2+(side>0?1:0)+layer*8000});
    }
    list.sort((a,b)=>a.q-b.q);
    for(const m of list){
      const h=r.h*(.45+.55*m.q)*(.82+.36*rnd(m.id,1)),w=h*(.95+.35*rnd(m.id,2));
      const a=W/2+sway*(layer?1:.6)+m.side*(14+Math.pow(m.q,1.5)*(W/2+240));
      peak(a,HZ+(1-smooth(m.q/.14))*(h+6),w,h,m.id,layer?p.near:p.far,p.cap,layer===1&&rnd(m.id,3)<.4);
    }
  });
}
function peak(a,b,w,h,id,rock,cap,face){
  const twin=rnd(id,4)<.35,lean=(rnd(id,5)-.5)*.16*w;
  g.save();g.translate(a,b);
  const hill=(dx,wd,ht,top)=>{
    const shape=new Path2D();shape.moveTo(dx-wd,1);
    shape.bezierCurveTo(dx-wd*.62,-ht*.18,dx+top-wd*.4,-ht,dx+top,-ht);
    shape.bezierCurveTo(dx+top+wd*.4,-ht,dx+wd*.62,-ht*.18,dx+wd,1);shape.closePath();
    g.fillStyle=lin(b-ht,b,mix(rock,'#ffffff',.16),rock);g.fill(shape);g.strokeStyle='#3d5f9a40';g.lineWidth=1.6;g.stroke(shape);
    g.save();g.clip(shape);
    g.fillStyle='#0c1f4414';g.beginPath();g.ellipse(dx+wd*.75,-ht*.1,wd*.55,ht*.75,0,0,Math.PI*2);g.fill();
    const edge=-ht*.58,step=wd*.3;   // a soft scalloped cap of snow
    g.beginPath();g.moveTo(dx-wd,-ht-4);g.lineTo(dx-wd,edge);
    for(let i=0;i<7;i++){const x0=dx-wd+i*step;g.quadraticCurveTo(x0+step*.5,edge+ht*(i%2?.17:.09),x0+step,edge)}
    g.lineTo(dx+wd*1.1,-ht-4);g.closePath();g.fillStyle=cap;g.fill();
    E(dx+top-wd*.13,-ht*.86,wd*.09,ht*.045,'#ffffffaa',-.6);
    g.restore();
  };
  if(twin){const d=rnd(id,6)<.5?-1:1;hill(d*w*.55,w*.66,h*.68,0)}
  hill(0,w,h,lean);
  if(face){
    const e=h*.14,y=-h*.73,sleep=nightness()>.5,mx=lean*.8;
    g.strokeStyle='#33507e';g.lineWidth=Math.max(1.2,h*.028);g.lineCap='round';
    for(const d of[-1,1]){g.beginPath();g.moveTo(mx+d*e-h*.045,y);g.quadraticCurveTo(mx+d*e,y+(sleep?h*.06:-h*.065),mx+d*e+h*.045,y);g.stroke();
      E(mx+d*e*1.75,y+h*.07,h*.055,h*.033,'#ff8fab88')}
    g.beginPath();g.moveTo(mx-h*.035,y+h*.075);g.quadraticCurveTo(mx,y+h*.12,mx+h*.035,y+h*.075);g.stroke();
  }
  g.restore();
}
function road(p){
  g.fillStyle=lin(HZ,H,p.near,p.snow,p.snow);g.fillRect(0,HZ,W,H-HZ);
  const zs=[36,30,25,21,18,15,13,11,9.5,8,7,6,5,4,3.2,2.5,1.8,1.2,.6,0,-.3,-.6];
  const band=(list,a,b,c)=>P(c,()=>{for(const z of list){const s=proj(z);g.lineTo(center(z)+a*half(s),Y(s))}for(let i=list.length-1;i>=0;i--){const s=proj(list[i]);g.lineTo(center(list[i])+b*half(s),Y(s))}});
  band(zs,-1,1,lin(HZ,H,...p.path));
  const off=(dist/M)%2.4;
  for(let z=-off;z<27;z+=2.4)if(z>-.6)band([z+1.2,z+.6,z],-1,1,'#ffffff3d');
}
// ---- things along the way, all arriving from the distance ----
function eye(a,b,r){r*=1.35;E(a,b,r,r*1.15,'#152446');E(a+r*.3,b-r*.42,r*.4,r*.4,'#fff');E(a-r*.34,b+r*.46,r*.19,r*.19,'#fff')}
function cheeks(b,w){E(-w,b,4.5,2.8,'#ff8fab99');E(w,b,4.5,2.8,'#ff8fab99')}
function puff(a,b,rx,ry,c1='#ffffff',c2='#c3d3f0',ang=0){E(a,b,rx+1.3,ry+1.3,'#7f95c2',ang);E(a,b,rx,ry,ball(a,b,Math.max(rx,ry),c1,c2),ang)}
function stick(c,w,pts){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.stroke()}
function present(a,b){
  box(a-23,b-32,46,32,5,'#e93e52');box(a-26,b-39,52,11,4,'#ff5468');box(a-5,b-39,10,39,1,'#ffd23f');
  E(a-9,b-43,10,6,'#ffd23f',.5);E(a+9,b-43,10,6,'#ffd23f',-.5);E(a,b-40,4.5,4.5,'#ffb300');
}
function scenery(kind,id){
  const wave=Math.sin(t*4+id);
  E(0,2,40,8,'#1c3f6f2b');
  if(kind==='tree'){box(-5,-14,10,16,3,'#7a5038');
    for(const[y,w]of[[-8,36],[-30,29],[-50,21]]){P(lin(y-42,y,'#48c497','#0f6b5c'),()=>{g.moveTo(-w,y);g.quadraticCurveTo(0,y-10,w,y);g.lineTo(0,y-42)});P('#fff',()=>{g.moveTo(-9,y-31);g.lineTo(0,y-42);g.lineTo(9,y-31);g.quadraticCurveTo(0,y-24,-9,y-31)})}
    const lit=nightness();[[-20,-14],[14,-20],[-8,-36],[11,-48],[23,-10]].forEach(([a,b],n)=>{const c=['#ffd84d','#ff6b6b','#7fd6ff'][(n+id)%3];if(lit)glow(a,b,3.5,c,lit);E(a,b,3.5,3.5,c)});
    P('#ffd23f',()=>{for(let i=0;i<10;i++){const r=i%2?4:10,a=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(a)*r,-93+Math.sin(a)*r)}});if(lit)glow(0,-93,5,'#ffd84d',lit*.8)}
  else if(kind==='igloo'){g.save();g.scale(.62,.62);
    const skin=p=>{g.strokeStyle='#7f95c2';g.lineWidth=5.2;g.lineJoin='round';g.stroke(p);const l=g.createRadialGradient(-28,-62,5,0,-35,115);l.addColorStop(0,'#ffffff');l.addColorStop(1,'#c3d3f0');g.fillStyle=l;g.fill(p)};
    const dome=new Path2D('M-78 0C-78-114 78-114 78 0Q0 9-78 0Z');skin(dome);
    g.save();g.clip(dome);g.strokeStyle='#a9bbe0aa';g.lineWidth=2.8;g.lineCap='round';for(const[y,xs]of[[-27,[-48,48]],[-52,[-20,22]]]){g.beginPath();g.moveTo(-90,y-4);g.quadraticCurveTo(0,y+7,90,y-4);for(const x of xs){g.moveTo(x,y+2);g.lineTo(x*.92,y-22)}g.stroke()}g.restore();
    E(-42,-60,7,17,'#ffffffcc',.75);
    const arch=(rx,h)=>{const p=new Path2D();p.moveTo(-rx,6);p.lineTo(-rx,6-h+rx);p.arc(0,6-h+rx,rx,Math.PI,0);p.lineTo(rx,6);p.closePath();return p};
    skin(arch(33,55));g.fillStyle=lin(-36,6,'#274a86','#4c78bd');g.fill(arch(21,42));glow(0,-10,12,'#ffc46b',nightness()*.8);
    for(const[a,r]of[[-86,13],[-70,8],[86,14],[70,7]])E(a,5,r,r*.55,'#ffffff');g.restore()}
  else if(kind==='snowman'){
    stick('#8a5a38',3,[[-22,-33],[-38,-44],[-40,-53]]);stick('#8a5a38',3,[[22,-33],[37,-43+wave*5],[40,-55+wave*9]]);
    puff(0,-21,30,24);puff(0,-55,23,20);
    box(-22,-43,44,9,4.5,'#e93e52');box(9,-40,10,19,5,'#d22f45');
    E(0,-27,3,3,'#152446');E(0,-16,3,3,'#152446');
    eye(-8,-60,3);eye(8,-60,3);cheeks(-52,14);
    P('#ff9419',()=>{g.moveTo(-3,-56);g.lineTo(13,-52);g.lineTo(-2,-50)});
    for(const[a,b]of[[-7,-47],[-3,-44.5],[2,-44.5],[6,-47]])E(a,b,1.2,1.2,'#152446');
    box(-18,-76,36,6,3,'#23325c');box(-12,-93,24,20,5,'#23325c');box(-12,-81,24,6,1,'#e93e52')}
  else if(kind==='seal'){const bob=wave*1.5;
    puff(31,-8,11,6,'#fff','#b7c6e8',-.5);puff(8,-17,30,18);puff(-9,-37+bob,22,20);
    puff(9,-6,12,5,'#fff','#b7c6e8',.35);
    eye(-18,-40+bob,4);eye(-1,-40+bob,4);cheeks(-31+bob,20);
    E(-9.5,-32+bob,3.4,2.6,'#152446');
    for(const k of[-1,1])for(const d of[0,4])stick('#7f95c2',1,[[-9.5+k*5,-29+bob+d*.4],[-9.5+k*17,-31+bob+d]])}
  else if(kind==='chick'){
    E(-9,0,9,4,'#ff9f1c');E(9,0,9,4,'#ff9f1c');
    puff(-24,-30,7,15,'#aab8d4','#6b7a9e',.5);puff(24,-40,7,15,'#aab8d4','#6b7a9e',-2.3+wave*.3);
    puff(0,-24,24,24,'#dbe4f4','#8c9cbe');puff(0,-55,23,21,'#4a5578','#1c2442');
    E(-8,-55,11,12,'#fff');E(8,-55,11,12,'#fff');E(0,-48,15,10,'#fff');
    eye(-8,-55,3.8);eye(8,-55,3.8);cheeks(-48,13);
    P('#ff9f1c',()=>{g.moveTo(-5,-50);g.quadraticCurveTo(0,-53,5,-50);g.lineTo(0,-44)});
    stick('#4a5578',2,[[0,-76],[-3,-84]]);stick('#4a5578',2,[[1,-76],[6,-83]])}
  else if(kind==='bear'){
    puff(-15,-5,12,9);puff(15,-5,12,9);puff(-23,-27,8,14,'#fff','#c3d3f0',.55);puff(0,-23,23,22);
    puff(25,-37,8,14,'#fff','#c3d3f0',.7+wave*.3);
    puff(-18,-72,8,8);puff(18,-72,8,8);E(-18,-72,4,4,'#ffc2d1');E(18,-72,4,4,'#ffc2d1');
    puff(0,-55,24,21);
    box(-19,-40,38,8,4,'#1fa58c');box(-16,-37,9,18,4,'#17907a');
    eye(-9,-59,3.2);eye(9,-59,3.2);cheeks(-50,16);
    E(0,-48,10,7.5,'#e4ecfb');E(0,-51,4,3,'#152446');stick('#152446',1.3,[[-4,-45],[0,-43.5],[4,-45]])}
}
// where a neighbour stands: fixed beside the ice, its whole width clear of the path at every distance
const SIZE={snowman:2.65,tree:2.15,igloo:2.5,seal:2.65,chick:2.65,bear:2.65},WIDE={snowman:42,tree:37,igloo:56,seal:44,chick:33,bear:35};
// things shrink more gently than the path with distance, so they can be seen well before they arrive
const shown=s=>s<1?Math.pow(s,.68):s;
const beside=(o,z,s)=>center(z)+o.x*(half(s)+(WIDE[o.kind]*SIZE[o.kind]+10)*shown(s));
// very rarely a baby walrus rises out of a hole to see who is coming
function soft(a,b,rx,ry,c1='#f7d3b4',c2='#bd8260',ang=0){E(a,b,rx+1.4,ry+1.4,'#8a5638',ang);E(a,b,rx,ry,ball(a,b,Math.max(rx,ry),c1,c2),ang)}
function walrus(happy){
  soft(0,-16,32,32);
  soft(0,-55,36,32);
  for(const d of[-1,1])if(happy){g.strokeStyle='#2b1a22';g.lineCap='round';g.lineWidth=3.6;g.beginPath();g.moveTo(d*17-8,-59);g.bezierCurveTo(d*17-6,-69,d*17+6,-69,d*17+8,-59);g.stroke();
      g.lineWidth=1.8;g.beginPath();g.moveTo(d*24,-63);g.quadraticCurveTo(d*27,-64,d*29,-67);g.moveTo(d*25,-60);g.quadraticCurveTo(d*28,-60,d*30.5,-61.5);g.stroke()}
    else{E(d*17,-61,8,9,'#241824');E(d*17+2.5,-65,3.2,3.2,'#fff');E(d*17-3,-57,1.6,1.6,'#fff')}
  for(const d of[-1,1])P('#fffdf6',()=>{g.moveTo(d*3,-38);g.quadraticCurveTo(d*4,-23,d*8,-24);g.quadraticCurveTo(d*11,-27,d*11,-39)});
  for(const d of[-1,1]){soft(d*10,-43,12,10,'#fff0e2','#eec3a0');for(const[a,b]of[[7,-44],[13,-43],[10,-39]])E(d*a,b,1.1,1.1,'#9a6446')}
  E(0,-50,6,4.5,'#3a2430');E(-2,-51.5,2,1.3,'#ffffffaa');
  E(-27,-49,6.5,4,'#ff7f9fb0');E(27,-49,6.5,4,'#ff7f9fb0');
  if(happy){E(-27,-49,8.5,5.5,'#ff7f9f80');E(27,-49,8.5,5.5,'#ff7f9f80');
    P('#a63d55',()=>{g.moveTo(-6.5,-34);g.quadraticCurveTo(0,-36,6.5,-34);g.quadraticCurveTo(5,-23,0,-23);g.quadraticCurveTo(-5,-23,-6.5,-34)});E(0,-26.5,3.4,2.6,'#ff8fa6')}
  stick('#8a5638',1.8,[[0,-86],[-3,-94]]);stick('#8a5638',1.8,[[1,-86],[6,-92]]);
  soft(-31,0,14,8,'#e9bc99','#a96f50',.35);soft(31,0,14,8,'#e9bc99','#a96f50',-.35);
}
function thing(o){
  const z=(o.at-dist)/M,s=proj(z),prop=o.type==='prop';
  g.save();g.globalAlpha=clamp((FAR-z)/6);
  g.translate(prop?beside(o,z,s):center(z)+o.x*280*s,Y(s));g.scale(shown(s),shown(s));if(!prop)g.scale(.85,.85);
  if(prop){g.scale(SIZE[o.kind],SIZE[o.kind]);scenery(o.kind,o.id)}
  else if(o.type==='hole'){E(0,0,62,21,'#fff');E(0,2,54,17,lin(-15,19,'#06275c','#1788d6'));E(-18,9,17,3,'#ffffff77');
    const p=o.up||0;if(p){const rise=p*p*(3-2*p);   // comes up slowly, so you watch it rise
      g.save();g.beginPath();g.rect(-90,-220,180,222);g.ellipse(0,2,54,17,0,0,Math.PI);g.clip();
      g.translate(0,128*(1-rise)+3+(p>=1?Math.sin(t*6+o.at)*2:0));g.scale(1.2,1.2);walrus(o.hit);g.restore();
      stick('#ffffffdd',4,[[-44,6],[-24,13],[0,15],[24,13],[44,6]]);
      if(p<1)for(const d of[-1,1])for(const i of[1,2]){E(d*(34+i*17*p),-6-Math.sin(p*Math.PI)*i*26,5-i,7-i,'#d9f2ff')}}}
  else if(o.type==='fish'){const y=-34-Math.abs(Math.sin(t*5+o.x*3))*22;g.scale(1.65,1.65);E(0,0,24,6,'#1c4f8a22');E(0,y,42,34,'#ffffff44');g.drawImage(FISHIMG[o.v],-38,y-31,76,62)}
  else if(o.type==='gift'){const y=-12-Math.abs(Math.sin(t*4+o.x*3))*16;E(0,0,28,7,'#1c4f8a2b');E(0,y-26,50,44,'#ffffff55');g.translate(0,y);g.scale(2.1,2.1);present(0,0)}
  else{const y=-32-Math.abs(Math.sin(t*4+o.x*3))*12;g.scale(1.45,1.45);E(0,0,30,7,'#1c4f8a2b');E(0,y,44,40,'#ffffff55');g.translate(0,y);g.rotate(Math.sin(t*3+o.at)*.1);(o.v%2?starfish:shell)()}
  g.restore();
}
// one plain colour for each goal's pair of flags, with the score's star in white
const FLAGS=['#f2546b','#ffb526','#22b887','#3b7ddd','#8f63d8'];
function flag(c){
  box(-5,-228,10,228,5,'#9a6440');E(0,-232,11,11,'#ffc83d');E(-3,-235,3.5,3.5,'#fff3c4');
  const p=new Path2D('M4-220C46-242 82-196 138-214L138-134C82-116 46-162 4-140Z');g.fillStyle=c;g.fill(p);
  g.strokeStyle='#ffffff66';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(16,-214);g.bezierCurveTo(48,-228,82,-190,126,-204);g.stroke();
  g.fillStyle='#ffffff';g.beginPath();for(let i=0;i<10;i++){const q=i%2?11:25,a=i*Math.PI/5-Math.PI/2;g.lineTo(68+Math.cos(a)*q,-172+Math.sin(a)*q)}g.fill();
}
// a goal flag at each edge of the road, never on the ice Pip uses; both fly inward so they stay in view longer
function gate(n){
  const z=(goalAt(n)-dist)/M,s=proj(z),k=shown(s);
  g.save();g.globalAlpha=clamp((FAR-z)/6);
  for(const side of[-1,1]){
    g.save();g.translate(center(z)+side*(half(s)+8*s),Y(s));g.scale(-side*k,k);
    E(0,1,34,9,'#1c3f6f2b');flag(FLAGS[(n-1)%FLAGS.length]);
    E(-13,0,17,10,'#ffffff');E(13,0,17,10,'#ffffff');E(0,-4,20,13,'#ffffff');
    g.restore();
  }
  g.restore();
}
// yaw: 0 faces you, PI is his back. At a goal he spins right round to you, then carries on round to his back.
const ease=q=>{q=clamp(q);return q*q*(3-2*q)};
function turn(){
  if(party<=0)return{face:false,yaw:Math.PI-lean,grow:0,hop:0};
  const e=PARTY-party,away=clamp((e-(PARTY-.5))/.5),grow=clamp(e/.5)*(1-away);
  const yaw=e<.8?Math.atan2(Math.sin(lean),-Math.cos(lean))*(1-ease((e-.05)/.75)):e<PARTY-.8?.3*Math.sin((e-.8)*4.2):-Math.PI*ease((e-(PARTY-.8))/.72);
  const hop=e>.8&&e<1.8?Math.abs(Math.sin((e-.8)*Math.PI*2))*26:0;
  return{face:e>.7&&e<PARTY-.7,yaw,grow,hop};
}
const TUMBLE=1.35;
function tumbled(cx,cy){
  const e=TUMBLE-tumble,q=clamp(e/.55),up=clamp((e-1)/.35),lie=q*(1-up),high=Math.sin(q*Math.PI)*90,k=.7;
  E(cx,PY+48,46+lie*16-high*.2,10,'#1c4f8a33');
  g.save();g.translate(cx,cy-14+lie*14-high);g.rotate(fall.dir*1.7*lie);g.translate(0,60);
  for(const d of[-1,1])E(d*19+(q<1?d*4:0),q<1?-6:0,15,8,ball(d*19,-2,17,'#ffd97a','#f58a00'),d*.2);
  g.scale(k,k);g.drawImage(IMG[who][up>.5?2:q<1?0:1],-100,-206,200,224);g.restore();
  if(q>=1&&up<.5)for(let i=0;i<3;i++){const a=t*6+i*2.1,sx=cx+fall.dir*62+Math.cos(a)*30,sy=cy-52+Math.sin(a)*10;
    g.beginPath();for(let j=0;j<10;j++){const r=j%2?4:9,b=j*Math.PI/5;g.lineTo(sx+Math.cos(b)*r,sy+Math.sin(b)*r)}g.fillStyle='#ffd23f';g.fill()}
}
// ---- the 3D Pip ----
const curve=(a,b,c,d,n=14)=>Array.from({length:n+1},(_,i)=>{const q=i/n,p=1-q;return[0,1].map(k=>p*p*p*a[k]+3*p*p*q*b[k]+3*p*q*q*c[k]+q*q*q*d[k])});
const quad=(a,c,b,n=12)=>curve(a,[a[0]+(c[0]-a[0])*2/3,a[1]+(c[1]-a[1])*2/3],[b[0]+(c[0]-b[0])*2/3,b[1]+(c[1]-b[1])*2/3],b,n);
const ring2=(x,y,rx,ry,n=22)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.2832)*rx,y+Math.sin(i/n*6.2832)*ry]);
const SIDE=curve([0,92],[64,92],[64,34],[34,10],40);
const bodyW=v=>{for(let i=1;i<SIDE.length;i++)if(SIDE[i][1]<=v){const a=SIDE[i-1],b=SIDE[i];return a[0]+(b[0]-a[0])*clamp((a[1]-v)/(a[1]-b[1]||1))}return 34};
const FACE=[...curve([0,-42],[16,-68],[62,-62],[62,-20]),...curve([62,-20],[62,20],[32,33],[0,33]),...curve([0,33],[-32,33],[-62,20],[-62,-20]),...curve([-62,-20],[-62,-62],[-16,-68],[0,-42])];
const BEAK=[...curve([-9,2],[-5.4,-5.2],[5.4,-5.2],[9,2]),...quad([9,2],[0,10.6],[-9,2])];
const headZ=(u,v)=>74*Math.sqrt(Math.max(0,1-(u/74)**2-((v+25)/63)**2));
const onHead=(u,v)=>{const m=74*Math.sqrt(Math.max(0,1-((v+25)/63)**2)),a=clamp(u,-m,m);return[a,headZ(a,v)]};
const onBody=(u,v)=>{const m=bodyW(v),a=clamp(u,-m,m);return[a,Math.sqrt(m*m-a*a)]};
// where a flat point on his front ends up once he has turned; anything gone round the back is pressed to the edge
function wrap(pts,surf,yaw,out){
  let seen=false;
  const q=pts.map(([u,v])=>{let[a,z]=surf(u,v);if(out)z+=out(u,v);const r=Math.hypot(a,z),ang=Math.atan2(a,z)+yaw;
    if(Math.abs(ang)<Math.PI/2+(out?.3:0))seen=true;return[Math.sin(clamp(ang,-Math.PI/2,Math.PI/2))*r,v]});
  return seen?q:null;
}
function shape(q,fill){if(!q)return;g.beginPath();q.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=fill;g.fill()}
// the same off-centre shine the drawn Pip has, stretched to fit whatever it fills
function shine(cx,cy,hw,hh,stops,path){
  g.save();g.translate(cx,cy);g.scale(hw,hh);const l=g.createRadialGradient(-.28,-.44,0,-.28,-.44,1.7);stops.forEach(([o,c])=>l.addColorStop(o,c));
  g.fillStyle=l;g.beginPath();path();g.fill();g.restore();
}
function haze(cx,cy,rx,ry,rgb,al,rot=0){
  g.save();g.translate(cx,cy);g.rotate(rot);g.scale(rx,ry);const l=g.createRadialGradient(0,0,0,0,0,1.25);
  l.addColorStop(0,`rgba(${rgb},${al})`);l.addColorStop(.6,`rgba(${rgb},${al*.8})`);l.addColorStop(1,`rgba(${rgb},0)`);E(0,0,1.25,1.25,l);g.restore();
}
const INK=[[0,'#626a82'],[.62,'#252a3b'],[1,'#0c0e16']];
function solid(yaw,happy,cheer,step){
  const c=Math.cos(yaw),sn=Math.sin(yaw);yaw=Math.atan2(sn,c);   // keep within half a turn either way
  const back=clamp((1-c)/2),front=clamp(c);
  // feet, the farther one first
  [-1,1].map(d=>({d,a:d*25.6*c+14*sn,z:-d*25.6*sn+14*c})).sort((p,q)=>p.z-q.z).forEach(f=>{
    const y=94+f.z*.12-Math.max(0,f.d*step)*12;shine(f.a,y,21*(.78+.22*Math.abs(c)),11,[[0,'#ffd97a'],[1,'#f58a00']],()=>g.arc(0,0,1,0,7))});
  // flippers go behind or in front depending on which side of him they are
  const wing=d=>{const reach=53+3*back,a=d*reach*c,side=clamp(a/reach,-1,1),up=cheer*front;
    const wx=a*(1+.13*up),wy=45-19*up,ang=side*(-(34+2*back)*(1-up)+54*up)*Math.PI/180+(cheer?side*Math.sin(t*13)*.22*up:0),rx=13+4*Math.abs(sn),ry=28+2*back;
    g.save();g.translate(wx,wy);g.rotate(ang);shine(0,0,rx,ry,INK,()=>g.arc(0,0,1,0,7));haze(-3,-10,3.5,10,'255,255,255',.34);g.restore()};
  const depth=d=>-d*sn;
  for(const d of[-1,1])if(depth(d)<=.15)wing(d);
  const tail=()=>{const a=-34*sn,w=11*(.55+.45*Math.abs(c));P('#161a27',()=>{g.moveTo(a-w,84);g.quadraticCurveTo(a-w*.3,98,a,99);g.quadraticCurveTo(a+w*.3,98,a+w,84)})};
  if(c>=0)tail();
  shine(0,51,47,41,INK,()=>{g.moveTo(-34/47,-1);g.bezierCurveTo(-64/47,-17/41,-64/47,1,0,1);g.bezierCurveTo(64/47,1,64/47,-17/41,34/47,-1);g.closePath()});
  shape(wrap(ring2(0,61,37,29,28),onBody,yaw),lin(32,90,'#ffffff','#d3e1f7'));
  haze(0,88,40,8,'0,0,0',.16);
  if(c<0){tail();g.globalAlpha=-c*.22;stick('#aebbe0',5,curve([-52,40],[-58,62],[-50,80],[-32,87]));stick('#aebbe0',5,curve([52,40],[58,62],[50,80],[32,87]));g.globalAlpha=1}
  haze(0,37,48,13,'0,0,0',.3+.1*back);
  for(const d of[-1,1])if(depth(d)>.15)wing(d);
  // head
  shine(0,-25,74,63,INK,()=>g.arc(0,0,1,0,7));
  haze(-33,-61,22,11,'255,255,255',.4,-.52);E(-48,-47,6,4,'#ffffffaa',-.7);
  if(c<0){g.globalAlpha=-c*.28;stick('#aebbe0',5,curve([62,-50],[74,-30],[74,-6],[62,10]));g.globalAlpha=1}
  const mark=(pts,fill)=>shape(wrap(pts,onHead,yaw),fill);
  mark(FACE,lin(-60,33,'#ffffff','#e7f0fd'));
  for(const d of[-1,1]){
    mark(ring2(d*42,7,13,8.5),'#ff6f9445');mark(ring2(d*42,7,8.5,5.5),'#ff6f9470');
    if(happy){const q=wrap(quad([d*29-13,-8],[d*29,-25],[d*29+13,-8]),onHead,yaw);if(q)stick('#14121c',5.5,q)}
    else{mark(ring2(d*29,-12,14.5,16.5),'#0b0c16');mark(ring2(d*29,-6,10.4,7.2),'#2b3f86');
      mark(ring2(d*29+4.6,-18,6.1,6.4,14),'#fff');mark(ring2(d*29-5.2,-7,2.9,2.9,10),'#fff')}
  }
  const bulge=(u)=>11*Math.max(0,1-(u/10)**2);
  if(happy){const m=wrap(quad([-6.3,6],[0,19.1],[6.3,6]),onHead,yaw,u=>bulge(u)*.7);shape(m,'#8a2438');mark(ring2(0,11.4,3.4,2.5,10),front>.5?'#ff7b8e':'#ff7b8e00')}
  shape(wrap(BEAK,onHead,yaw,bulge),lin(-4,8,'#ffdc62','#ee8200'));
  if(front>.3)mark(ring2(-2.3,-.5,3.1,1.4,10),'#ffffffb0');
  const sw=.7+.3*Math.abs(c);
  stick('#0c0e16',6,quad([-4*sw,-84],[-8*sw,-100],[-22*sw,-102]));stick('#0c0e16',6,quad([3*sw,-86],[3*sw,-102],[15*sw,-107]));
}
function penguin(cx,cy){
  const step=st==='play'?Math.sin(run*Math.PI):0,lift=Math.max(0,PY-cy),k=.7,tn=turn(),spin=party>0;
  E(cx,PY+48,(46-Math.min(20,lift*.3))*(1+tn.grow*.5),10*(1+tn.grow*.5),'#1c4f8a33');
  g.save();g.translate(cx+(stumble>0?Math.sin(t*40)*5:0),cy+46-tn.hop);g.scale(1+tn.grow*.6,1+tn.grow*.6);
  g.rotate(spin?0:step*.07+vx*.06+bendAt(dist/M+2)*.07);
  const sq=lift>0?-.04:Math.abs(step)*.03;g.scale(k*(1+sq),k*(1-sq));g.translate(0,-94);
  solid(tn.yaw,tn.face,tn.face?1:0,tn.face?0:step*(1-tn.grow));
  g.restore();
}
const pace=()=>tumble>0?.12:party>0?1-.85*turn().grow:stumble>0?.4:1;   // flopped, celebrating, tripped, or away
const score=()=>Math.max(0,fishN*10+flagN*50+giftN*100-fam.lost);   // flagN counts shells and starfish
const stageNow=()=>dist<900?1:dist<STAGE?2:Math.floor(dist/STAGE)+2;
function figure(v,a,b,n,al='center',c='#fff'){
  g.font='700 '+n+'px Fredoka,system-ui,sans-serif';g.textAlign=al;g.lineJoin='round';
  g.lineWidth=n*.2;g.strokeStyle='#14284fb3';g.strokeText(v,a,b);g.fillStyle=c;g.fillText(v,a,b);
}
function ring(cx,cy,r,w){g.beginPath();g.arc(cx,cy,r,0,7);g.lineWidth=w+4;g.strokeStyle='#14284f80';g.stroke();g.lineWidth=w;g.strokeStyle='#5ee0bd';g.stroke()}
// one row, read left to right: what you have won, where you are on the way, how long you have been out
function hud(){
  const Ym=36,n=24,base=Ym+8.5,edge={lineJoin:'round',strokeStyle:'#14284fb3'};
  const clock=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0'),away=Math.ceil(goalAt(stageNow())-dist)+' m';
  g.font='700 '+n+'px Fredoka,system-ui,sans-serif';
  // score
  g.save();g.translate(27,Ym);g.beginPath();for(let i=0;i<10;i++){const r=i%2?6.5:15,a=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();
  Object.assign(g,edge);g.lineWidth=5;g.stroke();g.fillStyle='#ffd23f';g.fill();g.restore();
  const won=String(score()),wide=g.measureText(won).width;
  // stage, then the distance left to the next one
  g.font='700 '+n+'px Fredoka,system-ui,sans-serif';
  const left=W/2-(34+8+g.measureText(away).width)/2,k=1+Math.max(0,pop)*.25;
  figure(won,47,base,n*Math.min(1,(left-55)/wide),'left');   // a very long score shrinks rather than run into the stage
  g.save();g.translate(left+17,Ym);g.scale(k,k);ring(0,0,15,3.5);figure(stageNow(),0,6,17);g.restore();
  figure(away,left+42,base,n,'left');
  // time
  g.font='700 '+n+'px Fredoka,system-ui,sans-serif';
  const c='#fff',at=W-14-g.measureText(clock).width-20;
  g.lineCap='round';g.lineJoin='round';
  for(const[w,col]of[[7,'#14284fb3'],[3,c]]){g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.arc(at,Ym,11,0,7);g.moveTo(at,Ym-6);g.lineTo(at,Ym);g.lineTo(at+5,Ym+3);g.stroke()}
  figure(clock,W-14,base,n,'right',c);
}
function setLevel(v){if(st==='play')level=clamp(v,-1,1)}
// a baby walrus with a round head and body, so he can turn right round: his face travels with him
const wm=v=>36*Math.sqrt(Math.max(0,1-((v+55)/32)**2)),onW=(u,v)=>{const m=wm(v),a=clamp(u,-m,m);return[a,Math.sqrt(m*m-a*a)]};
function spinWalrus(yaw,happy){
  yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));
  const c=Math.cos(yaw),flip=(at,paint)=>{const a=at+yaw,z=Math.cos(a);paint(Math.sin(a)*31,z,.55+.45*Math.abs(z))};
  const flipper=front=>{for(const d of[-1,1])flip(d*1.35,(x,z,w)=>{if((z>.1)===front)soft(x,0,14*w,8,'#e9bc99','#a96f50',Math.sin(d*1.35+yaw)*.35)})};
  flipper(false);
  soft(0,-16,32,32);soft(0,-55,36,32);
  const facing=pts=>{const[u,v]=[0,1].map(i=>pts.reduce((n,p)=>n+p[i],0)/pts.length),[a,z]=onW(u,v);return Math.cos(Math.atan2(a,z)+yaw)>-.12};
  const put=(pts,fill,line,out)=>{const q=facing(pts)&&wrap(pts,onW,yaw,out);if(!q)return;shape(q,fill);if(line){g.strokeStyle=line;g.lineWidth=1.3;g.stroke()}};
  const stroke=(pts,w,col,out)=>{const q=facing(pts)&&wrap(pts,onW,yaw,out);if(q)stick(col,w,q)};
  for(const d of[-1,1]){
    if(happy)stroke(curve([d*17-8,-59],[d*17-6,-69],[d*17+6,-69],[d*17+8,-59]),3.6,'#2b1a22');
    else{put(ring2(d*17,-61,8,9),'#241824');put(ring2(d*17+2.5,-65,3.2,3.2,12),'#fff');put(ring2(d*17-3,-57,1.6,1.6,8),'#fff')}
    put(ring2(d*27,-48,8,5),'#ff7f9f99');
  }
  for(const d of[-1,1])if(34*c-d*7*Math.sin(yaw)>-6){const x=d*7*c+34*Math.sin(yaw);
    P('#fffdf6',()=>{g.moveTo(x-4,-39);g.lineTo(x+4,-39);g.quadraticCurveTo(x+3,-23,x,-23);g.quadraticCurveTo(x-3,-23,x-4,-39)})}
  for(const d of[-1,1]){put(ring2(d*10,-43,12,10),'#fbe6d3','#8a5638',()=>8);for(const[a,b]of[[7,-44],[13,-43],[10,-39]])put(ring2(d*a,b,1.1,1.1,6),'#9a6446',0,()=>9)}
  put(ring2(0,-50,6,4.5),'#3a2430',0,()=>12);
  if(happy){put([...quad([-6.5,-34],[0,-36],[6.5,-34]),...quad([6.5,-34],[5,-23],[0,-23]),...quad([0,-23],[-5,-23],[-6.5,-34])],'#a63d55',0,()=>6)}
  const w=.5+.5*Math.abs(c);stick('#8a5638',1.8,[[0,-86],[-3*w,-94]]);stick('#8a5638',1.8,[[w,-86],[6*w,-92]]);
  if(c<-.2)for(const d of[-1,1])soft(d*9*-c,9,9*-c,6,'#d9a47c','#9a6446',d*.4);   // hind flippers, seen from behind
  flipper(true);
}
// ---- at a goal: fish or baby walruses leap over him, out of one hole and into the other ----
// d is the way round: 1 goes clockwise (left to right over the top), -1 anticlockwise. q is 0 to 1 along the leap.
function leap(d,q,reach,high,sunk){
  const a=W/2-d*reach*Math.cos(Math.PI*q),b=PY+46+sunk-(high+sunk)*Math.sin(Math.PI*q);
  return{a,b,way:Math.atan2(-(high+sunk)*Math.cos(Math.PI*q)*Math.PI,d*reach*Math.sin(Math.PI*q)*Math.PI)};
}
function splash(a,q){
  const w=q<.2?q/.2:(1-q)/.2,feet=PY+46;if(w<=0||w>=1)return;
  for(const[dx,dy,r]of[[-30,-22,6],[-13,-44,4.5],[12,-40,5.5],[31,-19,4.5]])E(a+dx*(.5+w*.6),feet+dy*w*1.3,r*(1-w)+1.5,(r*(1-w)+1.5)*1.3,'#f2fbff');
}
function celebrate(){
  if(party<=0)return;
  const e=PARTY-party,k=stageNow()-1,both=k%5===0,fishes=both||k%2===1,friends=both||k%2===0;
  // the two kinds take turns, and each one changes direction every time it comes back
  const wd=both?(k%10===0?-1:1):(k/2)%2===1?1:-1,fd=both?-wd:((k-1)/2)%2===0?1:-1;
  const mid=W/2,feet=PY+46,badgeY=HZ*.62,fade=clamp(Math.min(e*4,party*3));
  const s=e<.35?e/.35*1.15:e<.5?1.15-(e-.35):1;
  g.save();g.globalAlpha=fade;g.translate(mid,badgeY);g.scale(s,s);ring(0,0,46,7);figure(stageNow(),0,19,54);g.restore();
  g.globalAlpha=fade;
  const reach=Math.min(152,mid-46),room=feet-(badgeY+95),high=Math.min(322,Math.max(250,room));
  for(const d of[-1,1]){E(mid+d*reach,feet,50,15,'#fff');E(mid+d*reach,feet+1,43,12,'#1765b0')}
  // whatever is under the water stays hidden
  g.save();g.beginPath();g.rect(0,0,W,feet+1);for(const d of[-1,1]){g.moveTo(mid+d*reach+43,feet+1);g.ellipse(mid+d*reach,feet+1,43,12,0,0,Math.PI)}g.clip();
  if(fishes)for(let i=0;i<9;i++){
    const q=(e-.4-i*.2)/1.15;if(q<=0||q>=1)continue;
    const p=leap(fd,q,reach,friends?high+65:high,34);
    g.save();g.translate(p.a,p.b);g.rotate(p.way+(fd<0?Math.PI:0));if(fd>0)g.scale(-1,1);g.drawImage(FISHIMG[(i+k)%FISHIMG.length],-37,-30,74,60);g.restore();
  }
  if(friends)for(let i=0;i<3;i++){
    const q=(e-.4-i*.78)/1.18;if(q<=0||q>=1)continue;
    const p=leap(wd,q,reach,high,62);
    g.save();g.translate(p.a,p.b);g.rotate(p.way+Math.PI/2);g.translate(0,42);spinWalrus(wd*.45,q>.3&&q<.75);g.restore();
  }
  g.restore();
  for(const d of[-1,1])stick('#ffffffdd',4,[[mid+d*reach-38,feet+5],[mid+d*reach-21,feet+11],[mid+d*reach,feet+13],[mid+d*reach+21,feet+11],[mid+d*reach+38,feet+5]]);
  if(friends)for(let i=0;i<3;i++){const q=(e-.4-i*.78)/1.18;if(q>0&&q<1)splash(q<.5?mid-wd*reach:mid+wd*reach,q)}
  if(fishes)for(let i=0;i<9;i++){const q=(e-.4-i*.2)/1.15;if(q>0&&q<1)splash(q<.5?mid-fd*reach:mid+fd*reach,q)}
  g.globalAlpha=1;
}
function draw(){
  survey();
  const p=palette();sky(p);wonders();road(p);
  const list=objs.filter(o=>st!=='title'||o.type==='prop').map(o=>[(o.at-dist)/M,()=>thing(o)]);
  for(const n of[stageNow()-1,stageNow()]){const z=(goalAt(n)-dist)/M;if(n>0&&z<=FAR&&z>-.4)list.push([z,()=>gate(n)])}
  list.sort((a,b)=>b[0]-a[0]).forEach(a=>a[1]());
  if(st!=='title'){
    const px=W/2+x*142*(1-turn().grow),py=PY-air*1.3;
    if(tumble>0&&party<=0)tumbled(px,py);else penguin(px,py);
    if(st==='play'&&speed<.85&&party<=0&&tumble<=0)for(let i=0;i<10;i++){const q=(t*3+i*.1)%1,side=i%2?1:-1;g.globalAlpha=1-q;E(px+side*(24+q*34),PY+46-q*14,6*(1-q)+2,4*(1-q)+2,'#fff')}
    g.globalAlpha=1;
    for(const k of sparks){const r=(.5-k.life)*140;E(px+Math.cos(k.a)*r,PY-20+Math.sin(k.a)*r,k.life*10,k.life*10,'#ffc400')}
  }
  for(const f of flakes)if(f.z!==undefined){const s=proj(f.z),r=Math.min(5.5,f.r*(.45+2.4*s));g.globalAlpha=.85*f.a*flurry();E(W/2+f.x*s,TOP+f.y*s,r,r,'#fff')}
  g.globalAlpha=1;
  if(st!=='title'){celebrate();for(const f of falling){g.globalAlpha=1-f.e/.9;star5(f.x+f.e*60,PY-90-Math.sin(f.e*3.5)*45+f.e*f.e*90,13,f.e*9);g.globalAlpha=1}hud();teach()}
}
// ---- pearl shells and starfish ----
function star4(a,b,r){P('#ffc928',()=>{g.moveTo(a,b-r);g.quadraticCurveTo(a,b,a+r,b);g.quadraticCurveTo(a,b,a,b+r);g.quadraticCurveTo(a,b,a-r,b);g.quadraticCurveTo(a,b,a,b-r)})}
function star5(a,b,r,ang){g.save();g.translate(a,b);g.rotate(ang);g.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.45:r,c=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(c)*q,Math.sin(c)*q)}g.closePath();g.lineWidth=4;g.strokeStyle='#14284fb3';g.stroke();g.fillStyle='#ffd23f';g.fill();g.restore()}
const SHELL=new Path2D('M0 24C-10 24 -16 20 -18 15C-32 5 -40 -5 -38 -16C-32 -20 -28 -22 -24 -21C-23 -30 -16 -33 -11 -29C-7 -36 7 -36 11 -29C16 -33 23 -30 24 -21C28 -22 32 -20 38 -16C40 -5 32 5 18 15C16 20 10 24 0 24Z');
function shell(){g.lineJoin='round';g.strokeStyle='#1f3566';g.lineWidth=5;g.stroke(SHELL);g.fillStyle=ball(0,-6,44,'#ffe3ec','#f0789c');g.fill(SHELL);
  g.strokeStyle='#ffffffaa';g.lineWidth=2.5;for(const[a,b]of[[-27,-12],[-15,-23],[0,-26],[15,-23],[27,-12]]){g.beginPath();g.moveTo(0,19);g.lineTo(a,b);g.stroke()}
  E(0,13,14,14,'#1f3566');E(0,13,11.5,11.5,ball(0,13,13,'#ffffff','#bdb4e4'));E(-4,9,4,3,'#fff')}
function starfish(){g.beginPath();for(let i=0;i<10;i++){const r=i%2?16:33,a=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.lineJoin='round';
  g.lineWidth=17;g.strokeStyle='#1f3566';g.stroke();g.lineWidth=12;g.strokeStyle='#f4832c';g.stroke();g.fillStyle=ball(0,0,34,'#ffe0a0','#f4832c');g.fill();
  for(const d of[-1,1]){E(d*7,-1,4,4.5,'#152446');E(d*7+1.5,-2.5,1.5,1.5,'#fff');E(d*14,6,3.5,2,'#ff6f8faa')}g.strokeStyle='#152446';g.lineWidth=2;g.lineCap='round';g.beginPath();g.arc(0,4,5,.25,Math.PI-.25);g.stroke()}
// ---- gifts open at the goal ----
function arrive(){
  const opened=fam.gift>0;fam.wonder=opened?fam.opened++:-1;fam.gift=0;show={opened};
}
// what the gift opened stays until the next goal, seen at night: shooting stars or southern lights, turn about
function wonders(){
  const w=fam.wonder;if(w<0||st!=='play')return;
  const night=nightness(),come=party>0?ease((PARTY-party-.6)/1.2):1,dark=clamp(night*2-.6);
  if(dark<=0)return;
  g.save();g.lineCap='round';
  if(w%2===0){
    for(let i=0;i<4;i++){const period=1.5+i*.3,q=((t+i*.55)%period)/1.1;if(q>=1)continue;
      const x=W*[.45,.8,1.02,.65][i]-q*150,y=HZ*[.2,.26,.14,.42][i]+q*82,l=70+i*18,gr=g.createLinearGradient(x,y,x+l,y-l*.55);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#ffffff00');
      g.globalAlpha=come*dark*Math.sin(q*Math.PI);g.strokeStyle=gr;g.lineWidth=3+i%2*2;g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y-l*.55);g.stroke();star4(x,y,11)}
  }else{
    [['#5dffc0',0,.34],['#6fd8ff',26,.24],['#c79bff',52,.2]].forEach(([c,o,al])=>{g.globalAlpha=al*come*dark;g.lineWidth=9;
      for(let x=-10;x<=W+10;x+=7){const top=HZ*.16+o+Math.sin(x*.018+o+t*.6)*30,h=60+30*Math.sin(x*.05+o+t*.9),gr=g.createLinearGradient(0,top,0,top+h);gr.addColorStop(0,c+'00');gr.addColorStop(.7,c);gr.addColorStop(1,c+'00');g.strokeStyle=gr;g.beginPath();g.moveTo(x,top);g.lineTo(x,top+h);g.stroke()}});
  }
  g.restore();
}
// the first run only: a chubby white hand shows steer, speed and jump without a word
const HAND=new Path2D('M-17 16C-17-7 17-7 17 16L17 56C19 45 37 45 39 57C41 48 58 49 59 61C62 54 77 57 77 70L77 84C77 113 55 130 27 130C8 130-4 122-14 110L-34 86C-46 70-28 56-15 68L-17 68Z');
function teach(){
  if(hint<=0||st!=='play')return;
  const e=6.6-hint,p=Math.min(2,Math.floor(e/2.2)),q=(e-p*2.2)/2.2,cx=W/2,cy=H*.57,fade=clamp(Math.min(q*6,(1-q)*6));
  let a=cx,b=cy,press=1;
  g.save();g.globalAlpha=fade;
  if(p===0){a=cx+Math.sin(q*Math.PI*2)*78;for(const d of[-1,1])stick('#fff',7,[[cx+d*112,cy-14],[cx+d*126,cy],[cx+d*112,cy+14]])}
  else if(p===1){b=cy+55-ease(q*1.4)*110;stick('#fff',7,[[cx-14,cy-76],[cx,cy-90],[cx+14,cy-76]]);stick('#ffffff88',12,[[cx,cy+55],[cx,b]])}
  else{const r=(q*3)%1;press=1-.12*(1-r);g.strokeStyle='#fff';g.lineWidth=5;g.globalAlpha=fade*(1-r);g.beginPath();g.arc(cx,cy,18+r*34,0,7);g.stroke();g.globalAlpha=fade}
  g.translate(a,b);g.scale(.85*press,.85*press);g.rotate(-.2);g.lineJoin='round';g.lineCap='round';
  g.save();g.shadowColor='#1c4f8a55';g.shadowBlur=16;g.shadowOffsetY=8;g.fillStyle=lin(0,130,'#ffffff','#e4ecfb');g.fill(HAND);g.restore();
  g.strokeStyle='#2b4478';g.lineWidth=5;g.stroke(HAND);g.lineWidth=4;for(const[x,y]of[[17,56],[39,57],[59,61]]){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+17);g.stroke()}
  g.restore();
}
// ---- game ----
const KINDS=['snowman','snowman','tree','igloo','seal','chick','bear'],pick=n=>Math.floor(Math.random()*n);
function fill(){
  const reach=dist+FAR*M;
  while(nextItem<=reach){
    const leg=nextItem<900?1:nextItem<STAGE?2:Math.floor(nextItem/STAGE)+2;
    if(goalAt(leg)-nextItem<30||(leg>1&&nextItem-goalAt(leg-1)<90)){nextItem+=28;continue}
    let r=Math.random(),type=r<.28?'hole':r<.68?'fish':r<.88?'flag':'gift';
    let pet;
    if(type==='hole'){if(nextItem-lastHole<75)type='fish';else{lastHole=nextItem;if(nextItem>=nextPet){pet=true;nextPet=nextItem+2000+pick(1600)}}}
    objs.push({type,at:nextItem,x:(pick(3)-1)*.75,v:pick(9),pet});nextItem+=28;
  }
  // one neighbour now and then, never the same one twice running, so the sides stay open
  while(nextProp<=reach){side=-side;let kind;do kind=KINDS[pick(KINDS.length)];while(kind===lastKind);lastKind=kind;
    if(![1,2,3].some(d=>Math.abs(nextProp-goalAt(Math.max(1,Math.floor(nextProp/STAGE)+d-1)))<22))objs.push({type:'prop',at:nextProp,x:side,kind,id:pick(99)});nextProp+=44+pick(40)}
}
function place(d){dist=d;objs=[];sparks=[];nextItem=d+(hint>0?170:70);lastHole=d;nextProp=d+22;x=air=jv=stumble=vx=lastX=lean=pan=party=tumble=0;nextPet=d+700+pick(700);fill()}
function save(){try{localStorage.setItem('iceDashRun',JSON.stringify({dist,time,fishN,flagN,giftN,fam}))}catch(e){}}
function start(){
  st='play';speed=1;level=0;saved=time;touches.clear();held={};falling=[];if(!hinted){hinted=true;hint=6.6}place(dist);
  try{if(matchMedia('(pointer:coarse)').matches)document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})}catch(e){}
  $('pick').hidden=true;playTune(tune,true);sfx('flag',.6);
  // on a phone, Play also fills the screen where the browser allows it
  const root=document.documentElement,full=root.requestFullscreen||root.webkitRequestFullscreen;
  if(full&&matchMedia('(pointer:coarse)').matches)try{const p=full.call(root);p&&p.catch(()=>{})}catch(e){}
}
function jump(){if(st==='play'&&air<=0&&party<=0&&tumble<=0){jv=265;air=.1;sfx('jump',.7)}}
function update(dt){
  run+=dt*(st==='play'?3+speed*3:3);snow(dt);
  sparks=sparks.filter(k=>(k.life-=dt)>0);
  if(st!=='play')return;
  time+=dt;stumble-=dt;pop-=dt;party-=dt;
  falling=falling.filter(f=>(f.e+=dt)<.9);
  if(hint>0){hint-=dt;if(hint<=0){try{localStorage.setItem('iceDashHand','1')}catch(e){}}}
  speed+=((level>0?1+level*3:1+level*.75)-speed)*Math.min(1,dt*6);
  const dir=(held.right?1:0)-(held.left?1:0);
  x=clamp(x+dir*dt*2.2,-1,1);
  if(tumble>0){tumble-=dt;const q=clamp((TUMBLE-tumble)/.55);x=fall.from+(fall.to-fall.from)*q*(2-q)}   // no steering mid-tumble
  if(party>0)x=lastX;   // no steering while he takes his bow
  vx=clamp(vx+((x-lastX)/(dt||1)*.5-vx)*Math.min(1,dt*10),-1.4,1.4);lastX=x;
  lean+=(clamp(vx,-1,1)*1.3-lean)*Math.min(1,dt*9);
  if(air>0){air+=jv*dt;jv-=520*dt;if(air<0)air=0}
  const before=dist,was=stageNow();const go=pace();dist+=speed*22*dt*go;
  pan-=bendAt(dist/M+6)*speed*dt*14*go;
  for(const o of objs){const up=o.pet?clamp((24-(o.at-dist))/17):0;if(up){if(!o.up)sfx('jump',.3);o.up=Math.max(o.up||0,up)}}
  objs=objs.filter(o=>{
    if(o.type!=='prop'&&before<o.at&&dist>=o.at&&Math.abs(o.x-x)<(o.pet?.36:o.type==='hole'?.3:.4)){
      if(o.pet){if(air<16&&party<=0&&tumble<=0){
        let dir=x>=o.x?1:-1;if(Math.abs(x+dir*.7)>1)dir=-dir;fall={from:x,to:clamp(x+dir*.7,-1,1),dir};
        tumble=TUMBLE;air=jv=0;o.hit=true;stumble=.6;sfx('bump');navigator.vibrate?.([80,60,120])}}
      else if(o.type==='hole'){if(air<8&&party<=0){const lose=Math.min(10,score());if(lose){fam.lost+=lose;falling.push({x:W/2+x*142,e:0})}stumble=.6;sfx('bump');navigator.vibrate?.(100)}}
      else{for(let i=0;i<12;i++)sparks.push({a:i/12*7,life:.5});if(o.type==='gift'){giftN++;fam.gift++;sfx('flag');sfx('fish')}else{sfx(o.type);if(o.type==='fish')fishN++;else flagN++}return false}
    }
    return o.at>dist-3;
  });
  fill();
  if(stageNow()>was){tumble=0;pop=1;party=PARTY;arrive();sfx('win',.6);save()}
  if(time-saved>1){saved=time;save()}
}
// ---- sound: the chosen tune plays on an audio player; effects use Web Audio ----
const player=new Audio();player.loop=true;player.preload='auto';
let playing=-1,note='';
const file=i=>'assets/music/tune'+(i+1)+'.mp3';
function status(msg){note=msg;const el=$('now');if(el)el.textContent=msg}
function playTune(i,restart){
  audio();
  if(playing!==i){playing=i;player.src=file(i);status('')}
  else if(restart&&player.readyState)player.currentTime=0;
  player.play().catch(e=>{if(e.name==='NotAllowedError')status('Tap the tune again to hear it')});
}
player.addEventListener('playing',()=>status(''));
// if the file will not stream, download it whole and play that copy
player.addEventListener('error',async()=>{
  const i=playing;
  if(player.src.startsWith('blob:')){status('This tune could not load');return}
  try{const r=await fetch(file(i));if(!r.ok)throw 0;const b=await r.blob();if(i!==playing)return;
    player.src=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));await player.play()}
  catch(e){status('Tap the tune again to hear it')}
});
let master;
const files={},decoded={};
const get=n=>files[n]??=fetch('assets/sounds/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
['jump','fish','flag','bump','win'].forEach(get);
function audio(){
  try{
    if(navigator.audioSession)navigator.audioSession.type='playback';
    if(!ac){ac=new AudioContext();master=ac.createGain();master.connect(ac.destination)}
    if(ac.state!=='running')ac.resume();
  }catch(e){}
}
const buffer=n=>decoded[n]??=get(n).then(d=>d?ac.decodeAudioData(d.slice(0)):null).catch(()=>null);
async function sfx(n,vol=1){
  if(!ac)return;
  const b=await buffer(n);if(!b)return;
  const src=ac.createBufferSource(),v=ac.createGain();src.buffer=b;v.gain.value=vol;src.connect(v).connect(master);src.start();
}
for(const ev of['pointerdown','pointerup','keydown'])addEventListener(ev,audio);
// ---- controls ----
const touches=new Map();
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(st==='play')save();held={};touches.clear();player.pause()}
  else if(playing>=0)player.play().catch(()=>{});
});
addEventListener('pagehide',()=>{if(st==='play')save()});
addEventListener('pointerdown',()=>{if(st==='play'&&player.paused)playTune(tune)});
const RANGE=120;   // screen pixels from normal speed to either extreme
cv.addEventListener('pointerdown',e=>{
  if(st!=='play')return;
  cv.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,{x:e.clientX,x0:e.clientX,y0:e.clientY,ax:e.clientX,ay:e.clientY,at:performance.now(),moved:false,dir:0,ext:0});
});
// each touch changes speed one way only, so a thumb drifting back cannot undo it
function swipe(p,cx,cy){
  if(!p.dir){
    const dx=cx-p.ax,dy=p.ay-cy;
    if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)*1.4){p.dir=Math.sign(dy);p.ext=p.ay;p.moved=true}
    else{if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)){p.ax=cx;p.ay=cy}return}
  }
  const more=(p.ext-cy)*p.dir;
  if(more>0){setLevel(level+p.dir*more/RANGE);p.ext=cy}
}
cv.addEventListener('pointermove',e=>{
  const p=touches.get(e.pointerId);if(!p||st!=='play')return;
  if(!p.moved&&Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<16)return;
  p.moved=true;
  x=clamp(x+(e.clientX-p.x)/Math.min(innerWidth*.2,90),-1,1);p.x=e.clientX;
  swipe(p,e.clientX,e.clientY);
});
function lift(e){
  const p=touches.get(e.pointerId);touches.delete(e.pointerId);
  if(Math.abs(level)<.08)level=0;   // settle on normal speed
  if(!p||st!=='play')return;
  if(e.type==='pointerup'){
    swipe(p,e.clientX,e.clientY);   // a quick flick may only show its full length here
    if(!p.moved&&performance.now()-p.at<350)jump();
  }
}
// keep the surrounding app from taking the swipe as a page scroll
document.addEventListener('touchmove',e=>{if(st==='play')e.preventDefault()},{passive:false});
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
const map={ArrowLeft:'left',ArrowRight:'right',a:'left',d:'right'};
addEventListener('keydown',e=>{
  if(map[e.key]){e.preventDefault();held[map[e.key]]=true}
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();setLevel(level+(e.key==='ArrowUp'?.25:-.25))}
  if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)jump()}
});
addEventListener('keyup',e=>{if(map[e.key])held[map[e.key]]=false});
addEventListener('blur',()=>held={});
const FEET='</defs><ellipse cx="-26" cy="94" rx="21" ry="10" fill="#f9a01b"/><ellipse cx="26" cy="94" rx="21" ry="10" fill="#f9a01b"/>';
function menu(){$('tune').textContent=TUNES[tune]}
function pickTune(i){
  tune=(i+TUNES.length)%TUNES.length;playTune(tune);
  try{localStorage.setItem('iceDashMusic',tune)}catch(e){}
  menu();
}
$('prev').onclick=()=>pickTune(tune-1);
$('next').onclick=()=>pickTune(tune+1);
$('tune').onclick=()=>pickTune(tune);
const face=ART[0].slice(0,2).map(v=>URI(v.replace('</defs>',FEET)));
$('pip').src=face[0];
setInterval(()=>{if(st!=='title')return;$('pip').src=face[1];setTimeout(()=>{$('pip').src=face[0]},180)},3200);
menu();
$('go').onclick=()=>start();
let last=0;
function loop(n){const dt=clamp((n-last)/1000,0,.033);last=n;t+=dt;update(dt);draw();requestAnimationFrame(loop)}
function boot(d){
  let was={};try{was=JSON.parse(localStorage.getItem('iceDashRun'))||{}}catch(e){}
  const from=d.dist>0?d:was;
  time=Math.max(0,+from.time||0);fishN=+from.fishN||0;flagN=+from.flagN||0;giftN=+from.giftN||0;fam=Object.assign(newFam(),from.fam);place(+from.dist||0);
  if(dist>0)$('go').setAttribute('aria-label','Continue');
  if(d.st==='play')start();
  requestAnimationFrame(loop);
}
window.claude?.hot?.snapshot(()=>({st,dist,time,fishN,flagN,giftN,fam}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
