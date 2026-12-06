/* Go My Picks! — opening animation (front door, plays once each time the app is opened).
   A ball carrier in Broncos-style colours runs at the camera and jukes defenders while the app loads underneath;
   when the app reports its data is on screen (postMessage {pickemReady}), he's tackled, the ball fumbles into the
   lens showing GO MY PICKS!, holds 1.25 s, and a football-shaped wipe reveals the app. Tap during the logo to skip.
   Skipped entirely for phones set to reduce motion; gives up waiting after 25 s. */
(function(){            // everything private, so nothing collides with the front door's own script
const cv=document.getElementById('intro'), ctx=cv.getContext('2d'), skipBtn=document.getElementById('introSkip');
let W=0,H=0,DPR=1,F=0,HOR=0;
const CAMH=3.1, RZ=3.4;                       // camera height (yd), runner distance from camera (yd)
function size(){DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;
  F=Math.min(H*0.55,W*1.15);HOR=H*0.31;}
addEventListener('resize',size);size();

/* ---------- colour helpers ---------- */
function hex(c){c=c.replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(c.substr(i,2),16));}
function mix(c,w,a){const x=hex(c),y=w?[255,255,255]:[0,0,0];return`rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*a)).join(',')})`;}
function vol(x0,y0,x1,y1,c){const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,mix(c,1,.35));g.addColorStop(.45,c);g.addColorStop(1,mix(c,0,.38));return g;}
const INK='#1b120a';

/* ---------- scenery ---------- */
const fans=[...Array(150)].map((_,i)=>({x:Math.random(),row:i%3,c:['#145c2c','#f2c230','#8e1b1b','#e8e2d0','#2b4d8c'][Math.random()*5|0],ph:Math.random()*6,arm:Math.random()<.35}));
const stars=[...Array(36)].map(()=>({x:Math.random(),y:Math.random()*0.16,r:Math.random()*1.3+0.4}));
function sky(t){
  const g=ctx.createLinearGradient(0,0,0,HOR);g.addColorStop(0,'#0a1230');g.addColorStop(1,'#2a3f86');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,HOR+2);
  ctx.fillStyle='#fff';stars.forEach(s=>{ctx.globalAlpha=.4+.3*Math.sin(t*2+s.x*40);ctx.beginPath();ctx.arc(s.x*W,s.y*H,s.r,0,7);ctx.fill();});ctx.globalAlpha=1;
  [0.1,0.9].forEach(px=>{const x=px*W,y=H*.07,r=Math.max(W,H)*.42;
    const lg=ctx.createRadialGradient(x,y,0,x,y,r);lg.addColorStop(0,'rgba(255,244,210,.75)');lg.addColorStop(.22,'rgba(255,230,170,.22)');lg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=lg;ctx.fillRect(0,0,W,HOR*1.7);
    ctx.fillStyle='#39405a';ctx.fillRect(x-2,y,4,HOR-y);                       // tower
    ctx.fillStyle=INK;rr(x-20,y-12,40,22,5);ctx.fill();
    ctx.fillStyle='#fff7dc';for(let i=0;i<4;i++)for(let j=0;j<2;j++){ctx.beginPath();ctx.arc(x-13+i*8.7,y-4+j*9,3.2,0,7);ctx.fill();}});
  const top=HOR-H*.1;                                                         // stands
  const sg=ctx.createLinearGradient(0,top,0,HOR);sg.addColorStop(0,'#1a2350');sg.addColorStop(1,'#0e1430');
  ctx.fillStyle=sg;ctx.fillRect(0,top,W,HOR-top+1);
  const rowH=(HOR-top)/3.4, u=Math.max(3,rowH*.34);
  for(let r=0;r<3;r++)fans.filter(f=>f.row===r).forEach(f=>{
    const x=f.x*W,b=top+rowH*(r+1)+Math.sin(t*6+f.ph)*u*.35*(f.arm?1:.4);
    ctx.fillStyle=mix(f.c,0,.25+.15*(2-r));
    ctx.beginPath();ctx.ellipse(x,b,u*1.1,u*.9,0,Math.PI,0);ctx.fill();
    ctx.fillStyle=mix('#c68b59',0,.2+.15*(2-r));ctx.beginPath();ctx.arc(x,b-u*1.25,u*.6,0,7);ctx.fill();
    if(f.arm){ctx.strokeStyle=mix(f.c,0,.25);ctx.lineWidth=u*.45;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+u*.7,b-u*.5);ctx.lineTo(x+u*1.1,b-u*(2+Math.sin(t*8+f.ph)*.5));ctx.stroke();}});
  ctx.fillStyle='#f2c230';ctx.fillRect(0,HOR-6,W,3);ctx.fillStyle='#0b2a17';ctx.fillRect(0,HOR-3,W,3);
}
const sx=(x,z)=>W/2+x*F/z, sy=(h,z)=>HOR+(CAMH-h)*F/z;
function field(camZ){
  const zN=1.05,zF=140,SL=26.7;
  const k0=Math.floor((camZ+zN)/5)-1,k1=Math.ceil((camZ+zF)/5);
  for(let k=k0;k<=k1;k++){
    let z1=k*5-camZ,z2=z1+5;if(z2<zN)continue;z1=Math.max(z1,zN);if(z1>zF)break;z2=Math.min(z2,zF);
    const y1=sy(0,z1),y2=sy(0,z2);
    ctx.fillStyle=(k&1)?'#3f9a3c':'#4aa845';
    ctx.beginPath();ctx.moveTo(sx(-SL,z1),y1);ctx.lineTo(sx(SL,z1),y1);ctx.lineTo(sx(SL,z2),y2);ctx.lineTo(sx(-SL,z2),y2);ctx.fill();
  }
  ctx.strokeStyle='rgba(255,255,255,.92)';ctx.lineCap='round';
  for(let k=k0;k<=k1;k++){const z=k*5-camZ;if(z<zN||z>zF)continue;const y=sy(0,z);
    ctx.lineWidth=Math.max(.6,.16*F/z);ctx.beginPath();ctx.moveTo(sx(-SL,z),y);ctx.lineTo(sx(SL,z),y);ctx.stroke();}
  for(let k=Math.floor(camZ+zN);k<camZ+60;k++){const z=k-camZ;if(z<zN)continue;const y=sy(0,z);ctx.lineWidth=Math.max(.5,.12*F/z);
    [-3.08,3.08].forEach(h=>{ctx.beginPath();ctx.moveTo(sx(h-.35,z),y);ctx.lineTo(sx(h+.35,z),y);ctx.stroke();});}
  ctx.lineWidth=2.5;[-SL,SL].forEach(x=>{ctx.beginPath();ctx.moveTo(sx(x,zN),sy(0,zN));ctx.lineTo(sx(x,zF),sy(0,zF));ctx.stroke();});
  const fog=ctx.createLinearGradient(0,HOR,0,HOR+H*.18);fog.addColorStop(0,'rgba(20,34,80,.95)');fog.addColorStop(1,'rgba(20,34,80,0)');
  ctx.fillStyle=fog;ctx.fillRect(0,HOR,W,H*.18);
  const pool=ctx.createRadialGradient(W/2,sy(0,RZ),0,W/2,sy(0,RZ),W*.9);  // light pool around the play
  pool.addColorStop(0,'rgba(255,240,190,.16)');pool.addColorStop(1,'rgba(255,240,190,0)');ctx.fillStyle=pool;ctx.fillRect(0,HOR,W,H-HOR);
}

