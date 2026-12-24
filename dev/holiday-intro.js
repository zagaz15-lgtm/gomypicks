/* Go My Picks! — holiday opening animations (dev front door). Plays instead of Intro.js during the holiday
   theme's dates: Thanksgiving (a turkey runs laps with the ball) and Christmas (Santa hops roof to roof).
   Loops while the app loads; when the app says its data is on screen ({pickemReady}) it cuts to the finale —
   the ball flies into the lens with GO MY PICKS! — holds, then a football-shaped opening reveals the app.
   Tap during the logo to skip. Skipped for phones set to reduce motion; gives up waiting after 25 s. */
(function(){
const KIND=window.GMP_HOLI_INTRO;                                 // 'thx' or 'xmas', set by the front door
const cv=document.getElementById('intro'), ctx=cv.getContext('2d'), skipBtn=document.getElementById('introSkip');
if(!cv||!KIND){ return; }
let W=0,H=0,DPR=1;
function size(){ DPR=Math.min(2,devicePixelRatio||1); W=innerWidth; H=innerHeight; cv.width=W*DPR; cv.height=H*DPR; }
addEventListener('resize',size); size();
const SL=new Image(); SL.src='dev/holiday/sleigh.png';
// title lettering for the sky greeting (Happy Thanksgiving! / Merry Christmas!)
try{ const l=document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Lobster&family=Mountains+of+Christmas:wght@700&display=swap'; document.head.appendChild(l); }catch(e){}
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, easeIn=t=>t*t*t;
function rnd(seed){ let s=seed; return ()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
const LOOP=6, FIN=2.6, HOLD=1.25;
/* ---------- the football with the name on it ---------- */
function ball(cx,cy,len,rot,label){
  const h=len*.58; ctx.save(); ctx.translate(cx,cy); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(-len/2,0); ctx.bezierCurveTo(-len*.33,-h*.92,len*.33,-h*.92,len/2,0); ctx.bezierCurveTo(len*.33,h*.92,-len*.33,h*.92,-len/2,0); ctx.closePath();
  const g=ctx.createLinearGradient(0,-h/2,0,h/2); g.addColorStop(0,'#A85E2A'); g.addColorStop(.5,'#8B4A1C'); g.addColorStop(1,'#5E2F10');
  ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=Math.max(1.5,len*.02); ctx.strokeStyle='#fff'; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.strokeStyle='#fff'; ctx.lineWidth=Math.max(1.5,len*.022);
  [-.31,.31].forEach(k=>{ ctx.beginPath(); ctx.moveTo(len*k-len*.03*Math.sign(k),-h*.5); ctx.quadraticCurveTo(len*k+len*.02*Math.sign(k),0,len*k-len*.03*Math.sign(k),h*.5); ctx.stroke(); });
  ctx.restore();
  ctx.lineCap='round'; ctx.lineWidth=Math.max(1.2,len*.016); ctx.beginPath(); ctx.moveTo(-len*.12,-h*.36); ctx.lineTo(len*.12,-h*.36);
  for(let i=0;i<5;i++){ const x=-len*.09+i*len*.045; ctx.moveTo(x,-h*.42); ctx.lineTo(x,-h*.3); } ctx.stroke();
  if(label&&len>40){ ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.textBaseline='middle'; const f=len*.135;
    ctx.font=`900 ${f}px "Arial Black",Inter,sans-serif`; ctx.fillText('GO MY',0,-f*.05); ctx.fillText('PICKS!',0,f*1.02); }
  ctx.restore(); }
function logoEnd(u){   // ball in the lens, then hold
  const len=W*.92; ball(W/2,H*.5,len*(1+(1-ease(clamp(u*3,0,1)))*.3),0,true);
  if(u<.25){ ctx.fillStyle=`rgba(255,255,255,${(1-u/.25)*.8})`; ctx.fillRect(0,0,W,H); } }

/* ---------- greeting in the sky ---------- */
function skyTitle(txt,font,fill,shadow,t,y){
  const fade=t<LOOP?1:t<LOOP+.5?1-(t-LOOP)/.5:0; if(fade<=0) return; const rise=Math.min(1,t/.8);
  ctx.save(); ctx.globalAlpha=fade*rise; ctx.textAlign='center'; ctx.textBaseline='middle';
  let f=Math.min(W*.15,64); ctx.font=`${font} ${f}px ${FONTS}`; while(ctx.measureText(txt).width>W*.9&&f>18){ f-=2; ctx.font=`${font} ${f}px ${FONTS}`; }
  const yy=y-(1-rise)*20+Math.sin(t*1.6)*3;
  ctx.shadowColor=shadow; ctx.shadowBlur=18; ctx.lineWidth=Math.max(3,f*.09); ctx.strokeStyle='rgba(40,16,6,.75)'; ctx.strokeText(txt,W/2,yy);
  ctx.fillStyle=fill; ctx.fillText(txt,W/2,yy); ctx.restore(); }
let FONTS='"Lobster","Georgia",serif';
/* =================== THANKSGIVING =================== */
const LEAVES=(()=>{ const r=rnd(7); return [...Array(26)].map(()=>({x:r(),y:r(),s:8+r()*10,sp:.05+r()*.08,ph:r()*TAU,c:['#E8861A','#C8471B','#F2B33D','#9C3D14','#D9661F'][r()*5|0]})); })();
const TREES=(()=>{ const r=rnd(3); return [...Array(14)].map((_,i)=>({x:i/13+r()*.04,r:.06+r()*.05,c:['#B5551A','#C8471B','#8E3B14','#D9661F','#7A4A1A'][r()*5|0]})); })();
function leaf(x,y,s,rot,c){ ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.fillStyle=c; ctx.beginPath();
  for(let i=0;i<10;i++){ const a=i/10*TAU, rr=i%2?s*.45:s; ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr*.85); } ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(60,25,10,.6)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,s*1.3); ctx.stroke(); ctx.restore(); }
function fieldScene(t){
  const hor=H*.42, sky=ctx.createLinearGradient(0,0,0,hor);
  sky.addColorStop(0,'#3B1D4A'); sky.addColorStop(.55,'#C2522B'); sky.addColorStop(1,'#F2A24A'); ctx.fillStyle=sky; ctx.fillRect(0,0,W,hor+1);
  const sun=ctx.createRadialGradient(W*.7,hor*.88,0,W*.7,hor*.88,W*.5); sun.addColorStop(0,'rgba(255,230,160,.95)'); sun.addColorStop(.12,'rgba(255,200,110,.6)'); sun.addColorStop(1,'rgba(255,160,80,0)');
  ctx.fillStyle=sun; ctx.fillRect(0,0,W,hor);
  TREES.forEach(tr=>{ ctx.fillStyle=tr.c; ctx.beginPath(); ctx.arc(tr.x*W,hor-2,tr.r*W,Math.PI,0); ctx.fill(); });
  ctx.fillStyle='#5A2A12'; ctx.fillRect(0,hor-4,W,6);
  const fg=ctx.createLinearGradient(0,hor,0,H); fg.addColorStop(0,'#3F6B2A'); fg.addColorStop(1,'#2C5320'); ctx.fillStyle=fg; ctx.fillRect(0,hor,W,H-hor);
  ctx.fillStyle='rgba(255,255,255,.06)'; for(let i=0;i<8;i++){ const y0=hor+(H-hor)*Math.pow(i/8,1.6), y1=hor+(H-hor)*Math.pow((i+.5)/8,1.6); ctx.fillRect(0,y0,W,y1-y0); }
  // yard lines run across the screen; the camera looks down the field
  const yl=i=>hor+(H-hor)*Math.pow(i/10,1.7), sx=(y,k)=>W/2+k*lerp(W*.2,W*.62,(y-hor)/(H-hor));
  ctx.strokeStyle='rgba(255,255,255,.9)';
  for(let i=1;i<=10;i++){ const y=yl(i), d=(y-hor)/(H-hor); ctx.lineWidth=1+d*3.5; ctx.beginPath(); ctx.moveTo(sx(y,-1),y); ctx.lineTo(sx(y,1),y); ctx.stroke();
    ctx.lineWidth=1+d*2; for(const k of [-.3,.3]){ const y2=lerp(y,yl(i+1),.5); ctx.beginPath(); ctx.moveTo(W/2+k*(sx(y2,1)-W/2)-4-d*6,y2); ctx.lineTo(W/2+k*(sx(y2,1)-W/2)+4+d*6,y2); ctx.stroke(); }
    if(i%2===0&&i<10){ ctx.fillStyle='rgba(255,255,255,.85)'; ctx.font=`800 ${8+d*20}px Inter,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='bottom';
      const n=String([10,20,30,40,50,40,30,20,10][(i/2|0)%9]); ctx.fillText(n,W/2+(sx(y,-1)-W/2)*.78,y-2); ctx.fillText(n,W/2+(sx(y,1)-W/2)*.78,y-2); } }
  ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(sx(hor,-1),hor); ctx.lineTo(sx(H,-1),H); ctx.moveTo(sx(hor,1),hor); ctx.lineTo(sx(H,1),H); ctx.stroke();
  return hor; }
function fallingLeaves(t,front){ LEAVES.forEach((l,i)=>{ if((i%3===0)!==front) return; const y=((l.y+t*l.sp)%1.1)-.05, x=l.x*W+Math.sin(t*1.3+l.ph)*24;
  leaf(x,y*H,l.s*(front?1.3:1),t*1.6+l.ph,l.c); }); }
// turkey, side view facing right; p = stride phase
function turkeySide(x,y,s,p,dir){
  ctx.save(); ctx.translate(x,y); ctx.scale(s*dir,s);
  const bob=-Math.abs(Math.sin(p))*6;
  ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0,2,40,7,0,0,TAU); ctx.fill();
  // legs
  [[0,1],[Math.PI,.85]].forEach(([o,k])=>{ const a=Math.sin(p+o)*.75; ctx.save(); ctx.translate(-4+o*2,-28+bob); ctx.rotate(a);
    ctx.strokeStyle=k===1?'#E8A21A':'#C9861A'; ctx.lineWidth=5; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,26); ctx.stroke();
    ctx.lineWidth=3.5; ctx.beginPath(); ctx.moveTo(0,26); ctx.lineTo(9,30); ctx.moveTo(0,26); ctx.lineTo(4,32); ctx.moveTo(0,26); ctx.lineTo(-6,29); ctx.stroke(); ctx.restore(); });
  ctx.translate(0,bob);
  // tail fan
  const fc=['#8E2A12','#D9661F','#F2B33D','#C8471B','#7A3A14','#E8861A','#B5551A'];
  for(let i=0;i<9;i++){ const a=-Math.PI*.98+i*.16+Math.sin(p*2)*.02; ctx.save(); ctx.translate(-26,-58); ctx.rotate(a);
    const g=ctx.createLinearGradient(0,0,70,0); g.addColorStop(0,'#5A2A12'); g.addColorStop(.55,fc[i%7]); g.addColorStop(.9,'#F6E7C1'); g.addColorStop(1,'#3B1D0B');
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(36,0,40,10,0,0,TAU); ctx.fill(); ctx.restore(); }
  // body
  const bg=ctx.createRadialGradient(-6,-70,6,0,-58,44); bg.addColorStop(0,'#A0622E'); bg.addColorStop(1,'#5A3014');
  ctx.fillStyle=bg; ctx.beginPath(); ctx.ellipse(0,-58,36,32,0,0,TAU); ctx.fill();
  // neck + head
  ctx.fillStyle='#6B3A18'; ctx.beginPath(); ctx.moveTo(18,-78); ctx.quadraticCurveTo(30,-92,28,-104); ctx.lineTo(40,-104); ctx.quadraticCurveTo(42,-86,30,-66); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#C9D3E6'; ctx.beginPath(); ctx.arc(35,-110,13,0,TAU); ctx.fill();
  ctx.fillStyle='#F2B33D'; ctx.beginPath(); ctx.moveTo(46,-114); ctx.lineTo(58,-108); ctx.lineTo(46,-104); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#D62D20'; ctx.beginPath(); ctx.ellipse(46,-98,4,9,.3,0,TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(41,-122,3,5,-.4,0,TAU); ctx.fill();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(38,-114,4.5,0,TAU); ctx.fill(); ctx.fillStyle='#111'; ctx.beginPath(); ctx.arc(39.5,-114,2.3,0,TAU); ctx.fill();
  // headband in team orange
  ctx.strokeStyle='#FB6A2B'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(35,-110,13,Math.PI*1.08,Math.PI*1.75); ctx.stroke();
  // football tucked under the wing
  ball(20,-52,34,-.35,false);
  ctx.fillStyle='#4A2511'; ctx.beginPath(); ctx.ellipse(4,-56,24,15,-.25,0,TAU); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.15)'; ctx.lineWidth=2; for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(-4+i*7,-52,10,.3,1.6); ctx.stroke(); }
  ctx.restore(); }
// turkey facing the camera, holding the ball out in front
function turkeyFront(x,y,s,p,ballOut){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  const bob=-Math.abs(Math.sin(p))*5;
  [[-12,0],[12,Math.PI]].forEach(([lx,o])=>{ const k=Math.max(0,Math.sin(p+o)); ctx.strokeStyle='#E8A21A'; ctx.lineWidth=6; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(lx,-30+bob); ctx.lineTo(lx,-4-k*10); ctx.stroke(); ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(lx-7,-1-k*10); ctx.lineTo(lx,-4-k*10); ctx.lineTo(lx+7,-1-k*10); ctx.stroke(); });
  ctx.translate(0,bob);
  const fc=['#8E2A12','#D9661F','#F2B33D','#C8471B','#7A3A14','#E8861A','#B5551A'];
  for(let i=0;i<13;i++){ const a=-Math.PI+.12+i*(Math.PI-.24)/12; ctx.save(); ctx.translate(0,-62); ctx.rotate(a);
    const g=ctx.createLinearGradient(0,0,78,0); g.addColorStop(0,'#5A2A12'); g.addColorStop(.55,fc[i%7]); g.addColorStop(.9,'#F6E7C1'); g.addColorStop(1,'#3B1D0B');
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(42,0,44,12,0,0,TAU); ctx.fill(); ctx.restore(); }
  const bg=ctx.createRadialGradient(-8,-70,6,0,-56,46); bg.addColorStop(0,'#A0622E'); bg.addColorStop(1,'#5A3014');
  ctx.fillStyle=bg; ctx.beginPath(); ctx.ellipse(0,-56,34,34,0,0,TAU); ctx.fill();
  ctx.fillStyle='#6B3A18'; ctx.fillRect(-8,-98,16,22);
  ctx.fillStyle='#C9D3E6'; ctx.beginPath(); ctx.arc(0,-104,15,0,TAU); ctx.fill();
  ctx.strokeStyle='#FB6A2B'; ctx.lineWidth=4.5; ctx.beginPath(); ctx.arc(0,-104,15,Math.PI*1.15,Math.PI*1.85); ctx.stroke();
  [[-6],[6]].forEach(([ex])=>{ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(ex,-108,5,0,TAU); ctx.fill(); ctx.fillStyle='#111'; ctx.beginPath(); ctx.arc(ex,-107,2.6,0,TAU); ctx.fill(); });
  ctx.fillStyle='#F2B33D'; ctx.beginPath(); ctx.moveTo(-5,-101); ctx.lineTo(5,-101); ctx.lineTo(0,-92); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#D62D20'; ctx.beginPath(); ctx.ellipse(3,-88,3.5,8,.2,0,TAU); ctx.fill();
  if(!ballOut){ ball(0,-46,44,0,false);
    ctx.fillStyle='#4A2511'; [-1,1].forEach(k=>{ ctx.beginPath(); ctx.ellipse(k*26,-52,13,22,k*.5,0,TAU); ctx.fill(); }); }
  else { ctx.fillStyle='#4A2511'; [-1,1].forEach(k=>{ ctx.beginPath(); ctx.ellipse(k*36,-70,12,24,k*1.1,0,TAU); ctx.fill(); }); }
  ctx.restore(); }
function thanksgiving(t){
  const hor=fieldScene(t); fallingLeaves(t,false);
  { const g=ctx.createLinearGradient(0,H*.08,0,H*.2); g.addColorStop(0,'#FFE7A8'); g.addColorStop(1,'#F2A24A'); FONTS='"Lobster","Georgia",serif'; skyTitle('Happy Thanksgiving!','400',g,'rgba(255,170,60,.8)',t,H*.13); }
  if(t<LOOP){   // laps around the field
    const w=t*1.25, px=W/2+Math.cos(w)*W*.3, depth=(Math.sin(w)+1)/2, py=lerp(hor+(H-hor)*.38,hor+(H-hor)*.8,depth);
    const dir=-Math.sin(w)>=0?1:-1, s=lerp(.85,1.45,depth)*W/390;
    puff(t,px,py,s,dir); turkeySide(px,py,s,t*14,dir);
  } else if(t<LOOP+FIN){   // turns and charges the camera; the ball leaves his wings and fills the lens
    const u=(t-LOOP)/FIN, a=clamp(u/.62,0,1), s=lerp(.9,6.5,easeIn(a))*W/390, py=lerp(hor+(H-hor)*.4,H*1.25,easeIn(a));
    if(u<.62) turkeyFront(W/2,py,s,t*16,false);
    else { const v=(u-.62)/.38; ctx.globalAlpha=1-v; turkeyFront(W/2,H*1.25+v*H*.4,6.5*W/390,t*16,true); ctx.globalAlpha=1;
      ball(W/2,lerp(H*.62,H*.5,ease(v)),lerp(44*6.5*W/390*.55,W*.92,ease(v)),Math.sin(v*TAU*1.5)*(1-v)*.6,true); }
  } else logoEnd((t-LOOP-FIN)/HOLD);
  fallingLeaves(t,true); }
function puff(t,x,y,s,dir){ for(let i=0;i<5;i++){ const k=((t*3+i/5)%1); ctx.fillStyle=`rgba(230,200,150,${.35*(1-k)})`; ctx.beginPath(); ctx.arc(x-dir*(20+k*40)*s,y-4-k*10*s,(4+k*10)*s,0,TAU); ctx.fill(); } }

/* =================== CHRISTMAS =================== */
const R=rnd(11);
const STARS=[...Array(60)].map(()=>({x:R(),y:R()*.45,r:R()*1.3+.4,ph:R()*TAU}));
const SNOW=[...Array(110)].map(()=>({x:R(),y:R(),s:1+R()*2.6,sp:.04+R()*.08,ph:R()*TAU}));
const HOUSES=(()=>{ const r=rnd(19), out=[]; [[.70,1.0,5],[.885,1.5,3]].forEach(([yy,sc,n],row)=>{ for(let i=0;i<n;i++){
  out.push({x:(i+.5)/n+(r()-.5)*.06,y:yy,sc,w:.16*sc+r()*.03,h:.07*sc+r()*.015,c:['#7A2E2A','#2F4A6B','#6B5A3A','#3D5E4A','#8A4F2A','#5A3A5E'][r()*6|0],row}); } }); return out; })();
const PINES=(()=>{ const r=rnd(23); return [...Array(14)].map(()=>({x:r(),y:.72+r()*.16,h:.07+r()*.07})); })();
function village(t){
  const sky=ctx.createLinearGradient(0,0,0,H); sky.addColorStop(0,'#050E1E'); sky.addColorStop(.55,'#12304A'); sky.addColorStop(1,'#2C5366'); ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);
  STARS.forEach(s=>{ ctx.globalAlpha=.35+.35*Math.sin(t*2+s.ph); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(s.x*W,s.y*H,s.r,0,TAU); ctx.fill(); }); ctx.globalAlpha=1;
  const mx=W*.78, my=H*.13, mg=ctx.createRadialGradient(mx,my,0,mx,my,W*.35); mg.addColorStop(0,'rgba(255,250,225,.35)'); mg.addColorStop(1,'rgba(255,250,225,0)');
  ctx.fillStyle=mg; ctx.fillRect(0,0,W,H*.5); ctx.fillStyle='#FFFBEA'; ctx.beginPath(); ctx.arc(mx,my,W*.075,0,TAU); ctx.fill();
  hill(H*.6,'#C9D8E6',.03); hill(H*.7,'#DCE7F0',.05);
  HOUSES.filter(h=>h.row===0).forEach(h=>house(h,t)); PINES.filter(p=>p.y<.8).forEach(pine);
  hill(H*.8,'#EEF4F8',.04);
  HOUSES.filter(h=>h.row===1).forEach(h=>house(h,t)); PINES.filter(p=>p.y>=.8).forEach(pine);
  ctx.fillStyle='#F7FAFC'; ctx.fillRect(0,H*.95,W,H*.05); }
function hill(y,c,k){ ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(0,H); ctx.lineTo(0,y); for(let x=0;x<=W;x+=W/8) ctx.quadraticCurveTo(x+W/16,y-H*k*(x/W%.5<.25?1:.4),x+W/8,y); ctx.lineTo(W,H); ctx.fill(); }
function chimneyOf(h){ const w=h.w*W, hh=h.h*H, x=h.x*W, b=h.y*H; return {x:x+w*.22,y:b-hh-w*.42}; }
function house(h,t){
  const w=h.w*W, hh=h.h*H, x=h.x*W, b=h.y*H, L=x-w/2;
  const c=chimneyOf(h);
  for(let i=0;i<4;i++){ const k=(t*.35+i/4+h.x)%1; ctx.fillStyle=`rgba(220,228,240,${.35*(1-k)})`; ctx.beginPath(); ctx.arc(c.x+Math.sin(k*5+h.x*9)*6,c.y-10-k*50*h.sc,(4+k*10)*h.sc,0,TAU); ctx.fill(); }
  ctx.fillStyle='#4A3A36'; ctx.fillRect(c.x-7*h.sc,c.y-8*h.sc,14*h.sc,w*.3); ctx.fillStyle='#fff'; ctx.fillRect(c.x-8*h.sc,c.y-11*h.sc,16*h.sc,5*h.sc);
  ctx.fillStyle=h.c; ctx.fillRect(L,b-hh,w,hh);
  ctx.fillStyle='#2B1E1C'; ctx.beginPath(); ctx.moveTo(L-w*.08,b-hh); ctx.lineTo(x,b-hh-w*.48); ctx.lineTo(L+w*1.08,b-hh); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#F7FAFC'; ctx.beginPath(); ctx.moveTo(L-w*.1,b-hh+2); ctx.lineTo(x,b-hh-w*.5); ctx.lineTo(L+w*1.1,b-hh+2); ctx.lineTo(L+w*.95,b-hh-w*.04);
  for(let i=0;i<6;i++) ctx.lineTo(L+w*(.85-i*.15),b-hh-w*(.12-(i%2)*.06)*(1-Math.abs(i-2.5)/3)); ctx.lineTo(L+w*.05,b-hh-w*.04); ctx.closePath(); ctx.fill();
  const glow=.85+.15*Math.sin(t*3+h.x*20); ctx.fillStyle=`rgba(255,214,120,${glow})`;
  [[.18],[.62]].forEach(([k])=>{ ctx.fillRect(L+w*k,b-hh*.72,w*.2,hh*.32); }); ctx.fillStyle='#3A2A22'; ctx.fillRect(x-w*.07,b-hh*.42,w*.14,hh*.42);
  ctx.fillStyle='#F7FAFC'; ctx.fillRect(L-2,b-3,w+4,4);
  const C=['#FF4D4D','#FFD84D','#4DFF88','#4DB8FF']; for(let i=0;i<7;i++){ ctx.fillStyle=C[(i+Math.floor(t*2))%4]; ctx.beginPath(); ctx.arc(L+w*(i+.5)/7,b-hh+3,2*h.sc+.5,0,TAU); ctx.fill(); } }
function pine(p){ const x=p.x*W, b=p.y*H, h=p.h*H; ctx.fillStyle='#163A30';
  for(let i=0;i<3;i++){ const y=b-h*(i*.3), w=h*(.42-i*.1); ctx.beginPath(); ctx.moveTo(x-w,y); ctx.lineTo(x,y-h*.5); ctx.lineTo(x+w,y); ctx.fill();
    ctx.fillStyle='#F7FAFC'; ctx.beginPath(); ctx.moveTo(x-w*.5,y-h*.25); ctx.lineTo(x,y-h*.5); ctx.lineTo(x+w*.5,y-h*.25); ctx.lineTo(x,y-h*.36); ctx.fill(); ctx.fillStyle='#163A30'; } }
function snow(t,front){ ctx.fillStyle='#fff'; SNOW.forEach((s,i)=>{ if((i%4===0)!==front) return; const y=((s.y+t*s.sp*(front?1.8:1))%1.05), x=s.x*W+Math.sin(t+s.ph)*14;
  ctx.globalAlpha=front?.95:.7; ctx.beginPath(); ctx.arc(x,y*H,s.s*(front?1.8:1),0,TAU); ctx.fill(); }); ctx.globalAlpha=1; }
function sleigh(x,y,w,dir,rot){ if(!SL.complete||!SL.naturalWidth) return; const h=w*SL.naturalHeight/SL.naturalWidth;
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot||0); ctx.scale(dir,1); ctx.drawImage(SL,-w*.18,-h/2,w,h); ctx.restore(); }   // the sleigh sits at the left of the picture
function sparkle(x,y,t0,t){ const k=t-t0; if(k<0||k>.8) return; for(let i=0;i<8;i++){ const a=i/8*TAU; ctx.fillStyle=`rgba(255,240,170,${1-k/.8})`;
  ctx.beginPath(); ctx.arc(x+Math.cos(a)*k*40,y+Math.sin(a)*k*40,2.2,0,TAU); ctx.fill(); } }
function christmas(t){
  village(t); snow(t,false);
  { FONTS='"Mountains of Christmas","Georgia",serif'; const g=ctx.createLinearGradient(0,H*.12,0,H*.26); g.addColorStop(0,'#FFFFFF'); g.addColorStop(1,'#FFD7D2'); skyTitle('Merry Christmas!','700',g,'rgba(255,80,80,.7)',t,H*.2); }
  const sw=W*.66;
  if(t<LOOP){
    // one pass left to right over the rooftops every PASS seconds, gently bobbing
    const PASS=LOOP/1.5, u=(t%PASS)/PASS, x=lerp(-sw*.9,W+sw*.3,u), y=H*.42+Math.sin(u*TAU*1.5)*H*.02, dir=1;
    // presents: each chimney gets one as the sleigh passes over it
    HOUSES.forEach(h=>{ const c=chimneyOf(h), ux=(c.x+sw*.9)/(W+sw*1.2), dt=(u-ux)*PASS;
      if(dt>0&&dt<1.1){ const k=dt/1.1, py=lerp(y+10,c.y-2,k*k), sc=h.sc>.8?1.2:.9; if(k<.98){ ctx.save(); ctx.translate(c.x,py); ctx.rotate(Math.sin(dt*9)*.3);
          ctx.fillStyle=['#D62D20','#2F8F4E','#2F6FD6','#F2B33D'][HOUSES.indexOf(h)%4]; ctx.fillRect(-6*sc,-6*sc,12*sc,12*sc); ctx.fillStyle='#fff'; ctx.fillRect(-1.5*sc,-6*sc,3*sc,12*sc); ctx.fillRect(-6*sc,-1.5*sc,12*sc,3*sc); ctx.restore(); }
        else sparkle(c.x,c.y-6,0,(dt-1.05)); } });
    for(let k=1;k<12;k++){ ctx.fillStyle=`rgba(255,236,160,${.55*(1-k/12)})`; ctx.beginPath(); ctx.arc(x-dir*(sw*.05+k*10),y+8+Math.sin(t*8+k)*3,2.6-k*.18,0,TAU); ctx.fill(); }
    sleigh(x,y,sw,dir,Math.sin(u*TAU*1.5)*-.05);
  } else if(t<LOOP+FIN){
    const u=(t-LOOP)/FIN, a=clamp(u/.7,0,1), e=easeIn(a);
    const x=lerp(W*.25,W*.5,ease(a)), y=lerp(H*.42,-H*.3,e), w=lerp(sw,W*3.4,e);
    if(u<.7){ for(let k=1;k<14;k++){ ctx.fillStyle=`rgba(255,236,160,${.6*(1-k/14)})`; ctx.beginPath(); ctx.arc(x-w*.22-k*6*(1+e*4),y+k*2,(3-k*.15)*(1+e*3),0,TAU); ctx.fill(); }
      sleigh(x,y,w,1,-.1-e*.25); }
    // the toss: ball leaves the sleigh at u=.35 and spins at the lens
    if(u>.35){ const v=(u-.35)/.65, ev=ease(v); ball(lerp(W*.4,W/2,ev),lerp(H*.3,H*.5,ev),lerp(16,W*.92,easeIn(v)*.7+ev*.3),(1-v)*TAU*1.25,v>.35); }
  } else logoEnd((t-LOOP-FIN)/HOLD);
  snow(t,true); }

/* ---------- player: loop until ready, then the finale, the logo, and the reveal ---------- */
const draw=KIND==='xmas'?christmas:thanksgiving;
let ready=false, phase='loop', T0=performance.now(), finAt=0, cutFlash=0;
window.addEventListener('message',e=>{ if(e.data&&e.data.pickemReady) ready=true; });
setTimeout(()=>{ ready=true; },25000);                              // never hold the app hostage
function wipe(){ if(phase==='wipe'||phase==='done') return; phase='wipe'; if(skipBtn) skipBtn.style.display='none';
  const S=performance.now(), R=Math.hypot(innerWidth,innerHeight)*1.05;
  (function step(now){ const u=Math.min(1,(now-S)/600), e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2, r=Math.max(1,R*e);
    const m=`radial-gradient(ellipse ${r}px ${r*.62}px at 50% 50%, transparent 97%, #000 100%)`;
    cv.style.webkitMaskImage=m; cv.style.maskImage=m;
    if(u<1) requestAnimationFrame(step); else { phase='done'; cv.remove(); if(skipBtn) skipBtn.remove(); } })(S); }
function skip(){ if(phase==='logo') wipe(); else if(phase==='fin'&&ready){ finAt-=FIN*1000; } }
cv.addEventListener('click',skip); if(skipBtn) skipBtn.addEventListener('click',skip);
function frame(now){
  if(phase==='done'||phase==='wipe'&&!cv.isConnected) return;
  ctx.setTransform(DPR,0,0,DPR,0,0); ctx.clearRect(0,0,W,H);
  const el=Math.max(0,(now-T0)/1000);
  if(phase==='loop'){ draw(el%LOOP); if(ready&&el>2.5){ phase='fin'; finAt=now; cutFlash=1; if(skipBtn) skipBtn.style.display='block'; } }
  else if(phase==='fin'||phase==='logo'||phase==='wipe'){ const ft=Math.max(0,(now-finAt)/1000);
    if(ft<FIN) draw(LOOP+ft); else { if(phase==='fin') phase='logo'; draw(LOOP+FIN+Math.min(ft-FIN,HOLD*.99)); if(ft>=FIN+HOLD) wipe(); } }
  if(cutFlash>0){ ctx.fillStyle=`rgba(255,255,255,${cutFlash*.8})`; ctx.fillRect(0,0,W,H); cutFlash=Math.max(0,cutFlash-.08); }
  requestAnimationFrame(frame); }
cv.style.display='block'; requestAnimationFrame(frame);
})();