/* ---------- characters: chunky, outlined, soft-shaded (1 unit = 1 yard) ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);}
function seg(pts,w,c){                                        // outlined, shaded capsule chain
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle=INK;ctx.lineWidth=w+.07;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
  const xs=pts.map(p=>p[0]);ctx.strokeStyle=vol(Math.min(...xs)-w/2,0,Math.max(...xs)+w/2,0,c);ctx.lineWidth=w;ctx.stroke();
}
function blob(path,c,x0,y0,x1,y1){path();ctx.fillStyle=vol(x0,y0,x1,y1,c);ctx.fill();ctx.lineWidth=.045;ctx.strokeStyle=INK;ctx.stroke();}
function ballShape(len,rot,fs,logo){
  const rx=Math.max(2,len/2*Math.abs(fs)),ry=len*.31;
  ctx.save();ctx.rotate(rot);
  const g=ctx.createRadialGradient(-rx*.35,-ry*.45,ry*.08,0,0,Math.max(rx,ry)*1.05);g.addColorStop(0,'#d98a4a');g.addColorStop(.55,'#8b4513');g.addColorStop(1,'#4a2208');
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,7);ctx.fill();
  ctx.lineWidth=Math.max(1.2,ry*.09);ctx.strokeStyle=logo>0?`rgba(255,255,255,${.35+.65*logo})`:INK;ctx.stroke();
  if(Math.abs(fs)>.45){ctx.save();ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,7);ctx.clip();
    ctx.strokeStyle='#f6f1e7';ctx.lineWidth=Math.max(1,ry*.07);
    [-1,1].forEach(s=>{ctx.beginPath();ctx.ellipse(s*rx*.74,0,rx*.05,ry*1.1,0,0,7);ctx.stroke();});
    ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.ellipse(-rx*.25,-ry*.5,rx*.45,ry*.18,-.15,0,7);ctx.fill();ctx.restore();
    ctx.strokeStyle='#f6f1e7';ctx.lineWidth=Math.max(1,ry*.08);ctx.beginPath();ctx.moveTo(-rx*.26,-ry*.58);ctx.lineTo(rx*.26,-ry*.58);ctx.stroke();
    ctx.lineWidth=Math.max(1,ry*.06);for(let i=-3;i<=3;i++){const x=i*rx*.075;ctx.beginPath();ctx.moveTo(x,-ry*.7);ctx.lineTo(x,-ry*.46);ctx.stroke();}}
  if(logo>0){ctx.globalAlpha=logo;ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=`900 ${ry*.42}px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif`;ctx.lineJoin='round';
    ctx.lineWidth=ry*.1;ctx.strokeStyle='#3a1a06';
    ctx.strokeText('GO MY',0,-ry*.02);ctx.fillText('GO MY',0,-ry*.02);ctx.strokeText('PICKS!',0,ry*.42);ctx.fillText('PICKS!',0,ry*.42);ctx.globalAlpha=1;}
  ctx.restore();
}
function cap(x1,y1,x2,y2,w1,w2,c){                    // tapered limb: shaded across its width, outlined a shade darker
  const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1e-4,nx=-dy/l,ny=dx/l,r1=w1/2,r2=w2/2,an=Math.atan2(ny,nx);
  ctx.beginPath();ctx.moveTo(x1+nx*r1,y1+ny*r1);ctx.lineTo(x2+nx*r2,y2+ny*r2);ctx.arc(x2,y2,r2,an,an+Math.PI,dx*ny-dy*nx>0);
  ctx.lineTo(x1-nx*r1,y1-ny*r1);ctx.arc(x1,y1,r1,an+Math.PI,an,dx*ny-dy*nx>0);ctx.closePath();
  const mx=(x1+x2)/2,my=(y1+y2)/2,w=Math.max(r1,r2);
  const g=ctx.createLinearGradient(mx-Math.abs(nx)*w-.02,my-Math.abs(ny)*w,mx+Math.abs(nx)*w,my+Math.abs(ny)*w);
  g.addColorStop(0,mix(c,1,.3));g.addColorStop(.4,c);g.addColorStop(1,mix(c,0,.4));
  ctx.fillStyle=g;ctx.fill();ctx.lineWidth=.022;ctx.strokeStyle=mix(c,0,.65);ctx.stroke();
}
function part(path,c,x0,y0,x1,y1){path();ctx.fillStyle=vol(x0,y0,x1,y1,c);ctx.fill();ctx.lineWidth=.022;ctx.strokeStyle=mix(c,0,.65);ctx.stroke();}
function player(x,z,p){
  const s=F/z,X=sx(x,z),Y=sy(0,z)-(p.air||0)*s;
  ctx.save();ctx.translate(X,sy(0,z));ctx.fillStyle='rgba(10,30,10,.36)';
  ctx.beginPath();ctx.ellipse(0,0,.5*s*(1+(p.down||0)*1.3),.12*s,0,0,7);ctx.fill();ctx.restore();
  ctx.save();ctx.translate(X,Y);ctx.rotate(p.rot||0);ctx.scale(s,s);
  const ph=p.ph||0,dive=p.dive||0,run=p.run?1:0,C=p.c;
  // smooth gait: everything follows sine curves with no hard corners (two bobs per stride, gentle sway and roll)
  const bob=run?(1-Math.cos(2*ph))*.03:0,sway=run?Math.sin(ph)*.025:0;
  ctx.translate(0,-bob);ctx.rotate((run?Math.sin(ph)*.035:0)+(p.lean||0));
  // ---- arm (shoulder → elbow → wrist → glove); front=true draws the arm swinging toward camera
  const arm=(sd,front)=>{
    if(p.carry&&sd>0)return;
    const sw=run?Math.sin(ph+(sd>0?Math.PI:0)):0;                        // -1 back … +1 forward, continuous
    if(front!==(dive?true:sw>-.35))return;                                   // only the deep back-swing goes behind the body
    const f=(sw+1)/2,fe=f*f*(3-2*f);
    const shx=sd*.44+sway,shy=-1.47;
    let ex=sd*(.6-.04*fe),ey=-1.2+.06*fe,hx=sd*(.56-.14*fe),hy=-.94-.26*fe;
    if(dive){ex=sd*.5;ey=-1.92;hx=sd*.36;hy=-2.25;}
    cap(shx,shy,ex,ey,.2,.15,C.jersey);                                      // sleeve over the bicep
    cap(shx+(ex-shx)*.62,shy+(ey-shy)*.62,shx+(ex-shx)*.7,shy+(ey-shy)*.7,.17,.16,C.stripe);
    cap(ex,ey,hx,hy,.14,.11,C.skin);                                          // forearm
    cap(hx+(ex-hx)*.12,hy+(ey-hy)*.12,hx+(ex-hx)*.22,hy+(ey-hy)*.22,.12,.12,'#f1f1f1');  // wrist tape
    part(()=>{ctx.beginPath();ctx.ellipse(hx,hy,.075,.085,0,0,7);},C.glove,hx-.08,hy-.08,hx+.08,hy+.08);
  };
  [-1,1].forEach(sd=>arm(sd,false));
  // ---- legs
  [-1,1].forEach(sd=>{
    const raw=run?(1+Math.sin(ph+(sd>0?0:Math.PI)))/2:0,lift=Math.pow(raw,1.7);   // soft knee drive, never snaps to zero
    const hx=sd*.14,hy=-.93,kx=sd*(.16+dive*.08),ky=-.5-lift*.2-dive*.15,fx=sd*(.17+dive*.12),fy=-lift*.3-dive*.25;
    cap(kx,ky,fx,fy-.07,.15,.11,C.sock);                                      // calf in socks
    cap(kx+(fx-kx)*.55,ky+(fy-ky)*.55,kx+(fx-kx)*.68,ky+(fy-ky)*.68,.13,.12,C.band);
    cap(hx,hy,kx,ky,.25,.19+lift*.03,C.pants);                                // thigh in pants
    part(()=>{ctx.beginPath();ctx.ellipse(kx,ky+.02,.1,.07+lift*.02,0,0,7);},C.pants,kx-.1,ky-.06,kx+.1,ky+.1);   // knee pad
    part(()=>{ctx.beginPath();ctx.moveTo(fx-.09,fy-.02);ctx.quadraticCurveTo(fx,fy-.13,fx+.09,fy-.02);ctx.quadraticCurveTo(fx+.1,fy+.03,fx,fy+.03);ctx.quadraticCurveTo(fx-.1,fy+.03,fx-.09,fy-.02);},'#1c1d22',fx-.1,fy-.1,fx+.1,fy+.04);
  });
  // ---- hips and pants stripe
  part(()=>{rr(-.27,-1.02,.54,.2,.07);},C.pants,-.27,-1.02,.27,-.82);
  [-1,1].forEach(sd=>{ctx.fillStyle=C.pstripe;ctx.fillRect(sd*.25-.02,-1.0,.04,.17);});
  ctx.fillStyle=mix(C.pants,0,.5);ctx.fillRect(-.27,-1.0,.54,.035);           // belt
  // ---- torso (jersey) with tapered waist
  part(()=>{ctx.beginPath();ctx.moveTo(-.25+sway*.3,-.98);ctx.lineTo(.25+sway*.3,-.98);ctx.quadraticCurveTo(.33,-1.2,.4+sway,-1.42);
    ctx.lineTo(-.4+sway,-1.42);ctx.quadraticCurveTo(-.33,-1.2,-.25+sway*.3,-.98);ctx.closePath();},C.jersey,-.4,-1.45,.4,-.98);
  // shoulder pads under the jersey
  [-1,1].forEach(sd=>part(()=>{ctx.beginPath();ctx.ellipse(sd*.3+sway,-1.48,.22,.12,sd*.18,0,7);},C.jersey,sd*.3-.2,-1.6,sd*.3+.2,-1.36));
  part(()=>{ctx.beginPath();ctx.ellipse(sway,-1.5,.26,.09,0,0,7);},C.jersey,-.26,-1.6,.26,-1.42);
  [-1,1].forEach(sd=>{ctx.fillStyle=C.stripe;ctx.beginPath();ctx.ellipse(sd*.42+sway,-1.42,.05,.09,sd*.3,0,7);ctx.fill();});
  // neck and collar
  cap(sway,-1.6,sway,-1.52,.13,.15,C.skin);
  ctx.fillStyle=C.trim;ctx.beginPath();ctx.moveTo(-.1+sway,-1.57);ctx.lineTo(sway,-1.48);ctx.lineTo(.1+sway,-1.57);ctx.lineTo(.07+sway,-1.57);ctx.lineTo(sway,-1.51);ctx.lineTo(-.07+sway,-1.57);ctx.fill();
  // number: outlined, like a real jersey
  ctx.save();ctx.translate(sway*.6,-1.2);ctx.font='900 .27px "Arial Black",Impact,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.lineWidth=.05;ctx.strokeStyle=C.numEdge;ctx.strokeText(p.num,0,0);ctx.fillStyle=C.num;ctx.fillText(p.num,0,0);ctx.restore();
  // ---- helmet (front view): shell, face, mask
  const hx=sway,hy=-1.79;
  part(()=>{ctx.beginPath();ctx.moveTo(hx-.22,hy+.15);ctx.bezierCurveTo(hx-.27,hy-.08,hx-.2,hy-.27,hx,hy-.27);ctx.bezierCurveTo(hx+.2,hy-.27,hx+.27,hy-.08,hx+.22,hy+.15);
    ctx.quadraticCurveTo(hx+.2,hy+.2,hx+.14,hy+.19);ctx.lineTo(hx-.14,hy+.19);ctx.quadraticCurveTo(hx-.2,hy+.2,hx-.22,hy+.15);ctx.closePath();},C.helmet,hx-.25,hy-.27,hx+.25,hy+.2);
  ctx.fillStyle=C.hstripe;ctx.beginPath();ctx.moveTo(hx-.035,hy-.27);ctx.lineTo(hx+.035,hy-.27);ctx.lineTo(hx+.03,hy-.1);ctx.lineTo(hx-.03,hy-.1);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.ellipse(hx-.1,hy-.16,.07,.035,-.6,0,7);ctx.fill();
  // face in the opening
  part(()=>{rr(hx-.12,hy-.1,.24,.27,.07);},C.skin,hx-.12,hy-.1,hx+.12,hy+.17);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(hx-.12,hy-.1,.24,.035);                        // shadow under the brim
  const mad=p.mad?1:0;
  [-1,1].forEach(sd=>{const ex=hx+sd*.055,ey=hy-.01;
    ctx.fillStyle='#111';ctx.fillRect(ex-.035,ey+.035,.07,.022);                              // eye black
    ctx.fillStyle='#f4f1ea';ctx.beginPath();ctx.ellipse(ex,ey,.03,.019,0,0,7);ctx.fill();
    ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.arc(ex,ey+.002,.014,0,7);ctx.fill();
    ctx.strokeStyle='#1d120a';ctx.lineWidth=.022;ctx.lineCap='round';ctx.beginPath();
    ctx.moveTo(ex+sd*.04,ey-.04-mad*.01);ctx.lineTo(ex-sd*.03,ey-.028+mad*.018);ctx.stroke();});
  ctx.strokeStyle='#3a2418';ctx.lineWidth=.016;ctx.beginPath();ctx.moveTo(hx,hy+.0);ctx.lineTo(hx-.012,hy+.06);ctx.lineTo(hx+.012,hy+.065);ctx.stroke();   // nose
  if(dive&&mad){ctx.fillStyle='#3b0f08';ctx.beginPath();ctx.ellipse(hx,hy+.115,.04,.028,0,0,7);ctx.fill();ctx.fillStyle='#e8e8e8';ctx.fillRect(hx-.03,hy+.098,.06,.012);}
  else{ctx.fillStyle='#e8e8e8';ctx.fillRect(hx-.035,hy+.105,.07,.018);}                    // mouthguard / gritted teeth
  // facemask cage
  ctx.strokeStyle=C.mask;ctx.lineCap='round';ctx.lineJoin='round';
  const bars=()=>{ctx.beginPath();ctx.moveTo(hx-.2,hy+.02);ctx.lineTo(hx+.2,hy+.02);
    ctx.moveTo(hx-.19,hy+.09);ctx.quadraticCurveTo(hx,hy+.13,hx+.19,hy+.09);
    ctx.moveTo(hx-.15,hy+.16);ctx.quadraticCurveTo(hx,hy+.21,hx+.15,hy+.16);
    ctx.moveTo(hx,hy+.02);ctx.lineTo(hx,hy+.2);
    ctx.moveTo(hx-.1,hy+.02);ctx.lineTo(hx-.09,hy+.18);ctx.moveTo(hx+.1,hy+.02);ctx.lineTo(hx+.09,hy+.18);ctx.stroke();};
  ctx.lineWidth=.04;ctx.strokeStyle=mix(C.mask,0,.6);bars();ctx.lineWidth=.024;ctx.strokeStyle=C.mask;bars();
  ctx.fillStyle='#f2f2f2';ctx.beginPath();ctx.ellipse(hx,hy+.23,.06,.03,0,0,7);ctx.fill();   // chin cup
  // ---- arms in front, then the ball tucked high and tight
  [-1,1].forEach(sd=>arm(sd,true));
  if(p.carry){const shx=.44+sway;
    cap(shx,-1.47,.58,-1.1,.2,.15,C.jersey);
    ctx.save();ctx.translate(.44,-1.27);ctx.scale(1/s,1/s);ballShape(.34*s,-.75,.85,0);ctx.restore();
    cap(.58,-1.1,.36,-1.2,.14,.11,C.skin);cap(.4,-1.18,.36,-1.2,.12,.12,'#f1f1f1');
    part(()=>{ctx.beginPath();ctx.ellipse(.32,-1.24,.075,.085,0,0,7);},C.glove,.24,-1.32,.4,-1.16);}
  ctx.restore();
}
/* ---------- effects ---------- */
let FX=[];
function puff(x,zf,n,big){for(let i=0;i<n;i++)FX.push({k:'dust',x:x+(Math.random()-.5)*.5*(big?2:1),zf:zf+(Math.random()-.5)*.4,h:.05,vx:(Math.random()-.5)*(big?2:.6),vh:Math.random()*(big?1.4:.5),r:(big?.25:.13)+Math.random()*.1,life:big?.9:.5,t:0});}
function chunks(x,zf){for(let i=0;i<10;i++)FX.push({k:'turf',x,zf,h:.1,vx:(Math.random()-.5)*3,vh:1.5+Math.random()*2,r:.05+Math.random()*.04,life:.8,t:0});}
function fx(dt,camZ){FX=FX.filter(f=>(f.t+=dt)<f.life);FX.forEach(f=>{f.x+=f.vx*dt;f.h=Math.max(0,f.h+f.vh*dt);f.vh-=(f.k==='turf'?6:.6)*dt;
  const z=f.zf-camZ;if(z<1)return;const a=1-f.t/f.life,R=f.r*(f.k==='dust'?1+f.t*2:1)*F/z;
  ctx.fillStyle=f.k==='dust'?`rgba(225,215,180,${.55*a})`:`rgba(40,110,35,${a})`;ctx.beginPath();ctx.arc(sx(f.x,z),sy(f.h,z),R,0,7);ctx.fill();});}
function burst(x,y,r,a){ctx.save();ctx.translate(x,y);ctx.beginPath();for(let i=0;i<20;i++){const rr2=i%2?r*.45:r;const an=i/20*Math.PI*2;ctx.lineTo(Math.cos(an)*rr2,Math.sin(an)*rr2);}
  ctx.closePath();ctx.globalAlpha=a;ctx.fillStyle='#fff3b0';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#f2a31f';ctx.stroke();ctx.restore();ctx.globalAlpha=1;}
// ball carrier in Broncos-style colours (orange jersey, navy trim and helmet, white pants); no team logos
const RUN={num:'21',run:1,carry:1,c:{jersey:'#fb4f14',stripe:'#ffffff',trim:'#0a2343',num:'#0a2343',numEdge:'#ffffff',helmet:'#0a2343',hstripe:'#fb4f14',
  mask:'#dfe4ea',pants:'#f3f1ea',pstripe:'#fb4f14',sock:'#0a2343',band:'#fb4f14',skin:'#8a5536',glove:'#0a2343'}};
const DEF=n=>({num:String(n),run:1,mad:1,c:{jersey:'#f4f4f2',stripe:'#a6192e',trim:'#a6192e',num:'#a6192e',numEdge:'#1b1b1b',helmet:'#a6192e',hstripe:'#ffffff',
  mask:'#b9bec5',pants:'#f4f4f2',pstripe:'#a6192e',sock:'#a6192e',band:'#ffffff',skin:['#d7a27a','#7a4a2e','#b77b50','#5c3620'][n%4],glove:'#1c1d22'}});

/* ---------- the play ---------- */
let S;                                      // state
function start(loadMs){
  S={t0:performance.now(),t:0,loadAt:loadMs===Infinity?Infinity:loadMs/1000,loaded:false,mode:'run',rz:0,rx:0,speed:7.5,ph:0,
     enc:null,next:1.0,defs:[],chasers:[0,1].map(i=>({x:(i?1:-1)*(2+Math.random()*2),zo:9+i*5,ph:Math.random()*6})),
     ball:null,flash:0,logoT:0,wipeT:0,num:55,shake:0,hitT:null,slowUntil:0};FX=[];
  cv.style.display='block';skipBtn.style.display='none';cv.style.opacity=1;
  requestAnimationFrame(frame);
}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function encounter(kind){const side=S.rx>0.1?1:S.rx<-0.1?-1:(Math.random()<.5?-1:1);
  const d={side,kind,t0:S.t,x0:S.rx,dx:side*3.6,zf:null,p:DEF([55,91,24,32,52,99][S.defs.length%6])};S.enc=d;S.defs.push(d);}
function step(dt){
  S.t+=dt;const t=S.t;
  if(!S.loaded&&t>=S.loadAt)S.loaded=true;
  if(S.mode==='run'||S.mode==='tackle'){S.rz-=S.speed*dt;const before=Math.floor(S.ph/Math.PI);S.ph+=dt*9.5*(S.speed/7.5);
    if(!RUN.runOff&&Math.floor(S.ph/Math.PI)!==before)puff(S.rx+(Math.floor(S.ph/Math.PI)%2?.18:-.18),S.rz+.1,2,false);}
  if(S.shake>0)S.shake=Math.max(0,S.shake-dt);
  if(S.prx==null)S.prx=S.rx;const vx=(S.rx-S.prx)/Math.max(dt,1e-3);S.prx=S.rx;S.lean=(S.lean||0)+((-vx*.09)-(S.lean||0))*Math.min(1,dt*10);
  const camZ=S.rz-RZ;
  // schedule encounters: keep dodging until the data is in (min 1.2 s of running), then the tackle
  if(S.mode==='run'&&!S.enc&&t>=S.next){encounter(S.loaded&&t>1.2?'tackle':'dodge');if(S.enc.kind==='tackle')S.mode='tackle';}
  const e=S.enc;
  if(e){const tau=t-e.t0;
    if(e.kind==='dodge'){
      const a=clamp(tau/0.55,0,1);e.dx=e.side*3.6+(e.x0-e.side*3.6)*ease(a);
      if(tau>0.22&&tau<0.55){const j=ease(clamp((tau-.22)/.3,0,1));S.rx=e.x0+(clamp(e.x0-e.side*0.95,-.65,.65)-e.x0)*j;}
      e.p.dive=clamp((tau-.32)/.2,0,1);e.p.rot=-e.side*1.45*ease(clamp((tau-.38)/.35,0,1));e.p.air=Math.sin(clamp((tau-.32)/.45,0,1)*Math.PI)*.35;
      e.p.run=tau<.38?1:0;e.p.down=clamp((tau-.6)/.2,0,1);
      if(tau>.62&&!e.landed){e.landed=1;puff(e.dx,e.zf,8,true);chunks(e.dx,e.zf);}
      if(tau>=.38&&e.zf==null)e.zf=S.rz+0.6;          // dive: stays on the turf and falls behind
      if(tau>.75){S.enc=null;S.next=t+(S.loaded?0.15:0.75+Math.random()*.5);}
    } else {                                        // tackle
      const a=clamp(tau/0.5,0,1);e.dx=e.side*3.6+(S.rx+e.side*.35-e.side*3.6)*ease(a);
      e.p.dive=clamp((tau-.28)/.2,0,1);e.p.run=tau<.35?1:0;
      if(tau>=.5){const k=ease(clamp((tau-.5)/.55,0,1));
        S.speed=7.5*(1-clamp((tau-.5)/.3,0,1));
        RUN.rot=-e.side*1.35*k;RUN.runOff=1;e.p.rot=-e.side*1.5*k;e.p.air=.3*(1-k);
        if(e.zf==null)e.zf=S.rz+0.4;
        if(!S.ball){S.ball={t0:t,x:S.rx+.3,h:1.2,trail:[]};S.shake=.4;S.hitT=t;S.slowUntil=t+.22;puff(S.rx,S.rz+.2,12,true);chunks(S.rx,S.rz+.2);}
        if(tau>1.2&&S.mode==='tackle'){S.mode='fumble';}
      }
    }
  }
  if(S.ball){const b=S.ball,u=clamp((t-b.t0)/0.95,0,1);b.u=u;if(u>=1&&S.mode!=='logo'&&S.mode!=='wipe'){S.mode='logo';S.logoT=t;S.flash=1;skipBtn.style.display='block';}}
  if(S.flash>0)S.flash=Math.max(0,S.flash-dt*5);
  if(S.mode==='logo'&&t-S.logoT>1.25){S.mode='wipe';S.wipeT=t;snapshot();}
  if(S.mode==='wipe'&&t-S.wipeT>0.6){S.mode='done';}
  return camZ;
}
let snap=null;
function snapshot(){snap=document.createElement('canvas');snap.width=cv.width;snap.height=cv.height;snap.getContext('2d').drawImage(cv,0,0);}
function draw(camZ){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if(S.mode==='wipe'){                        // ball-shaped iris opens onto the app
    const u=ease(clamp((S.t-S.wipeT)/0.6,0,1));ctx.clearRect(0,0,W,H);
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(snap,0,0);ctx.restore();
    ctx.globalCompositeOperation='destination-out';const R=Math.hypot(W,H)*1.1*u;
    ctx.beginPath();ctx.ellipse(W/2,H*.47,R,R*.62,0,0,7);ctx.fill();ctx.globalCompositeOperation='source-over';return;
  }
  ctx.save();if(S.shake>0){const m=S.shake*28;ctx.translate((Math.random()-.5)*m,(Math.random()-.5)*m);}
  sky(S.t);field(camZ);
  if(S.mode==='run'||(S.mode==='tackle'&&!S.ball)){ctx.strokeStyle='rgba(255,255,255,.13)';ctx.lineWidth=2;ctx.lineCap='round';  // speed lines
    for(let i=0;i<10;i++){const a=(i/10)*Math.PI*2+.3,ph=(S.t*1.6+i*.37)%1,r0=Math.max(W,H)*(.45+ph*.5);
      const cx=W/2,cy=sy(1.1,RZ);ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0*.8);ctx.lineTo(cx+Math.cos(a)*(r0+60),cy+Math.sin(a)*(r0+60)*.8);ctx.stroke();}}
  fx(0,camZ);
  // everything on the field, far to near
  const items=[];
  S.chasers.forEach(c=>{c.ph=S.t*9+c.x*3;const z=RZ+c.zo+Math.sin(S.t*.7+c.x)*.5;
    items.push({z,f:()=>player(c.x,z,Object.assign(DEF(c.x>0?72:41),{ph:c.ph,run:S.mode==='run'||S.mode==='tackle'?1:0}))});});
  S.defs.forEach(d=>{const z=d.zf==null?RZ+(d.kind==='tackle'?0.35:0.5):d.zf-camZ;if(z>90)return;
    items.push({z,f:()=>player(d.dx,z,Object.assign(d.p,{ph:S.ph+1.3}))});});
  if(S.mode!=='logo')items.push({z:RZ,f:()=>player(S.rx,RZ,Object.assign(RUN,{ph:S.ph,lean:RUN.runOff?0:clamp(S.lean||0,-.25,.25),run:RUN.runOff?0:1,carry:S.ball?0:1,dive:0,air:0}))});
  items.sort((a,b)=>b.z-a.z).forEach(i=>i.f());
  if(S.hitT!=null){const h=(S.t-S.hitT)/.3;if(h<1)burst(sx(S.rx,RZ),sy(1.3,RZ),(40+h*90)*(F/RZ)/120,1-h);}
  const lt=clamp((S.t-0.2)/0.4,0,1)*(S.ball?Math.max(0,1-(S.t-S.ball.t0)*3):1);   // loading line
  if(lt>0){ctx.globalAlpha=lt;ctx.fillStyle='#eef2f7';ctx.textAlign='center';ctx.font='600 15px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';
    const dots='.'.repeat(1+(Math.floor(S.t*3)%3));ctx.fillText('Loading your league'+dots,W/2,H-34-(window.visualViewport?0:0));ctx.globalAlpha=1;}
  // the fumble: ball tumbles out of the pile straight into the lens
  if(S.ball){const b=S.ball,u=b.u,ue=u*u*(3-2*u);
    const z0=RZ,z1=0.33*F/(Math.min(W,H*0.75)*0.82),z=z0+(z1-z0)*Math.pow(u,0.85);
    const X0=sx(b.x,z0),Y0=sy(b.h,z0),X=X0+(W/2-X0)*ue,Y=Y0+(H*.47-Y0)*ue-Math.sin(u*Math.PI)*H*.16;
    const len=.33*F/z, spin=(1-ue)*5*Math.PI, fs=Math.cos((1-ue)*3*Math.PI);
    if(S.mode==='logo'||u>0.85){const a=S.mode==='logo'?1:(u-.85)/.15;ctx.fillStyle=`rgba(5,7,13,${.72*a})`;ctx.fillRect(0,0,W,H);
      const gl=ctx.createRadialGradient(W/2,H*.47,0,W/2,H*.47,len*.9);gl.addColorStop(0,`rgba(242,194,48,${.35*a})`);gl.addColorStop(1,'rgba(242,194,48,0)');ctx.fillStyle=gl;ctx.fillRect(0,0,W,H);}
    b.trail.push([X,Y,len,spin,fs]);if(b.trail.length>5)b.trail.shift();
    if(S.mode!=='logo')b.trail.slice(0,-1).forEach((q,i)=>{ctx.save();ctx.globalAlpha=.12*(i+1);ctx.translate(q[0],q[1]);ballShape(q[2],q[3],q[4],0);ctx.restore();});ctx.globalAlpha=1;
    ctx.save();ctx.translate(X,Y);
    const pulse=S.mode==='logo'?1+.025*Math.sin((S.t-S.logoT)*6):1;ctx.scale(pulse,pulse);
    ballShape(len,spin,fs,clamp((u-.75)/.25,0,1));ctx.restore();
  }
  if(S.flash>0){ctx.fillStyle=`rgba(255,255,255,${S.flash*.85})`;ctx.fillRect(0,0,W,H);}
  // vignette
  const v=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');ctx.fillStyle=v;ctx.fillRect(-40,-40,W+80,H+80);
  ctx.restore();
}
let last=0;
function frame(now){
  if(!S)return;const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;
  const sdt=S.slowUntil>S.t?dt*.3:dt;const camZ=step(sdt);fx(sdt,camZ);
  if(S.mode==='done'){cv.remove();skipBtn.remove();S=null;return;}
  draw(camZ);requestAnimationFrame(frame);
}
function skip(){if(S&&S.mode==='logo'){S.logoT=S.t-1.25;}}
cv.addEventListener('click',skip);skipBtn.addEventListener('click',skip);
// The app tells the front door when the league data is on screen; until then he keeps running.
let ready=false;
window.addEventListener('message',e=>{if(e.data&&e.data.pickemReady){ready=true;if(S)S.loadAt=Math.min(S.loadAt,S.t);}});
setTimeout(()=>{ready=true;if(S)S.loadAt=Math.min(S.loadAt,S.t);},25000);            // never hold the app hostage

/* ---------- video version (realistic clips); the drawn animation above is the fallback ----------
   intro-run.mp4 loops (a camera-flash cut hides the seam) until the app is ready, then a flash cut into
   intro-tackle.mp4: the hit, the fumble, the ball into the lens. GO MY PICKS! is set on the ball, held 1.25 s,
   and a football-shaped opening reveals the app. If the video can't start quickly (Low Power Mode blocks
   autoplay, slow connection), the drawn animation plays instead. */
const RUN_CENTER=.52, LOGO={x:.475,y:.62};                     // where things sit in the 1284×716 frames
const TACKLE_FROM=.45, TACKLE_RATE=1.15;
const TRACK=[[0,.5],[.8,.53],[1,.56],[1.2,.52],[1.4,.45],[1.6,.48],[1.8,.5],[2,.45],[3,.45],[3.8,.5],[4.4,.475],[9,.475]];
function trackAt(t){for(let i=1;i<TRACK.length;i++)if(t<=TRACK[i][0]){const[a,ca]=TRACK[i-1],[b,cb]=TRACK[i];return ca+(cb-ca)*(t-a)/(b-a);}return .475;}
function playVideo(){return new Promise((resolve,reject)=>{
  const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:52;background:#05070d;overflow:hidden;touch-action:none';
  const mk=src=>{const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;
    v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='auto';
    v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#05070d';v.src=src;return v;};
  const run=mk('intro-run.mp4?v=1'),tk=mk('intro-tackle.mp4?v=1');run.poster='intro-poster.jpg?v=1';tk.style.opacity=0;
  const flash=document.createElement('div');flash.style.cssText='position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none';
  const logo=document.createElement('div');logo.innerHTML='GO MY<br>PICKS!';
  logo.style.cssText='position:absolute;left:0;top:0;transform:translate(-50%,-50%) scale(1.25);opacity:0;color:#fff;text-align:center;'+
    'font:900 40px/0.95 "Arial Black",Impact,"Helvetica Neue",sans-serif;letter-spacing:.02em;white-space:nowrap;pointer-events:none;'+
    'text-shadow:0 2px 0 #3a1a06,0 4px 10px rgba(0,0,0,.55),0 0 24px rgba(242,194,48,.45);transition:opacity .35s ease,transform .45s cubic-bezier(.2,1.4,.4,1)';
  // "Loading" caption so everyone knows the app is on its way; fades out at the cut to the tackle
  const shade=document.createElement('div');
  shade.style.cssText='position:absolute;left:0;right:0;bottom:0;height:30%;pointer-events:none;background:linear-gradient(transparent,rgba(5,7,13,.78));transition:opacity .4s';
  const cap=document.createElement('div');
  cap.style.cssText='position:absolute;left:0;right:0;bottom:calc(30px + env(safe-area-inset-bottom,0px));text-align:center;color:#fff;pointer-events:none;'+
    'font:700 17px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;letter-spacing:.04em;text-shadow:0 2px 8px rgba(0,0,0,.7);transition:opacity .4s';
  cap.innerHTML='<div style="display:inline-flex;align-items:center;gap:10px"><span class="gmpSpin"></span>Loading your league<span class="gmpDots"></span></div>'+
    '<div style="margin:10px auto 0;width:min(220px,55vw);height:4px;border-radius:2px;background:rgba(255,255,255,.22);overflow:hidden"><i class="gmpBar"></i></div>';
  const css=document.createElement('style');
  css.textContent='.gmpSpin{width:16px;height:16px;border-radius:50%;border:2.5px solid rgba(255,255,255,.3);border-top-color:#fb4f14;animation:gmpS .8s linear infinite}'+
    '.gmpDots::after{content:"";display:inline-block;width:1.2em;text-align:left;animation:gmpD 1.2s steps(4) infinite}'+
    '.gmpBar{display:block;height:100%;width:40%;border-radius:2px;background:#fb4f14;animation:gmpB 1.3s ease-in-out infinite}'+
    '@keyframes gmpS{to{transform:rotate(360deg)}}@keyframes gmpD{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}'+
    '@keyframes gmpB{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}';
  box.append(run,tk,shade,cap,logo,flash,css);document.body.appendChild(box);
  let started=false,phase='run',t0=0,busy=false;
  const fail=()=>{if(started)return;started=true;box.remove();reject();};
  const to=setTimeout(fail,3500);
  run.addEventListener('error',fail);
  run.addEventListener('playing',()=>{if(started)return;started=true;clearTimeout(to);cv.style.display='none';t0=performance.now();resolve();requestAnimationFrame(tick);},{once:true});
  const pr=run.play();if(pr&&pr.catch)pr.catch(fail);
  try{tk.load();}catch(e){}
  function crop(v,c){const W=innerWidth,H=innerHeight,vw=v.videoWidth||1284,vh=v.videoHeight||716,k=Math.max(W/vw,H/vh),Iw=vw*k,Ih=vh*k;
    const p=Iw>W+1?Math.min(1,Math.max(0,(c*Iw-W/2)/(Iw-W))):.5;v.style.objectPosition=(p*100).toFixed(2)+'% 50%';
    return{k,Iw,Ih,offX:(W-Iw)*p,offY:(H-Ih)/2,W,H};}
  function cut(atPeak){busy=true;flash.style.transition='opacity .12s ease-in';flash.style.opacity=.9;
    setTimeout(()=>{atPeak();flash.style.transition='opacity .3s ease-out';flash.style.opacity=0;setTimeout(()=>{busy=false;},300);},120);}
  function showLogo(){phase='logo';tk.pause();
    const g=crop(tk,LOGO.x);logo.style.left=(g.offX+LOGO.x*g.Iw)+'px';logo.style.top=(g.offY+LOGO.y*g.Ih)+'px';
    logo.style.fontSize=Math.min(g.W*.16,g.Iw*.075)+'px';
    requestAnimationFrame(()=>{logo.style.opacity=1;logo.style.transform='translate(-50%,-50%) scale(1)';});
    flash.style.transition='opacity .08s';flash.style.opacity=.5;setTimeout(()=>{flash.style.transition='opacity .4s';flash.style.opacity=0;},90);
    setTimeout(wipe,1250);}
  function wipe(){if(phase==='wipe'||phase==='done')return;phase='wipe';skipBtn.style.display='none';
    const T0=performance.now(),R=Math.hypot(innerWidth,innerHeight)*1.05;
    (function step(now){const u=Math.min(1,(now-T0)/600),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,r=Math.max(1,R*e);
      const m=`radial-gradient(ellipse ${r}px ${r*.62}px at 50% 55%, transparent 97%, #000 100%)`;
      box.style.webkitMaskImage=m;box.style.maskImage=m;
      if(u<1)requestAnimationFrame(step);else{phase='done';box.remove();cv.remove();skipBtn.remove();}})(T0);}
  function skipNow(){if(!ready)return;if(phase==='tackle'){showLogo();}else if(phase==='logo'){wipe();}}
  box.addEventListener('click',skipNow);skipBtn.addEventListener('click',skipNow);
  function tick(){
    if(phase==='done')return;
    if(phase==='run'){crop(run,RUN_CENTER);
      const el=(performance.now()-t0)/1000;
      if(!busy&&ready&&el>1.2&&tk.readyState>=2){                   // the app is ready: cut to the hit
        phase='cut';cap.style.opacity=0;shade.style.opacity=0;cut(()=>{try{tk.currentTime=TACKLE_FROM;}catch(e){}tk.playbackRate=TACKLE_RATE;tk.style.opacity=1;run.style.opacity=0;
          const q=tk.play();if(q&&q.catch)q.catch(()=>showLogo());run.pause();phase='tackle';skipBtn.style.display='block';});}
      else if(!busy&&run.duration&&run.currentTime>=run.duration-.12)cut(()=>{run.currentTime=0;run.play();});   // loop seam
    }
    if(phase==='tackle'){crop(tk,trackAt(tk.currentTime));if(tk.ended||(tk.duration&&tk.currentTime>=tk.duration-.06))showLogo();}
    requestAnimationFrame(tick);}
  tk.addEventListener('error',()=>{if(phase==='tackle')showLogo();});
});}

if(matchMedia('(prefers-reduced-motion: reduce)').matches){cv.remove();skipBtn.remove();}
else{cv.style.display='block';
  playVideo().catch(()=>{cv.style.display='block';start(ready?0:Infinity);});}
})();