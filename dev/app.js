if(window.GMP_DEV) document.documentElement.classList.add('gmpdev');   // dev build: shows the DEV badge
/* Go My Picks! app code — served from GitHub Pages so Google never rewrites it. */
window.__gmpStarted=true;

if(window.top!==window) document.documentElement.classList.add('emb');
// Remember the sign-in at the home-screen page too: iPhones often wipe what this inner page saves, the front door keeps it.
function syncLogin(){ try{ if(window.top!==window) window.top.postMessage({pickemLogin:ME?{me:ME,pin:MYPIN||''}:null},'*'); }catch(e){} }
window.addEventListener('message',function(e){
  if(e.data&&e.data.pickemSavedLogin&&e.source===window.top&&!ME){ const s=e.data.pickemSavedLogin;
    if(s.me){ ME=String(s.me); MYPIN=String(s.pin||''); try{ localStorage.setItem('pickemMe',ME); localStorage.setItem('pickemPin',MYPIN); }catch(x){}
      try{ updateSignBtn(); }catch(x){} if(typeof D!=='undefined'&&D){ SELWK=null; try{ render(); }catch(x){} } } }
});
window.addEventListener('message',function(e){ if(e.data&&e.data.pickemVH){ const r=document.documentElement;
  if(e.data.pickemBottom!=null) r.style.setProperty('--bpad',(Number(e.data.pickemBottom)+8)+'px');
  r.style.setProperty('--vh',e.data.pickemVH+'px'); r.classList.add('shell'); if(typeof layout==='function'&&D) layout(); }});
const SEASON_YEAR=(d=>d.getMonth()<2?d.getFullYear()-1:d.getFullYear())(new Date()); // Jan–Feb still count as last season
(document.getElementById('yr')||{}).textContent=SEASON_YEAR; document.title='Go My Picks! '+SEASON_YEAR;
let SPN=0;
const throwSVG=()=>{ const id='t'+(++SPN); return `<svg class="throw" viewBox="0 0 260 110" aria-hidden="true"><defs><path id="arc${id}" d="M 30 92 Q 130 -6 230 92"/><clipPath id="rv${id}"><rect x="0" y="0" height="110" width="0"><animate attributeName="width" from="0" to="260" dur="1.6s" repeatCount="indefinite"/></rect></clipPath></defs><use href="#arc${id}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 6" stroke-linecap="round" clip-path="url(#rv${id})" opacity=".55"><animate attributeName="opacity" values="0;.55;.55;0" keyTimes="0;0.1;0.85;1" dur="1.6s" repeatCount="indefinite"/></use><g><animateMotion dur="1.6s" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.35 0 0.65 1"><mpath href="#arc${id}"/></animateMotion><g transform="translate(-21,-14) scale(0.35)"><path d="M4 40 C 20 3, 100 3, 116 40 C 100 77, 20 77, 4 40 Z" fill="#8B4A1C" stroke="#fff" stroke-width="3"/><path d="M27 15 C 21 30, 21 50, 27 65 M93 15 C 99 30, 99 50, 93 65" fill="none" stroke="#fff" stroke-width="3"/><path d="M46 17 H74 M50 13 V21 M56 13 V21 M62 13 V21 M68 13 V21" stroke="#fff" stroke-width="2" stroke-linecap="round"/><text x="60" y="44" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="15" fill="#fff">GO MY</text><text x="60" y="61" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="15" fill="#fff">PICKS!</text></g></g></svg>`; };
const spinner=(msg,sm)=>`<div class="spin${sm?' sm':''}">${throwSVG()}${msg||'Loading…'}</div>`;
/* Game order: "sheet" = the order on the league's pick sheets (the Games tab order, set when the season's sheets
   went out — the order we read picks off in); "live" = by current NFL kickoff time (follows schedule changes/flexes). */
let GORDER='sheet'; try{ GORDER=localStorage.getItem('gmpOrder')||'sheet'; }catch(e){}
function setOrder(o){ GORDER=o; try{ localStorage.setItem('gmpOrder',o); }catch(e){} render(); }
function orderChip(){ return `<label class="grpsel"><select aria-label="Game order" onchange="setOrder(this.value)"><option value="sheet"${GORDER==='sheet'?' selected':''}>Order: Sheet</option><option value="live"${GORDER==='live'?' selected':''}>Order: Live</option></select></label>`; }
// position on the printed league sheet (Games tab column U "Sheet #"); falls back to the Games tab row order
function sheetIdx(g){ return g.sheetNo!=null&&!isNaN(g.sheetNo)?g.sheetNo:1000+D.games.indexOf(g); }
function kickOf(g){ const ev=(Array.isArray(HS[g.week])?HS[g.week]:[]).find(e=>e.espnHome===g.espnHome); return ev&&ev.date?new Date(ev.date).getTime():null; }
function orderGames(gs){
  if(GORDER!=='live'||(D&&D.archived)) return gs.slice().sort((a,b)=>sheetIdx(a)-sheetIdx(b));
  const w=gs.length?gs[0].week:null; if(w!=null&&!HS[w]) loadSchedule(w);
  const row=g=>D.games.indexOf(g);   // Games tab rows are in NFL schedule order — used until ESPN kickoff times arrive
  return gs.slice().sort((a,b)=>{ const ka=kickOf(a), kb=kickOf(b); return (ka==null||kb==null)?row(a)-row(b):(ka-kb)||(row(a)-row(b)); });
}
var D=null; let WEEKAUTO=true; let WEEK=null, VIEW='games', TAB='home', HS={}, CDT=null;
try{VIEW=localStorage.getItem('pickemView')||'games';}catch(e){}
let THEME='auto'; try{THEME=localStorage.getItem('pickemTheme')||'auto';}catch(e){}
function applyTheme(){const r=document.documentElement; if(THEME==='auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme',THEME);
  [['thAuto','auto'],['thLight','light'],['thDark','dark']].forEach(([id,k])=>{const b=document.getElementById(id); if(b) b.className=THEME===k?'on':'';});
  try{ const head=getComputedStyle(r).getPropertyValue('--head').trim(); if(window.top!==window){ const cs=getComputedStyle(r); window.top.postMessage({pickemHead:head,turfA:cs.getPropertyValue('--turfA').trim(),turfB:cs.getPropertyValue('--turfB').trim()},'*'); } }catch(e){} }
try{ matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme); }catch(e){}
function setTheme(t){THEME=t; try{localStorage.setItem('pickemTheme',THEME);}catch(e){} applyTheme();}
function toggleMenu(force){ const m=document.getElementById('menu'), b=document.getElementById('menuBtn'); const open=force!=null?force:m.hidden;
  m.hidden=!open; b.setAttribute('aria-expanded',open); b.classList.toggle('open',open); }
document.addEventListener('click',e=>{ const m=document.getElementById('menu'); if(m&&!m.hidden&&!e.target.closest('#menu')&&!e.target.closest('#menuBtn')) toggleMenu(false); });
function cycleTheme(){THEME=THEME==='auto'?'light':THEME==='light'?'dark':'auto'; try{localStorage.setItem('pickemTheme',THEME);}catch(e){} applyTheme();}
applyTheme();
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=v=>v==null?'':(v<0?'<span class="neg">−$'+Math.abs(v)+'</span>':'$'+v);
const logo=t=>D&&D.logos&&D.logos[t]?`<img class="logo" src="${esc(D.logos[t])}" alt="">`:'';
const isLive=s=>s&&s!=='Final'&&s!=='Not started'&&s!=='Not found';
function load(json){ try{ load_(json); }catch(e){ D=null; (window.__gmpShow||alert)('Loading failed: '+e.message); console.error(e); } }
function load_(json){
  D=JSON.parse(json);
  D.pickMap={}; D.wkPts={}; D.yrPts={};
  D.picks.forEach(([w,n,g,p,pts])=>{
    (D.pickMap[w+'|'+g]=D.pickMap[w+'|'+g]||{})[n]=p;
    if(pts!=null){D.wkPts[w+'|'+n]=(D.wkPts[w+'|'+n]||0)+pts; D.yrPts[n]=(D.yrPts[n]||0)+pts;}
  });
  D.weeks=[...new Set(D.games.map(g=>g.week))].sort((a,b)=>a-b);
  setTimeout(updateBoardDot,0); setTimeout(updateSignBtn,0);
  if(D.archived){ WEEK=D.weeks[D.weeks.length-1]||1; WEEKAUTO=false; }   // a past season opens on its last week
  else if(WEEK==null||WEEKAUTO) WEEK=autoHomeWeek();     // same timing as Home: a finished week stays up until Wednesday
  render();
  addGuestMenu(); addSideBetMenu(); addCompareMenu(); addSeasonMenu();
  if(!window.__gmpReady){ window.__gmpReady=true;     // first load: tell the front door (ends the opening animation), then warm up the other screens
    try{ if(window.top!==window) window.top.postMessage({pickemReady:1},'*'); }catch(e){}
    setTimeout(prefetch,800); }
}
/* Fetch what the other screens need in the background right after the app opens, so switching to them is instant:
   ESPN schedules for this week and the weeks on either side, your picks for the pick week, and the message board. */
function prefetch(){
  if(!D) return;
  const ws=[...new Set([WEEK,WEEK-1,WEEK+1,pickWeek()])].filter(w=>D.weeks.indexOf(w)>=0&&!HS[w]);
  ws.forEach((w,i)=>setTimeout(()=>{ if(!HS[w]) loadSchedule(w); },i*250));
  setTimeout(()=>{ if(ME&&MYPIN) loadMine(pickWeek()); },300);
  setTimeout(()=>{ if(!BD) google.script.run.withSuccessHandler(j=>{ if(!BD){ BD=JSON.parse(j); const b=document.getElementById('board'); if(b&&!b.classList.contains('hidden')) drawBoard(); } })
    .withFailureHandler(()=>{}).getBoard(ME||'',MYPIN||''); },1200);
}
function weekMoney(name,uptoWeek){ // running total through uptoWeek (inclusive)
  if(isGuest(name)){ let t=0; D.weeks.forEach(w=>{ if(w<=uptoWeek) t+=guestMoney(name,w)||0; }); return t; }
  const m=(D.money||{})[name]||[]; let t=0; for(let i=0;i<uptoWeek&&i<m.length;i++) if(m[i]!=null) t+=m[i]; return t; }
// Push / HTC money for one person in one week: correct push +$85, missed push −$5 (shot), Hind Tit Club −$5.
// The sheet's weekly amount already includes these, so "week money" below is the sheet amount minus this.
function pushHtcMoney(name,wk){
  let t=0;
  D.games.filter(g=>g.week===wk&&g.status==='Final').forEach(g=>{ if(((D.pickMap[wk+'|'+g.game]||{})[name])==='Push') t+=g.winner==='Push'?85:-5; });
  if(weekFinal(wk)&&D.picks.some(p=>p[0]===wk&&p[1]===name)&&(D.wkPts[wk+'|'+name]||0)<=3) t-=5;
  return t;
}
/* ---------- Friends & Family guests ----------
   Guests play with the league's games and spreads but are kept apart from it. Their weekly winner, money, pushes,
   HTC and toilet shots follow the league's rules exactly (simulated $), worked out here from their picks:
   week winner +$85, everyone else who played −$5; correct push +$85, missed push −$5 (and a 🥃); 3 points or fewer
   = HTC (−$5 and a shot); a missed pick in a week they played = a toilet shot 🚽. A week they sat out costs nothing. */
let GRP=null;                                            // which people the views show: 'league' | 'guests' | 'all'
function gNames(){ return ((D&&D.guests)||[]).map(g=>g.name); }
function isGuest(n){ return !!n&&gNames().indexOf(n)>=0; }
function hasGuests(){ return gNames().length>0; }
function grp(){ if(!hasGuests()) return 'league'; return GRP||'league'; }      // every app open starts on League
function setGroup(g){ GRP=g; GSEL=new Set(); render(); }
function people(){ const g=grp(); return g==='guests'?gNames():g==='all'?D.players.concat(gNames()):D.players; }
function grpChip(){ if(!hasGuests()) return ''; const g=grp();
  return `<label class="grpsel${g!=='league'?' on':''}"><span class="sr">Show</span><select aria-label="Show" onchange="setGroup(this.value)">${[['league','League'],['guests','Friends & Family'],['all','Everyone']].map(([k,l])=>`<option value="${k}"${g===k?' selected':''}>${l}</option>`).join('')}</select></label>`; }
function grpBar(){ const c=grpChip(), y=seasonChip(); return c||y?`<div class="grpbar">${y}${c}</div>`:''; }    // own row (Standings, Pushes, HTC)
function gtag(n){ return isGuest(n)?' <span class="gtag" title="Friends & Family guest">F&amp;F</span>':''; }
function played(n,w){ return D.picks.some(p=>p[0]===w&&p[1]===n); }
const GWK={};                                            // per-render cache of guest week results
function guestWeek(w){
  const key=w+'|'+D.picks.length; if(GWK[w]&&GWK[w].key===key) return GWK[w];
  const ppl=gNames().filter(n=>played(n,w)), fin=weekFinal(w);
  const tg=D.games.find(g=>g.week===w&&g.tb), tot=(tg&&tg.status==='Final'&&tg.as!==''&&tg.hs!=='')?Number(tg.as)+Number(tg.hs):null;
  let best=null,bs=-1e9;
  ppl.forEach(n=>{ const pts=D.wkPts[w+'|'+n]||0, tb=(D.tiebreak[n]||[])[w-1];
    const sc=pts*1000-(tot==null?0:(tb==null?999:Math.abs(Number(tb)-tot))); if(sc>bs){bs=sc;best=n;} });
  return GWK[w]={key,players:ppl,final:fin,winner:fin?best:null,leader:best};
}
function guestMoney(n,w){                                // like one cell of the league's "Amount Won/Lost" row
  if(!played(n,w)) return null;
  let push=0,settled=0;
  D.games.filter(g=>g.week===w&&g.status==='Final').forEach(g=>{ if(((D.pickMap[w+'|'+g.game]||{})[n])==='Push'){ settled++; push+=g.winner==='Push'?85:-5; } });
  const gw=guestWeek(w);
  if(!gw.final) return settled?push:null;
  return (gw.winner===n?85:-5)+((D.wkPts[w+'|'+n]||0)<=3?-5:0)+push;
}
function guestWeeksWon(n){ return D.weeks.filter(w=>guestWeek(w).winner===n).length; }
function sheetMoney(name,wk){ if(isGuest(name)) return guestMoney(name,wk); const v=((D.money||{})[name]||[])[wk-1]; return v==null?null:v; }
function winLoseMoney(name,wk){ const v=sheetMoney(name,wk); return v==null?null:v-pushHtcMoney(name,wk); }
function sumWeeks(f,name,upto){ let t=0; for(let w=1;w<=upto;w++){ if(sheetMoney(name,w)!=null) t+=f(name,w)||0; } return t; }
function thisWeekMoney(name,wk){ if(isGuest(name)) return guestMoney(name,wk); const m=(D.money||{})[name]||[]; const v=m[wk-1]; return v==null?null:v; }
function tab(t){TAB=t;document.getElementById('scroller').scrollTop=0;try{window.scrollTo(0,0);}catch(e){}[['tHome','home'],['tPick','pick'],['tWeek','week'],['tStand','stand'],['tPush','push'],['tHtc','htc']].forEach(([id,k])=>document.getElementById(id).className=t===k?'on':'');render();}
function setWeek(d){const i=D.weeks.indexOf(WEEK)+d; if(i>=0&&i<D.weeks.length){WEEK=D.weeks[i]; WEEKAUTO=(WEEK===autoHomeWeek()); render();}}
function setView(v){VIEW=v;try{localStorage.setItem('pickemView',v);}catch(e){}render();}
let SWIPING=false, RENDER_PENDING=false;   // never redraw the page under a finger mid-swipe (it would drop the gesture)
function render(){
  if(SWIPING){ RENDER_PENDING=true; return; }
  setTimeout(()=>{ if(TAB==='week'&&VIEW==='grid') fitTeamRecs(); },0);
  if(GFULL&&!(TAB==='week'&&VIEW==='grid')){ GFULL=false; document.documentElement.classList.remove('gfull'); }
  const app=document.getElementById('app'); if(!D) return;
  document.getElementById('scroller').classList.toggle('fill',TAB==='stand'||(TAB==='week'&&(VIEW==='grid'||VIEW==='board')));
  app.innerHTML = seasonBanner()+(TAB==='home'?(D.archived?renderPastHome():renderHome()):TAB==='pick'?(D.archived?renderPastPick():renderPick()):TAB==='week'?renderWeek():TAB==='stand'?renderStand():TAB==='push'?renderPush():renderHtc());
  layout();
}
function renderWeek(){
  if(WEEKAUTO) WEEK=autoHomeWeek();                // follows Home's week until you pick a different week here
  const gs=orderGames(D.games.filter(g=>g.week===WEEK));
  const fin=gs.filter(g=>g.status==='Final').length;
  const wn=D.winners[WEEK-1]||'';
  let h=`<div class="wkhead"><div class="weeknav"><button onclick="setWeek(-1)">‹</button><div class="t"><b>Week ${WEEK}</b>
        <div>${bookieName(WEEK)?'★ Bookie: '+esc(bookieName(WEEK))+' · ':''}${fin} of ${gs.length} final${wn?' · '+esc(String(wn).indexOf('Leader:')===0?wn:'Winner: '+wn):''}</div></div>
        <button onclick="setWeek(1)">›</button></div>
        <div class="ordrow">${orderChip()}${grpChip()}<button class="cmpbtn" onclick="openCompare()">⚖️ Compare</button></div>
        <div class="seg"><button class="${VIEW==='games'?'on':''}" onclick="setView('games')">List</button>
        <button class="${VIEW==='cards'?'on':''}" onclick="setView('cards')">Cards</button>
        <button class="${VIEW==='grid'?'on':''}" onclick="setView('grid')">Sheet</button>
        <button class="${VIEW==='board'?'on':''}" onclick="setView('board')">Scores</button></div></div>`;
  if(VIEW==='games'||VIEW==='cards') h+=byeLine(WEEK);
  if(VIEW==='games') h+=gs.map(gameCard).join('');
  if(VIEW==='cards') h+='<div class="cards">'+gs.map(miniCard).join('')+'</div>';
  if(VIEW==='grid') h+=gridView(gs);
  if(VIEW==='board') h+=boardView();
  h+=`<div class="foot">Scores refreshed ${esc(D.refreshed)}</div>`;
  return h;
}
const DK_IMG='<img class="dkmini" src="https://www.google.com/s2/favicons?domain=draftkings.com&sz=64" alt="DK">';
const LOCK_IMG='<svg class="lockmini" viewBox="0 0 11 12" aria-hidden="true"><rect x="1" y="5" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M3 5V3.5a2.5 2.5 0 0 1 5 0V5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
const DKLOCK='<span class="dklock">'+DK_IMG+LOCK_IMG+'</span>';
// Adjusted score shown in the app: the favorite's score minus the spread; the underdog's score as-is
// (same result for who covered as adding the points to the underdog).
function adjOf(g,t){ const sc=t===g.away?g.as:g.hs; if(sc===''||sc==null) return '';
  if(g.spread===''||g.spread==null||t===g.dog) return Number(sc);
  return Math.round((Number(sc)-Number(g.spread))*10)/10; }
// During a game: the team currently ahead against the spread (higher adjusted score); none if tied or not live
function liveCov(g,t){ if(!isLive(g.status)) return false; const o=t===g.away?g.home:g.away, a=adjOf(g,t), b=adjOf(g,o);
  return a!==''&&b!==''&&a>b; }
// live game's result if the score held: the team ahead against the spread, 'Push' if the adjusted scores are tied
function liveRes(g){ if(!isLive(g.status)) return null; const a=adjOf(g,g.away), b=adjOf(g,g.home); if(a===''||b==='') return null;
  return a>b?g.away:b>a?g.home:'Push'; }
// wins this week so far plus what live games would add if every score stayed the same (1 a correct pick, 2 a correct push)
function projPts(n,w){ let v=D.wkPts[w+'|'+n]||0;
  D.games.forEach(g=>{ if(g.week!==w) return; const r=liveRes(g), p=(D.pickMap[w+'|'+g.game]||{})[n]; if(r&&p===r) v+=r==='Push'?2:1; });
  return v; }
function teamRow(g,side){
  const t=side==='a'?g.away:g.home, sc=side==='a'?g.as:g.hs, adj=adjOf(g,t);
  const fav=t!==g.dog?'−'+g.spread:'+'+g.spread;
  const cov=g.status==='Final'&&g.winner===t, psh=g.status==='Final'&&g.winner==='Push';
  return `<div class="team${cov?' cover':psh?' pushd':liveCov(g,t)?' livecov':''}"><span>${logo(t)}</span><span class="n">${esc(t)}<span class="rec">(${esc((D.records||{})[t]||'')})</span></span><span class="sp">${g.spread!==''?DKLOCK+fav:''}</span>
          <span class="sc">${sc===''?'':sc}</span><span class="adj">${adj===''?'':'adj '+adj}</span></div>`;
}
function picksVisible(g){ return isStarted(g)||((D&&D.revealed)||[]).indexOf(g.week)>=0; }   // kicked off, or the full league sheet was imported
function isStarted(g){return !!g.status&&g.status!=='Not started'&&g.status!=='Not found';}
function pickGroups(g){
  const pm=D.pickMap[g.week+'|'+g.game]||{}; const grp={a:[],h:[],p:[],n:[]};
  people().forEach(n=>{const p=pm[n]; if(p===g.away)grp.a.push(n); else if(p===g.home)grp.h.push(n); else if(p==='Push')grp.p.push(n); else if(p)grp.n.push(n);});
  return grp;
}
/* League pick split under each game in List and Cards: % per team as a bar; tap to drop down who picked what */
let SPLIT=new Set();
function togSplit(k){ SPLIT.has(k)?SPLIT.delete(k):SPLIT.add(k); render(); }
function pickSplit(g,mini){
  if(!picksVisible(g)) return '';
  const grp=pickGroups(g), tot=grp.a.length+grp.h.length+grp.p.length; if(!tot) return '';
  const k=g.week+'|'+g.game, open=SPLIT.has(k), fin=g.status==='Final', ab=t=>logo(t)||esc((D.abbrs||{})[t]||t);   // team logo (abbreviation only if there's no logo)
  const pc=n=>Math.round(n*100/tot), pa=pc(grp.a.length), pp=pc(grp.p.length), ph=100-pa-pp;
  const ca=teamColor(g.away), chc=teamColor(g.home);
  const seg=(w,bg,cls)=>w>0?`<i class="${cls||''}" style="width:${w}%;background:${bg}"></i>`:'';
  let h=`<div class="pks${mini?' mini2':''}${open?' open':''}" onclick="event.stopPropagation();togSplit('${k}')" role="button" aria-expanded="${open}">
    <div class="pkbar">${seg(pa,ca)}${seg(pp,'var(--purple)','pkp')}${seg(ph,chc)}</div>
    <div class="pklab"><span>${ab(g.away)} <b>${pa}%</b></span>${grp.p.length?`<span class="pkpush">${mini?'🤝':'Push '}${pp}%</span>`:''}<span><b>${ph}%</b> ${ab(g.home)}<span class="pkchev">▾</span></span></div>`;
  if(open){
    const col=(t,list,win)=>`<div class="pkcol${win?' win':''}"><div class="pkhd">${ab(t)} <span class="muted">(${list.length})</span></div>${list.length?list.map(n=>`<span class="pkn${n===ME?' me':''}">${esc(n)}${gtag(n)}</span>`).join(''):'<span class="muted">—</span>'}</div>`;
    h+=`<div class="pkwho">${col(g.away,grp.a,fin&&g.winner===g.away)}${col(g.home,grp.h,fin&&g.winner===g.home)}</div>`;
    if(grp.p.length) h+=`<div class="pkwho one"><div class="pkcol${fin&&g.winner==='Push'?' win':''}"><div class="pkhd">🤝 Push <span class="muted">(${grp.p.length})</span></div>${grp.p.map(n=>`<span class="pkn${n===ME?' me':''}">${esc(n)}${gtag(n)}</span>`).join('')}</div></div>`;
  }
  return h+'</div>';
}
function dkText(g){
  if(g.line==null) return '';
  const fav=g.line<0?g.home:g.line>0?g.away:null; const now=fav?fav+' −'+Math.abs(g.line):'PK';
  const lockedFav=g.spread!==''?(g.dog===g.home?g.away:g.home):null; const moved=lockedFav&&(fav!==lockedFav||Math.abs(g.line)!==Number(g.spread));
  const shown=fav?`<span class="dkfav">${logo(fav)}${esc((D.abbrs||{})[fav]||fav)} −${Math.abs(g.line)}</span>`:'PK';   // small logo + abbreviation instead of the full team name
  return `<span class="dknow">${DK_IMG}${isStarted(g)?'close':'now'}:</span> <span class="${moved?'moved':''}">${shown}</span>`;
}
function pillFor(g){const fin=g.status==='Final';
  return fin?'<span class="pill final">Final</span>':isLive(g.status)?`<span class="pill live">${esc(g.status)}</span>`:`<span class="pill">${esc(g.status)}</span>`;}
function gameCard(g){
  const grp=pickGroups(g), dk=dkText(g), gi=D.games.indexOf(g);
  return `<div class="card tap" onclick="openGame(${gi})">${teamRow(g,'a')}${teamRow(g,'h')}
    ${pickSplit(g)}<div class="meta">${pillFor(g)}<span>${picksVisible(g)?`${grp.a.length} – ${grp.h.length}${grp.p.length?' · '+grp.p.length+' push':''}`:'<svg class="lockic" viewBox="0 0 11 12" aria-hidden="true"><rect x="1" y="5" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M3 5V3.5a2.5 2.5 0 0 1 5 0V5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>picks hidden'}${g.tb?' · tiebreak':''}${dk?' · '+dk:''} ›</span></div></div>`;
}
function miniCard(g){
  const fin=g.status==='Final', gi=D.games.indexOf(g);
  const row=(t,sc)=>{ const adj=adjOf(g,t); return `<div class="r${fin&&g.winner===t?' cover':fin&&g.winner==='Push'?' pushd':liveCov(g,t)?' livecov':''}">${logo(t)}<span class="nm" title="${esc(t)}">${esc((D.abbrs||{})[t]||t)}</span>${g.spread!==''&&t!==g.dog?`<span class="ml">−${g.spread}</span>`:''}<span class="s">${sc===''?'':sc}</span>${adj===''?'':`<span class="ma">adj ${adj}</span>`}</div>`; };
  const st=fin?esc('Final'):isLive(g.status)?esc(g.status):'';
  return `<div class="mini" onclick="openGame(${gi})">${row(g.away,g.as)}${row(g.home,g.hs)}${pickSplit(g,1)}
    <div class="ft"><span class="${isLive(g.status)?'moved':''}">${st}</span><span>›</span></div></div>`;
}
let GSEL=new Set(), GSELOPEN=false;
/* Full-screen Sheet: hides the app header, week header and view tabs so the table gets the whole screen */
let GFULL=false;
const ICON_EXPAND='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_SHRINK='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function setFull(on){ GFULL=!!on; document.documentElement.classList.toggle('gfull',GFULL); GSELOPEN=false; GFOPEN=false; render(); if(typeof layout==='function') layout(); const sc=document.getElementById('scroller'); if(sc) sc.scrollTop=0; }
/* Sheet view: game filter + zoom */
let GFSETS=[], GFGAMES=[];
let GF='all', GFSEL=new Set(), GFOPEN=false;
let GZOOM=1; try{ GZOOM=Number(localStorage.getItem('gmpGridZoom'))||1; }catch(e){}
function setGF(m){ GF=m; if(m!=='pick') GFSEL.clear(); render(); }
function toggleGFgame(g){ if(GFSEL.has(g)) GFSEL.delete(g); else GFSEL.add(g); GF=GFSEL.size?'pick':'all'; render(); }
document.addEventListener('click',e=>{
  if(!(GSELOPEN||GFOPEN)) return;
  const t=e.target; if(!t.closest) return;
  if(t.closest('.gselpanel')||t.closest('.gselbtn')) return;          // taps inside a panel or on its button are handled there
  GSELOPEN=false; GFOPEN=false; render();
});
function toggleGFPanel(){ GFOPEN=!GFOPEN; if(GFOPEN) GSELOPEN=false; render(); }
function gameSetOf(g){ const ev=(Array.isArray(HS[g.week])?HS[g.week]:[]).find(e=>e.espnHome===g.espnHome); return ev&&ev.date?slotOf(new Date(ev.date)).label:''; }
function filterGames(gs){
  if(GF==='final') return gs.filter(g=>g.status==='Final');
  if(GF==='live') return gs.filter(g=>isStarted(g)&&g.status!=='Final');
  if(GF==='remaining') return gs.filter(g=>g.status!=='Final');
  if(GF.indexOf('set:')===0){ const s=GF.slice(4); return gs.filter(g=>gameSetOf(g)===s); }
  if(GF==='pick') return gs.filter(g=>GFSEL.has(g.game));
  return gs;
}
function gfLabel(){ return GF==='all'?'All games':GF==='final'?'Completed':GF==='live'?'Live':GF==='remaining'?'Remaining':GF==='pick'?GFSEL.size+' game'+(GFSEL.size===1?'':'s'):GF.slice(4); }
function fitTeamRecs(){
  document.querySelectorAll('table.grid td.tcell').forEach(td=>{
    td.classList.remove('recwrap'); const r=td.querySelector('.trec'); if(!r||!r.textContent) return;
    const tr=td.getBoundingClientRect(), rr=r.getBoundingClientRect(), pad=parseFloat(getComputedStyle(td).paddingRight)||0;
    if(rr.left+r.scrollWidth>tr.right-pad) td.classList.add('recwrap');
  });
}
function setZoom(z){ GZOOM=Math.max(.6,Math.min(1.8,Math.round(z*100)/100)); try{ localStorage.setItem('gmpGridZoom',GZOOM); }catch(e){}
  const t=document.querySelector('table.grid'); if(t) t.style.setProperty('--gz',GZOOM); const l=document.getElementById('gzl'); if(l) l.textContent=Math.round(GZOOM*100)+'%'; requestAnimationFrame(fitTeamRecs); }
// two-finger pinch on the sheet zooms the table (not the whole page)
(function(){
  let d0=0, z0=1; const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  document.addEventListener('touchstart',e=>{ if(e.touches.length===2&&e.target.closest&&e.target.closest('.gridwrap')){ d0=dist(e.touches); z0=GZOOM; } },{passive:true});
  document.addEventListener('touchmove',e=>{ if(d0&&e.touches.length===2){ if(e.cancelable) e.preventDefault(); setZoom(z0*dist(e.touches)/d0); } },{passive:false});
  document.addEventListener('touchend',e=>{ if(e.touches.length<2) d0=0; },{passive:true});
  ['gesturestart','gesturechange'].forEach(ev=>document.addEventListener(ev,e=>{ if(e.target.closest&&e.target.closest('.gridwrap')) e.preventDefault(); },{passive:false}));
})();
function toggleGsel(n){ if(GSEL.has(n)) GSEL.delete(n); else GSEL.add(n); render(); }
function clearGsel(){ GSEL.clear(); render(); }
function toggleGselPanel(){ GSELOPEN=!GSELOPEN; render(); }
function gridView(gs){
  const all=people(), bkn=bookieName(WEEK), ppl=GSEL.size?all.filter(n=>GSEL.has(n)):all;
  const sel=[...GSEL];
  if(!HS[WEEK]) loadSchedule(WEEK);
  const shown=filterGames(gs);
  const sets=[...new Set(gs.map(gameSetOf).filter(Boolean))];
  let h=`<div class="gsel">${GFULL?grpChip():''}<button class="gselbtn${GSEL.size?' on':''}" onclick="GFOPEN=false;toggleGselPanel()">👥${GFULL?(GSEL.size?' '+GSEL.size:''):' '+(GSEL.size?esc(sel.slice(0,3).join(', '))+(sel.length>3?' +'+(sel.length-3):''):'People')} <span class="caret">${GSELOPEN?'▴':'▾'}</span></button>
    ${GSEL.size?`<button class="gchip clr" onclick="clearGsel()">✕ Show all</button>`:''}
    ${GSELOPEN?`<div class="gselpanel"><div class="gselgrid">${all.map((n,i)=>`<label class="gselopt"><input type="checkbox" ${GSEL.has(n)?'checked':''} onchange="toggleGsel(people()[${i}])"> ${esc(n)}${gtag(n)}</label>`).join('')}</div>
      <div class="gselfoot"><a href="#" onclick="clearGsel();return false;">Clear</a><button class="gchip on" onclick="toggleGselPanel()">Done</button></div></div>`:''}
    <button class="gselbtn${GF!=='all'?' on':''}" onclick="toggleGFPanel()">🏈${GFULL?(GF!=='all'?' •':''):' '+esc(gfLabel())} <span class="caret">${GFOPEN?'▴':'▾'}</span></button>
    ${GF!=='all'?`<button class="gchip clr" onclick="setGF('all')">✕</button>`:''}
    ${GFULL?`<span class="gfwk"><button onclick="setWeek(-1)" aria-label="Previous week">‹</button>Wk ${WEEK}<button onclick="setWeek(1)" aria-label="Next week">›</button></span>`:''}
    <span class="gzoom"><button onclick="setZoom(GZOOM-.1)" aria-label="Zoom out">−</button><span id="gzl" onclick="setZoom(1)" title="Reset">${Math.round(GZOOM*100)}%</span><button onclick="setZoom(GZOOM+.1)" aria-label="Zoom in">+</button></span>
    <button class="gfullbtn${GFULL?' on':''}" onclick="setFull(${GFULL?'false':'true'})" aria-label="${GFULL?'Exit full screen':'Full screen'}" title="${GFULL?'Exit full screen':'Full screen'}">${GFULL?ICON_SHRINK:ICON_EXPAND}</button>
    ${GFOPEN?`<div class="gselpanel gfpanel"><div class="gflbl">Show</div><div class="gfrow">${[['all','All games'],['final','Completed'],['live','Live'],['remaining','Remaining']].map(([k,l])=>`<button class="gchip${GF===k?' on':''}" onclick="setGF('${k}')">${l}</button>`).join('')}</div>
      ${sets.length?`<div class="gflbl">Game sets</div><div class="gfrow">${sets.map((s,i)=>`<button class="gchip${GF==='set:'+s?' on':''}" onclick="setGF('set:'+GFSETS[${i}])">${esc(s)}</button>`).join('')}</div>`:''}
      <div class="gflbl">Games</div><div class="gselgrid">${gs.map((g,i)=>`<label class="gselopt"><input type="checkbox" ${GFSEL.has(g.game)?'checked':''} onchange="toggleGFgame(GFGAMES[${i}])"> ${esc((D.abbrs||{})[g.away]||g.away)} @ ${esc((D.abbrs||{})[g.home]||g.home)}</label>`).join('')}</div>
      <div class="gselfoot"><a href="#" onclick="setGF('all');return false;">Show all</a><button class="gchip on" onclick="toggleGFPanel()">Done</button></div></div>`:''}</div>`;
  GFSETS=sets; GFGAMES=gs.map(g=>g.game);
  h+=`<div class="gridwrap"><table class="grid" style="--gz:${GZOOM}"><thead>`+'<tr><th class="stick">Team</th><th class="dkth" title="Locked DraftKings line">'+DKLOCK+'</th><th>Score</th><th>Adj</th>'+ppl.map(n=>`<th class="${isGuest(n)?'gcol':''}">${n===bkn?'★ ':''}${esc(n)}${isGuest(n)?'<br><span class="gtag">F&amp;F</span>':''}</th>`).join('')+'</tr></thead><tbody>';
  if(!shown.length) h+=`<tr><td class="stick muted" colspan="${4+ppl.length}">No games match this filter yet.</td></tr>`;
  shown.forEach(g=>{
    const pm=D.pickMap[WEEK+'|'+g.game]||{}, fin=g.status==='Final';
    [['a',g.away,g.as,adjOf(g,g.away)],['h',g.home,g.hs,adjOf(g,g.home)]].forEach(([s,t,sc,adj])=>{
      const cov=fin&&g.winner===t, hc=cov?'cov':(fin&&g.winner==='Push'?'pushd':(liveCov(g,t)?'livecov':''));   // pushed game: both teams light purple
      h+=`<tr class="${s==='h'?'home':''}"><td class="stick tcell ${hc}">${logo(t)}<span class="tn">${esc(t)}<span class="trec">${(D.records||{})[t]?'('+esc(D.records[t])+')':''}</span></span></td><td class="${hc}">${t!==g.dog?'−'+g.spread:''}</td>
          <td class="${hc}">${sc}</td><td class="${hc}">${adj}</td>`+
        ppl.map(n=>{const p=pm[n]; let m=p===t?'X':(p==='Push'?'PUSH':''); const ok=fin&&((m==='X'&&g.winner===t)||(m==='PUSH'&&g.winner==='Push'));
          const lv=!fin&&((m==='X'&&liveCov(g,t))||(m==='PUSH'&&liveRes(g)==='Push'));   // live: this pick is winning right now
          return `<td class="${ok?'ok':lv?'livecov':''}">${m}</td>`;}).join('')+'</tr>';
    });
  });
  const row=(lbl,f,cls)=>`<tr${cls?` class="${cls}"`:''}><td class="stick">${lbl}</td><td></td><td></td><td></td>`+ppl.map(n=>`<td>${f(n)}</td>`).join('')+'</tr>';
  h+='</tbody><tfoot>'+
    row('Tie breaker',n=>{const v=(D.tiebreak[n]||[])[WEEK-1];return v==null?'':v;},'tbrow')+
    row('Wins this week',n=>{const v=D.wkPts[WEEK+'|'+n]||0;return weekFinal(WEEK)&&v<=3?`<span class="neg">${v} HTC</span>`:v;})+
    (D.games.some(g=>g.week===WEEK&&liveRes(g))?row('Proj. wins',n=>projPts(n,WEEK),'projrow'):'')+
    row('Wins prev. weeks',n=>prevPts(n))+
    row('Wins this year',n=>(D.wkPts[WEEK+'|'+n]||0)+prevPts(n),'wyrow')+
    row('$ this week',n=>money(winLoseMoney(n,WEEK)))+
    row('$ prev. weeks',n=>money(sumWeeks(winLoseMoney,n,WEEK-1)))+
    row('$ total',n=>money(sumWeeks(winLoseMoney,n,WEEK)),'mtot wltot')+
    row('$ Push / HTC this week',n=>sheetMoney(n,WEEK)==null?'':money(pushHtcMoney(n,WEEK)),'gpushsep')+
    row('$ Push / HTC prev. weeks',n=>money(sumWeeks(pushHtcMoney,n,WEEK-1)))+
    row('$ Push / HTC total',n=>money(sumWeeks(pushHtcMoney,n,WEEK)),'mtot')+
    row('Grand total',n=>money(weekMoney(n,WEEK)),'mgrand')+
    '</tfoot></table></div>';
  return h;
}
function prevPts(n){let t=0;D.weeks.forEach(w=>{if(w<WEEK)t+=D.wkPts[w+'|'+n]||0;});return t;}
function maxPts(n,w){
  let m=D.wkPts[w+'|'+n]||0;
  D.games.filter(g=>g.week===w&&g.status!=='Final').forEach(g=>{
    if(isStarted(g)){ const p=(D.pickMap[w+'|'+g.game]||{})[n]; m+=p==='Push'?2:(p?1:0); }      // pick is known once the game starts
    else m+=(g.spread!==''&&Number(g.spread)%1===0)?2:1;                                         // not started: best case (a correct push is 2)
  });
  return m;
}
function boardView(){
  const race=(D.contention||{})[WEEK]||{};
  const rows=people().map(n=>({n,mx:race[n]?race[n].max:maxPts(n,WEEK),alive:race[n]?race[n].alive:null,wk:D.wkPts[WEEK+'|'+n]||0,tb:(D.tiebreak[n]||[])[WEEK-1],yr:(D.wkPts[WEEK+'|'+n]||0)+prevPts(n),m:weekMoney(n,WEEK)}))
    .sort((a,b)=>b.wk-a.wk||b.yr-a.yr);
  const max=rows.length?rows[0].wk:0, done=weekFinal(WEEK);
  return `<div class="card scorestbl"><table><thead><tr><th class="l">Name</th><th>Wk ${WEEK}</th><th title="Most points still possible this week">Max</th><th>TB</th><th>Year</th><th>$ to date</th></tr></thead><tbody>`+
    rows.map(r=>`<tr class="${r.wk===max&&max>0?'top':''}"><td class="l">${esc(r.n)}${gtag(r.n)}${r.n===bookieName(WEEK)?' <span title="Bookie">★</span>':''}</td><td class="${weekFinal(WEEK)&&r.wk<=3?'neg':''}"><b>${r.wk}</b>${weekFinal(WEEK)&&r.wk<=3?' HTC':''}</td><td class="${done?'':((r.alive!=null?r.alive:r.mx>=max)?'alive':'outrun')}">${r.mx}</td><td>${r.tb==null?'':r.tb}</td><td>${r.yr}</td><td>${money(r.m)}</td></tr>`).join('')+
    '</tbody></table>'+(done?'':`<div class="foot" style="text-align:left;margin:6px 10px 8px"><b>Max</b> = most points still possible this week if every remaining game goes their way. <b>Green</b> = can still win or tie for the week (it checks everyone’s actual picks, so a rival who picked the same side gains too); <s>struck through</s> = can’t catch the leader.</div>`)+'</div>';
}
function cupSVG(){return '<img class="champcup" src="'+CHAMP_CUP+'" alt="The champion\u2019s cup">';}
const CHAMP_CUP='data:image/webp;base64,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';
function loserSVG(){return '<img class="losercup" src="'+LOSER_CUP+'" alt="The loser\u2019s stein">';}
const LOSER_CUP='data:image/webp;base64,UklGRr4nAABXRUJQVlA4WAoAAAAQAAAAbwAA7wAAQUxQSMcHAAABoIZtmyE7eqvqeA9jO1mHa9u2bdu2d8/J2raDtW3bZuzM933vj5nTfXJStfwTEROAeetCCB6tltX3Xnzt3Y8b3Vyy5ZJD9t1/3w1XHLJg57qA0i4E7xzmV+eDR3FFl0XX2efo5htf/PjHycLcc/6c8OWHzz/YcuQOKwyoQskQvGt/PngAaFhuqxNvf/vnWcxomtHMjJknvT/2rK1HdUFx8O3KBQ+gYekD7vzEWNJERFTNjLnNTFVFRFly7g+Pn79hHwAIrr34AKDnltd8JiSpIqrGdmmmIsriPx89dCgA79uD90DdBtf+QpIqamz3piJGcua4nXoA3s8r54Ehp3xMUkWN86+JkPypZTEguHkSgEUum0SaGOd7EyWnX78g4NvOeXQ6ZzIpykiakBOOCwht5YGNPyHFGFETcvxIuLYJaLyaFGNkTTh1H3jXBh7dXqApIyzkGfD5PBZ5l2KMsioPhM/jXON7LDDWZrIafA6Pa1hgvAu8By5bwPqmFjHjb33gMzncTWHMldsiZHHo/iMtamL7ZPNYfHbsmGvRGZFT2zXPwnPiZvx9MHwWuPL9lBa1KQNzBOxkyqhNHpzNoeodRo1qWyFk6/RD5ITH56n7NHoX5MHzlMidn6fmA2paOn6fmg7f/uNzXnIuSc5j3iVF+U45XEqMv/WCz/Zd5GjcBiGDx7CZtLgJH4TLEHAmhbF7EXBZzkjA0znWMouc8u3KLB5DZ9PiZiwsh9BawM6mjLxxHZfBu9sp8VsPZa05jImf8o0+cKWcq3uNGjsqX6l3roTHFVTGX7gFQpHHwVSmwJ4qdw5waPg6DcYJPeEBjyXnmKWAJhsiAAF7UJlE5VZFHpdRkmC0ZUvdZ6ngiqWuZyomDYEvWvgPWgrEboYHAIdHKUngSQhFwR2XBOOsofAlcHgKzGYfBI9SO1LjJ7wNHiUdFniDmoALXCgFj7soCbgYGdyxptEz2yqDQ/lb1MgZpw6EbwUeV1Aip/yuE1xrARcm4M2KbFvTIid8Blk8Rsyixe65TA4dvqX+3XghOQ/CIS3XwSfmhv96fJ8WuDCGkhY8lBaH2k+paen0Q2rqP4nfTZngcTslds0I2W6K37F5bo7f8XluSc71iQk4NTknJGdXamK2Tc52/z06Mc+RlNjtm+eU2Cm3zHNi/LbOc3L8ts1zdOyER+XZnhq7E/JsF78Tk3NQYpRbJWfr/ztsn5w1zZLisbTS0jJ4cmp6/paawVPSErApjX9nPJY1WuS2yjNidvS2y9Pr98gJj87Td2L0Tsjm0PFLauSOzwaHhykpcaj7iJoSjz4TaGnp/Xtq+kyI3nHZHGrepkbuMvhs7hlK5G7KU/0BNXI35Kl67+9O5btpgcNjlJQ4VLxJTcwbaYHDw5R/eG7K9VD0ngJcFo87o/d8DoeHo/dccp5NjPL96tR80/R3592qtAifQWqeT4zys7rUfNOUZ0z0vm7M5nFn9L7J4fBA9L6ozzM2csLnkefuyCk/qMkWcFH0vuuQZ3T03q3K5vBA5ITPIM+Y6D2f6+HoPZsY5fvVecZG79umPHdH7+vGbB43Re+rhmwO46L3Y9dsHtdGzjhjEfgsARdGTvlTN7hsF0fvq4Y8l0Tv68Y85yRnv+SckZzRyTk5OfvGryk1X9Vl87g6csaZK8JncAgvU6NG4b4ImSrfi99ZmTwWnESL3Ri4TMta/B7KMWBC7JQvlcNlcMPnxu+TCpcFJ1MZeZt7IHwrHhvPMosepy0KX8r5lyiMvvAwhBIei0wzS4A96p0rCjiRwvgbpwyGB+CApxLBFRBK1H1CTQCNm7fS5cc0KHdupemrVOzQSng1FTu34l5Mg3GTEvC4h5IA49wR8EUBLZYC5ed1cKV2pCZAeCs8ih16fUdNwaEoK+UxnhI/5Wf94IsCDlZlApWvd3MO8BgxkZYCFniT93Cuy0dUJtHE1kTwuInCRApfqHFYao5aKmhcAziHwmSKXYqad0zTYZy00OpzaOkgudlJVCbUuM/o1BzTnBbl5ZemxXjECWmhrrU+U6r2fa8un5qmQ3gFcBglGaZzloRr+JCSCuFouICN5qqlocCnqryDx/5US4Hwq0XhAQScQtP4Cb9eDB4AnMchpMSuwAlDEVDSBaw3kQWNmSl/GIUytF6GBR8hCxYrE3JcbaeBcK25WmDXr0iJk5C/7Yp1n+/vMiDUVqLxxJmUgkVHSLmoBhd8OhwemUOVx4iXSYrGxITUh5fGYq+Nq4VH3uo6YLtzfiZVLBIqpD69FELL5KMBj/zltVVAxwPfJClq852JkZOuHw4c98tzQ+Ed2rSirgHAOnfNIlkQm4+0oCTfOqQJ2Ovrj7cCAtq8qq6+Ahi41ztzSEpBzNqdqQhJ/nzrCkC3Uz58fyfAe8zL8tqGOiAMOWTcBBZLQczaiZkUhMXfXLKuB1a4Z/zOawMImNe+uqG+AkDnTS967XeWVlU1UzUzVTMzLWlmpqpGFWXJ6Z+N2XloJTDqih+n3zUAQEC7LFugqb4SADouuWPzk7/OZfuc++v4k3fuFQDUN541+YNDewHBO7Tbssq6unKH4u4j19319ObT9tir5ZJD9jm0+eKD99v3yJbmS85qufDA/fbb/9zmi/ba5bwT9lh9aCcAKG/q1bHa9e4LIHi0IQBWUDgg0B8AABBwAJ0BKnAA8AA+PRiKQyIhoRXJf5AgA8SyAGOygIqX6jzlbQ/lf1j/2vst7welP9D+TPtmcrf8j+r/lv81f7p/sfYv+hPYD/Uv/Xf1D8Yvim/YD3P+YL+gf4D/pf3r3i/9v6lf7Z6gH7AdZR+5XsCfzD+9//b12/2p+Ej+v/7j9tPga/Yz/+dYB/9Ojf4zehPxM/I/kX5y+Qz3X7f+yLlX7CdTj5l+Fv43+C8/v+N4n/GH+8/v/5CfIF+Rfzb/F/2X9zeHC2v/J/sf7B3rv9K/2n96/KL1G/9D0n+xnsBfz/+u/7f198Fb7x/vP95/ifgC/oX9r/535j/4b6bP73/v/7H8vfdV9Vf+v/U/AX/LP6z/uP7p+9X+V////1++L2gftx7In6mpvX2y/v9lO3M4j/l/yn6uhBefz9O+dCy0B512g2hrxRjAeQnHiMwLJWREd+rzxeYjQ/qxzAbv1NecdlxuqAkmOvgQB5dTx2R+DgGezs/XaaDY6rAM3Zfk5iQz+NL0er52L3nDvnmlN0/mjEPME7hSDteyWF3KOrEOQgo39Lris13t3y4C68nAh8LX0kZ+o8OzS6cWYNbQSPIOvHvyF3fAbm4lmYi5rnFhqVZyta/GMb6wsQtaWxMFsWxYD2YtJXDzYrQv2wH7nhEwfIPAySuFjVBqIXqslEic7wnEPaq+nBmB7M04EgndIGmYE7+2c9c/IrNPgJJQ9XCBfwrqx/psQZ0H9E/CBefXTo0E09cn+/oKkZwTlPBW9fcc0Tf7XvRW3eumyhiNmemPkZx3P+Rq4Etow4sHQpHMGlMrK5a9+wEcKV6VnWf7p5PSWPs0fJEOz4NfUcUZMuocgSb2dWCvOmdvbg/SmAgicPOWhjYj92CxLc+Svc5Wujy8RTP1SyNhWVuCSjBwM1EDPZWh9wkA1Wix8ztEbDVs9LRENrrwe2bA3gvCGXQVVNc8dHO+bJuhry0XJ5njZBbXaxJ1R9HcJ2lyqNpY5OElJ8tDrAbCkAS3Ua9qnXMiFXU87iQfYm+5M+CNKLOaXX5OU60FSL4AppqwbRBEVtJ2lvIV67B6xFAUNGcFaNyxZ8NRlP//zeHJthigj2LTYfzfXo2xoLCS06COP67atBIdia6dXmdkOuoHOxH/aSftm0sVMGx/oJWuyfNhem2L495MQrt1uysC0CsUdw+8/JS1XmqqS6hzVqAAAP7/4Yb3/9G0Id23MTAmAshC/53w+UhhQ7ozCOsqwoE02mH7Rn7MHkYJfoIb4YO3Xjz1ABrOF/wfgXx2d6/DwfHwGYhOzMhLJR3q5oHKOzQwh4sEeemWZHE1VU/EBh29zBF/J17ENmgHCiGVldOIiP0dflAcUNIxq2irfEBtMAmqbhLlbEs2dK8tEu/RbpKYqGS9ZdWwnddVTg63w8/g7w2T4sBniQGTXWOaJA6hs/jICbZTT7ij3YUE7M+eej2Ajy5NJ58w3pB3iaM37CYshJGsHlexwQWVQcumoVI82mUrxhzi1rj8pP7U3XJ30MBasC3D/IddksEx5HAW7RqMSfZNsAeRI85KNBMT1pXVFAEqr6EqkDa69MM9kS9UG5udQ0RXF9rvb9pawNhan1LUEIZgXKH0Ub1l1w2KPkb0EfH0zvWdoVGbTXnnf0p1r0my6fqBJ5D451qFcqZAlmTvNSMzz3E3Cbk9Be96aiTADXzaplHL4ck+bGR+feRc0r6NCNduMAfl6P/NzL7Lt9WKqyUqut0SYG3r1rWJ1NZK3da8tIwwmJX8Q6NaR1t2HH2Q21bs/8MWNof36+5hQv+lTma/oAeRBdk7TZKV8bBcq3ZvEQePrMZKg8d5dSrSMGUAu0zW4U/D10Qkh//B1u1UDXMRmndHd+S0UX/8v19513POm5+Nm9+0NYNXjJ9+zWM3U0rZPZIznL3ZV9+i8VOGoFQgSCo0jBJFLoOcOHOu4LV2jHU2JvtK7x9tmqkoJBdxzQ/Q4MDyxD/PSRn1D/4FATn9IcVKg3U5Nqen4S4fiHwQZIbXdnobkDzKwnc67QQc0VaY/VTyO+wjhafmCWAFZ/N9T0IEd0JuUODoRdlOoFSw38axW/ex/tvisb9eSnhpP9zq4iG/4u+fKjQhpqqrBQ+0BCIvX6bvIxyjpCDR15yn55x4LmtZt0bB8QLv6mwNZDgioT/8rRLwGkZ6omKoQylePR1RdDpi+TSFAwL57/u2hwh8FFVRJfQ7FT48Qm7Fdy5qb8grx2r8l76ZnA8/VgjQglDbWB0deG2CPdDcD6Q2uKCsHWzvjE9sszwwpTDb0cR9WStcjq8DQM5k+TVb1XkfTPN0vQ7/JFB8DciTsUbfz6Y5YvgkAvtWn2PSuKV3ZqwKN733WfRrtbMuphTUYvQvUgfTEdBaIenSKonvzYHaNrUORJ7gdw7qlteZmRuav3C0IWTj5PI9GHlxbq7W0F6FZx38MppGZ/5LqFkYXQa/rt6utsYZGUDjS5ORdcvyBwpnbYlBZk9K+SNpbtBKDRJ2DLVetzxB6MOL1zTMuhYHsEvTbk8/qXTPxEGJkOsVPpQTViQpSKoe55bpBwVinWiGVlPm7kEYPNzzGMXDqV/sU1LmDWb8nEk59R6MNSuKbvFCnObf+ab/Ae3uk/Ehiwnoiskv8ktUqlJthEAUu5eNVDHmr9RR9FHCaSrsoC+6DN1t21SYjiNyitn5taXMqKBowzLyhSMee9EXzoCATFDj72PvxrzA/vz2FEL9hIXFgwEGPxw41YYekPEMDuLwUu3ry3TTkzBpyQFwDnO0yVxffs+a2NGvcBz1YkvnOboC6F200qa85+IQ13nXulv3lzLytUTWCZHfDxtwoqSqhu+U6/dRJC8azGW4oCVJEEoFJFz0qtU3q6m7A1KEpc38ySWt6hbPB52FhC7pWAlpOLScBjyGW5rd1KZKQSXgco/+/wHe6xOxg3kNm6QsAzc50wJxx93R7qEvIK14pbR9YfAZqWalWc2CE5RTsqp2c2tMMBdw6Ybcb/GJDz2+VdJAznw3AuN3uElyZds7m50XoOiHsz6xbEyXpa8lqR70lGiRNCKv5/+P1k980rsBMCNBGxW06odQgFECdEY4bl8l+RnZ9PRYUnOk1JX78i8ArOV0HDkYTThNCFiDhKt4iPKRaoCfVI9jllSZERKy44R96v/v0r99/GnAivWvxsGjntNbpUW5+3fYjZVqG/IKXip8e9W+pX8OnXqVPMZrPCM9sCtoG2acgaOKzYaElEekpzZxKvC4npIwqvXo+sE66a+4g7eF+QQ32/09m7o6Qekv8s2fiPaHLmXF1uXGwtZcQsSvuJP6l8p75a3SFBFDBOtCQVkPGIOSNZ1hTERBv/49zk4dT6xfhF0W7Cy4AV73LEKlQqw2uh457da6+4DzEfb5hGDG5N0HasycjnQITozYYnRg/eqiBEhXJxRBLxrT6LZb8xYsKwJ8S/iNozqG0h7DT370Cx8/WT8RPJI+QTH4ontgEK9rF6IADsWxYGtr6BXaqiJiEnmIC1+6D5NmLG9D0Bw2fkTzqx3ffnL8slczcyAqa2YcmURIz98BkT+cc1VhEOY3+AUa2YjZfdX+QKMlAAxxpRH9seyGto9weQyoz1sLMg0u5PR//aKHUJWQ+lrcPDz3/2w0HMJ31D9JnP8035nN8zhXrlwLDDcNeDC1Sbplf4hB6jglRbDeeaQPnN+IQvAo5X65EqVH0Gnl+s68yG13aV56SNiU/e+21UKKpMaL8xZhT6DjvT9p0JN5o3DpoT0IgDsCmuS/fd4zVQA1jTVhn05bGg1vHjLw0l369538qFVlANheCnlsd8F9cI/7JZxHFFF8N+gw0mqeNZij8T1DYytEi8iDQsu7SfcRsTuqS38hwxzlaTecomvKlK4jrt5VyLq9rTJMwamCGlVqMGaxbCGGzDyHjXtxv2jxQ5xh8BDr1ftfhk2Bh12dTWeuyAnOeVZ7FMH/8iNN9CHg0U+W6NAs9nVrLBCaBDHrVDGPHZekTlBEax75rd1KJWLJflfPDQhA+T1tnkvMg/X8n8eND+RmDwAZYaL//VIMxznQNCTbCqZbj54/ATQ+ZzXXW3vMN7xWTA4fQEmmV8+DF/mI/tAOyGa+Spsrl/WlU3j14h/12z3fAfqKcIF458bGBlcryH+Jt/UhdxC/KIE82TsoivK4fj2drvVxP3MyqODa5JPONFh0QPIcEkj/SEKTMNOxqXbF2cX/Kkt7Zm0Hs1Fhx498pJOhmdPHfrfj7kgJ0PMxFbPLJKR1rtQf1126CMB148GEuuFHDg54Y2WTf6PcLy/LbTLYKvCGKAkmJw8ceas/yxXn/PHbL8NwhXobLxn5fVip4vLvX+xyAX/mycBekxlKZXqxpFp55dNlEUCT4MgGvk3T+Ha6vh6D4BOCEfwR+EKFXDlHmrYtg5x3L54i/bjkpC3LfCcKvftP48Drlx+Zp+qQQmI4zIiREg8ZWfDuTi97pfJN797CTKv/+MfwJc/Byc4AfqP1N2z99KxSmIQPFlMq+5T0OoHlBXRxUG4iUvT6T/8hCrRNcWSXyen8O4XJNW7c99abzwmYksE/aRiO0zo855+pmrJKOn/+WIUQ1VjqVd7g1bD3eS7ZJ+/wxJ1Wmc3l/4xDy0iDdM/+EjzyduyoijMcUZL6AU9sf+kyrCUjvgfmyEWWdZfSRud1d4K7g/nSlTS8YGboSxT4opiyTyIMUEHDPPxb9OHbY6/DZWLqsOZNmfMuOM6sp999smyZZo2MLPerbeK6yp60C7vs3bqcSOIeuizljazvZNcB2fb79f8B66HGLsIJiJ8UH1mY5nU0JOSWg++h/pHpdT5eJLEg4sJF8leoWj6UmccrTVB1eu9v6a3oGhY1uTK5JL3LZ0YAW362aF/fIwJ+GB7zoNTxVpiLjM37ZVBpw3iJTNnNvu1b4o/cM6pKpWyjQJpsbQh6uXSq6fAznyPoXYNkL/cQDToAQV/jSdCFfAZ+5rlzqfTwGbjQhvz3Dn1RgSgXVM0tQ8Dw9P1aR3JMg9Q/KqT5Wgy/11c+QWUc1o2QewfMGW2SswCrkQCRjv5yPEHjZEgLKttSS8gk66QBf1qtxc1vLBJg4aDAd1Af8zpHushUEITQ7uEuBneScF3QWkfyzU9BsRlVTTiYPbscgWWbq99VRKMsu73CEsK0UEnaySJ5hgFLJtyv2gnsVs5A+2xkpEdb3GPuZ5+b5aBMtRph7krqSomkxCok4b9/Fy+hVjPY8V7VL5CIExiND3azzU6nR2qYAOcQ0g96TSdk9mk/RPGKJB2LBt3ru9HtUin8O2+WgOTiBKY0fHWLjHimojDeTVs/U3dvWx9nq7ZZH1d8M0oAmsy6J0sqXlsIlGkehQTt2oSDOaEXSs/xIW5sBZ76DEinKZsns5JK9scVvQmY94zhL5+Xo3iCyY4/1kuCX9U9HtR4pnVYJnldoJrmVsYFtagOB0zJeSikNrFddk5KCfE7y3hr8FAD9vVdujRv+tuv+SNnhjKphakphll0wgy1EWdGo5/PgWVjVunlCfz/krLCvJlo4IV6yqSTaNTMIZa01tv74La8il32W3a6Lab4eIDOJLlqQDNJlw3qJDLm1lE7df23Z6W+v9al6MkRxlUkBoEcR/7lBUXrWKlLvG76ETRJWY6iqZxwsO8tPI0sO/2J9eePUFtn5f00/yy6z6+X0RLLao7sky+QHffl38a+qql4MHCRWgJxnCnBjvZ15gW+eDs9eOxRm1XqUzWAaRzr6tVCNPoaRM18A2qT/Bzax1I1UMyJqsJ2wjaC92l9R8q1YQ2TT7ajbhNO5bffCcn5+N1P4w76y3Wzt0GWT/qU+lct/MtRVCY+cid8VPsS1/Il0viYeHwxZa+X3Yym8Zb4CWC3W4EurD69LRP66plXzFU8JLVp9o8rg02Daxn8UpUvqzkWOjQo+37BzA0os+Uoz4FEgNEneagofYttTXO+aQ5vheEaevv09J1d5zqhSy1GRn3SOV3kal2vbfMkrjT8NvWBg2SFuYRD7V7GK+48nVK1bLnHfBCzjPkFWrVHygrpSXQNNMgGEFXPGHuKJCrahu2fo8x4l2+s0R09SuWfCRb/VZwKTQgM2+5ToVyKjFdVcwAwers9JTXk7/axYXGSwpOPDbAOxlnhjWppQZmpAm+Lqwje/+XgW6ZYIKaaUYxAthr8Z6Vju8l6p8pwu+D529MTO+l+DQpIC1r9Sf2+SWL6FbHVfTQsEe6uLuPq8VFC40vFzp1nWpuW4qxzP2pT//Uz9TmFJL8yRzBqfV8Y1GEOIz2gLWQq9jVDN9X6DT+Yu9vn4seNKsB5IdAOVbGvfWA1ZJb2XBN+8Kz/aGZwvQm0untLEKO+lGmB1VIVuk9TE9+1TLrB7ofQT/2lHtxQu1LpDUsNZlAJens9MSVMQkIpXn09MouY+qoivhmoXYJlSX+eEydcaHFjr/AnY/xKX0JBZDIK7DOJYRrY361Ycj1y/K7/wK8SxAewineX2rEQKiJDkejTrJ/akvgV4a2QOpywNm5ugAtMx/2nZXkGua2zw8xzUgvtsB/lpJlz1KpOpmqDZ5lqSfwiyaHL8/T//tdJHfCpWhr6UfrS5U8l/LCW8oPp3Lhk2C0I9Ge6Mer/TbTXluXnipz15SGuneSoAigbCK1Vg6ZL6Ds+9BzmleyS2zQSkIrJGBBtsh52UBx2dGJB8DjAmNHvYqjJ91B7S5V2IqZw2olvewdqY1RlKQxpsa6mqDWUozXuYOptFVHgROtQw/1QGMgSAa4uBgwg5WDRJJeQJmZyBdYvIiyQHCDZfT6EnthlfcAW77BRwPWKXXXDRzTc+csyI2s5GnRaOZgm4K2+62mGF06ydvBk24FvQrodxNku4DDWOSH6YlF76kZPX4eV//ysQLif5KACXEk6/bElQGyWiZgIeWcTkjL/y380nJYeTe6hLteFvA5GK4WiSeukuPtT4oj7UnBL/XJgWZ+tYo5d6avUBCrz1SGyNr/AC2THXCs02AnlBfOkbpj61XJ6wLBpXJTzmtS/1lQNazkavdMmYM+LR+qCAJDPPSTL1/xz5D4fFHiu2RKygWxLflyeZJUkFtCZhri62z4xjH1XouER1TEaOuIH4wIapQtfyT/6zQa0mSkaNr248XTAZvQl12Q+8oLC7owHgoJpJAnBGUhxAtmipcX2qxMOw/I1WcpU5Y3/xKbT5tR63H3z+4rG8flNK9ym7WH2WnCSWpA+jF4NiiWde5GGdqRTovKsneCfFcjtPy/6DDH+YuUalOd8abHuVmElI/+J75EyblmA5y8sJCc0vvYmT6LZGCRRYFGhaXmyuLeC+6nXhN+6t88aJ5abwF9NhT6stfkYWlFhTGyjltkvPxfhNJlFs6Tf+vkwffTaWTlOL1Okc+VgI/nHZpnUZyT7W5mJxZQQ1F1i95oRxJM4wtb8XiGOB7YtXKg5T3LO2n+/iXI/dFNPHE5A/noyJL1WLIREAfupj1GEQfSLxmCwwPfhpBSDA44tf0DbLpBS5zu6ME9yvZ60lOyHWIQ/xnac9OEWiaXm2twWXZsWqjUMeJhKCu8Bsza5BFzRVzIVZvKZ/Ca/h+2DVuM05Rq/ZMoU/JoKiC/lwuJwnMaTs8ENHh7xmFkm8sg4KyolCJIohYyqEYBKsjX6M1eEv0UKdyg93A7Ko9swfJCq/ptKH/5x41CEhQsAhyUo4ZrmgqUqkeEFgYc8Dzano00doCNoE7PsVhH6qGJB4dq6sl/QGJKBTeK0gbOSU6g6MEFtDrlxF7FeSBN0G+hC+K0j6ZVfwM5RHCKfKyvZEL+3NtUKu0ssNVK2STOVrR+f68XUuL1g5U3wZeZuDfr5sPs7cL4r4Bl7oImHLl5PdkPdKnjr+A/GPwQTBTCCgv4Rbx+IogPcfYxSGDqxlFQ3pklwHLyAybozyNcTq8oprikg8QrZiLcQ7AObnxJ0y6Jv3FMYLb9ux6/JyCSoAzDlW76Eo2CsSkHaA2P0c/AFi30Wu65WR2uL76nPlji75QuX+dX/83TTE41bmbq8CZU6WaF4ceC5W5hSiAbnTLzX33FU/DYmc09YldBY5uK2NlQUbMoV+MQGdd6cs6ApLI5NFhONwlAQAHps2XPqLmjocq5CPMiAvqB44uCmD6KjQnWWcP6oqBbk+BkKzEHtkIxFwdvOmQGwpcs7fruu7DU4uZU7CSzUhH46Xsrnsa4pOxJTTA7y/XKGWczb+yOgWv+FEKrdQs0mCRjJ0aReZ+CXB3IDl1K5NrRTgZYxDu62fXNm0+VDv4phueWFmP++ERktcyXx5cJgDESm4ziiUYi/weHRb2UboGsiaWC9i2r1oI+sO53HaKoXOjfiJhm3sQ/cbE3QV35srlphEs7znVtiOQtN4DHXedOmpfKX2VDz+HZP5Z65OuoBFVNb1+p9pGfLIRAKTU8Rt0BTurpju+5PWELpafBNqM59QcwY1OVuysErHyQSWipF+m08oWyWgQLCBpdFUL+3hXd6fe7KuxxWNIXIbJ+PXz4bB541+px+iAy+Y6B6dpMeDn8TxiDNEbheH3tg7mMYd7Iq1hMLQ5+JMn2haViDKUmxULr6XnKxlMzL//cVQ0u1XH6PruykGP+0bKtj8Smz9Fv4wRktwl+IjcdUrGhjZZWoImBF+4RX9a2Cpqu3zyCtE9FS1mR4K7KUbC0gSDczNy1mS0y7va0Ou1DhAQMbSRRKFbKv7XAQiXjI6b3Mij3AYNPxhm9LkoaGC1agS6XakLv4PkT6ECLHqdhAvC+2wVCL59zSfPZXEAt0DM4aNXYGZN4aTbIhDogXyjt/5M9d8t5Oq+Grmz7I39fentNA0hpgwp7+gf6nncP+PrD+uw+dSzOwjMABdUX3agXF2/B7unt8NY36YDSX/PBEGAQuqACVvMBbnKP3OCqR8ZYCk6NmimSdETTKkr8P+gyrgc7dkD7O4w4d1ObTq3po8WOLu+OhmCYARvXlROeH2q6RrgY5WHn1SKKmIqUU6cszG0XvOoWJ13V9z8wr3oTYR1ZJuYoVnbZa9DHiYBg9L/WTS8P8au3kXw4LgsPNed1sdMNgMTaOdJ0gGtPf7Qn08qt+E626cUfnwIkus3L5nDe4ymKTdmQY/JjokUwdY3XowSOPHowJP7WyfgQVtesqgf42AH5mO4lrnl5PHfn6JleKjLFBZFP9KRDSeRALIyDQi3CBb4+A4tHDsLVwOk18KR6OhAsD6E6ARMDsYkQZH9QSuBBb0GfMNt7pozzenUGyz34OegeyFbN5kvo05sTgB4Yg2OZiaNItfcG3FYiR7tzrA7AHaZrdqNVhdubi+W/dKHvukCksd/AxHSCe8daaAQ2o2J6F/ULKKc+IQC0csr5foT86BauRVihuPU5N4ribcDHbhT8yWQAwVFqtM2ZXW4LTu67iMzT/ho1qaYt4xnPv7cAn/WkmblmkZbinvveSlmW9ud4KET3mSHOY4bo7a54NRIcKNqCRHYk+ECUU1+1u8f0TmIT1jKlc6LNx9iAumx+Xy86MKPzuAX2+jgd3iBKM5vzo7j9UEvohum5QsvPkfVT9wJnPD8EEIriABJj1jnKJglazdRUBXll+B/GavsXsw2nunmGgawBZB48PF7Ocb8Gku80jwADIpoAnYgml/BI7EiDZXS1D8S36oIH0PihSrYqi6GnR5yBBsbv0FZDSpFL+yJAa4GyihP50flo3mMWOFLl+1wnrR9PSsgS+rTW4WXep2qnThgO44cxvaWIZk6OktmJEITinUq6g8EL/imJ5tICHHG0vcM4RWd0EmACW9ursblsC/NNSos0AqNNL4QBFJRmFCEdzazP5mqkPyMB/WU3HvKFUN3FcdbNOWYjuOIu1+KxQQywu33Zj1/ICszeo6wPy6f6I+3ob5DN30DxtIIxQhT6K4V40vuuSSwLrBPZ6SLKVxtc11wRbVaULHBmSkv00iuBT1LxhV4ocLmQXzVHc9/T42KCCvYvH0zRMpLkCBxtuI+N4PPhrTADQmMNt8L+F/LcEmcyswB/BfPwId7aUlWT1tDghv1yLP+WDSH23zbYMqUfAyLzSdPh26aEY5k2UxzrWdjhS07tEz3HVmqPiy5nJM5rDrH4DJADxwc8yLsQiTDHty34elG1gaKeC42hwpn+MIKsV91EuarfV9z/62PHGTG6rKhfrAoSO3V92cAV+ePynzsGs4csohKD6SRZkeclSiBchN8TjF/lYleDFmNYU2rUzImBrj/EnHDDeY0zlWJJezhn7Ej3Tzv4llAqRNQMjwW04LAzca1jlXZUAFqQVBO6hdVayDOpV72TkAdQrO9P9wMZ5kgygU0i1UlZsg8joJBTTk/FuGm2mvz/DJTv6VVwtxNdFimm9BElEsvbcQsWhAmEMUGNjhDV3i5lDXITFbiL1nNSIiEmBwEGYNnD0viRqV+fWDLuMqxvzRY7lKEFzU43hOCqTPSpAjG/gXnzvcxOFth5k94nmI7CIx+79iotab/ejO2UhuaPoSu7XWTNnmL9ajz0pWFJuTUMMNg50DNYSoJZngRS96GQok1X42s1ylobGbmd6POefxBVHmIaRhjFhIYk1yBBrNetLKWiqeIqxFTbkfudnAU+J5WqMrNiIFPS7SHHeDBK1UlliAX8XnvVfsfQwkv6BPWz//LqZ/+P9KOa513kGl9MYV80aCW/C/KdsyeRctfJQDlNoEnsmk8fWNy87C1N/cf1oIgDGtGZo5A5X93+C8jMDPIo6pOPliZM64nGxXG5ebmJG7ZOU0RDrLhcady83ziSDmUvL+FhzVybXZ7VDI1OAcCrqq0R6BV97dn5ITBeDvbEiO3me2pwVQoChc1oiQS1yQAAA';
// Toilet shot 🚽: miss one or more picks in a week (one game or a whole set) = one toilet shot for that week.
// A game only counts once its picks are in the app (someone has a pick for it) — so a sheet that hasn't been
// imported yet doesn't make everyone look like they missed.
// "No Pick" (how a missed pick is recorded on the league sheet / Picks tab) counts as missing, same as a blank.
function isNoPick(v){ return !v||/^(no ?pick|none|n\/?a|np|-+)$/i.test(String(v).trim()); }
function missedPicks(n,w){ return D.games.filter(g=>{ if(g.week!==w||!isStarted(g)) return false; const pm=D.pickMap[w+'|'+g.game]||{};
  return Object.keys(pm).some(k=>!isNoPick(pm[k]))&&isNoPick(pm[n]); }); }
function toiletWeeks(n){ const g=isGuest(n); return D.weeks.filter(w=>(!g||played(n,w))&&missedPicks(n,w).length>0); }
// One standings row for anyone: league members from the official sheet, guests worked out from their picks.
function standRow(n){
  const r=D.standings.find(x=>x[1]===n);
  if(r&&!isGuest(n)) return {n,pts:Number(r[2])||0,won:r[4],money:r[5],push:Number(r[6])||0,htc:Number(r[7])||0};
  const push=D.picks.filter(p=>p[1]===n&&p[3]==='Push'&&p[4]===0).length;
  const htc=D.weeks.filter(w=>weekFinal(w)&&played(n,w)&&(D.wkPts[w+'|'+n]||0)<=3).length;
  return {n,pts:D.yrPts[n]||0,won:guestWeeksWon(n),money:weekMoney(n,99),push,htc};
}
function renderStand(){
  if(grp()!=='league') return renderStandMixed();
  const S=D.standings; let pod='';
  if(S.length){ const top=S[0][2], bot=S[S.length-1][2];
    const leaders=S.filter(r=>r[2]===top).map(r=>r[1]), losers=S.filter(r=>r[2]===bot).map(r=>r[1]);
    pod=`<div class="podium"><div class="pod win"><div class="lbl">🏆 ${D.archived?seasonName(D.season)+' Champion':'Current #1'}</div>${cupSVG()}<div class="nm">${esc(leaders.join(' & '))}</div><div class="pts">${top} <small>pts</small></div><div class="psub">${podSub(S[0],'win')}</div></div>
      <div class="pod last"><div class="lbl">Last place</div>${loserSVG()}<div class="nm">${esc(losers.join(' & '))}</div><div class="pts">${bot} <small>pts</small></div><div class="psub">${podSub(S[S.length-1],'lose',top)}</div></div></div>`; }
  return grpBar()+pod+`<div class="card standtbl" style="margin-bottom:0"><table><thead><tr><th>#</th><th class="l">Name</th><th>Pts</th><th>Behind</th><th>Wks Won</th><th>Won/Lost</th><th>Total shots</th><th title="Missed-push shots">🥃</th><th title="Toilet shots (missed picks)">🚽</th><th title="Hind Tit Club entries — one shot each">HTC</th></tr></thead><tbody>`+
    D.standings.map(r=>`<tr class="${r[3]===0?'top':''}"><td>${r[0]}</td><td class="l">${esc(r[1])}</td><td><b>${r[2]}</b></td><td>${r[3]===0?'—':'−'+Math.abs(r[3])}</td><td>${r[4]}</td><td>${money(r[5])}</td><td><b>${(()=>{const t=(Number(r[6])||0)+toiletWeeks(r[1]).length+(Number(r[7])||0);return t?t:'';})()}</b></td><td>${r[6]?r[6]:''}</td><td>${(()=>{const t=toiletWeeks(r[1]).length;return t?t:'';})()}</td><td>${r[7]?r[7]:''}</td></tr>`).join('')+
    `</tbody></table><div class="foot" style="margin:10px 8px 14px">1 point per correct pick, 2 for a correct push · Week winner +$85, others −$5 · Correct push +$85, missed push −$5 (and a shot 🥃) · HTC entry −$5 (and a shot) · Missing any pick in a week = one toilet shot 🚽 · Total shots = 🥃 + 🚽 + HTC</div></div>`;
}

function renderStandMixed(){
  const rows=people().map(standRow).sort((a,b)=>b.pts-a.pts||a.n.localeCompare(b.n));
  if(!rows.length) return grpBar()+'<div class="card" style="padding:16px">No Friends &amp; Family players yet.</div>';
  const top=rows[0].pts, bot=rows[rows.length-1].pts;
  rows.forEach((r,i)=>{ r.rank=i&&rows[i-1].pts===r.pts?rows[i-1].rank:i+1; r.toil=toiletWeeks(r.n).length; });
  const lead=rows.filter(r=>r.pts===top).map(r=>r.n), last=rows.filter(r=>r.pts===bot).map(r=>r.n);
  const pod=`<div class="podium"><div class="pod"><div class="lbl">🏆 ${D.archived?seasonName(D.season)+' Champion':'Current #1'}</div>${cupSVG()}<div class="nm">${esc(lead.join(' & '))}</div><div class="pts">${top} pts</div></div>
      <div class="pod last"><div class="lbl">Last place</div>${loserSVG()}<div class="nm">${esc(last.join(' & '))}</div><div class="pts">${bot} pts</div></div></div>`;
  return grpBar()+pod+`<div class="card standtbl" style="margin-bottom:0"><table><thead><tr><th>#</th><th class="l">Name</th><th>Pts</th><th>Behind</th><th>Wks Won</th><th>Won/Lost</th><th>Total shots</th><th title="Missed-push shots">🥃</th><th title="Toilet shots (missed picks)">🚽</th><th title="Hind Tit Club entries — one shot each">HTC</th></tr></thead><tbody>`+
    rows.map(r=>{ const tot=r.push+r.toil+r.htc;
      return `<tr class="${r.pts===top?'top':''}${isGuest(r.n)?' grow':''}"><td>${r.rank}</td><td class="l">${esc(r.n)}${gtag(r.n)}</td><td><b>${r.pts}</b></td><td>${r.pts===top?'—':'−'+(top-r.pts)}</td><td>${r.won}</td><td>${money(r.money)}</td><td><b>${tot||''}</b></td><td>${r.push||''}</td><td>${r.toil||''}</td><td>${r.htc||''}</td></tr>`; }).join('')+
    `</tbody></table><div class="foot" style="margin:10px 8px 14px">${grp()==='all'?'Everyone ranked together: league members (official numbers) and Friends &amp; Family guests <span class="gtag">F&amp;F</span>. ':''}Guests play the same rules with simulated money — weekly winner among guests +$85, others −$5, pushes and HTC as in the league, a toilet shot for a missed pick in a week they played. Bragging rights only; guests never affect the league.</div></div>`;
}
function layout(){
  const hd=document.querySelector('header'), wh=document.querySelector('.wkhead'), r=document.documentElement;
  const hh=hd?hd.offsetHeight:0, ww=wh?wh.offsetHeight:0;
  r.style.setProperty('--hh',(r.classList.contains('shell')?0:hh)+'px'); r.style.setProperty('--stack',(hh+ww)+'px');
}
window.addEventListener('resize',()=>{if(D)layout();});
function weekFinal(w){const gs=D.games.filter(g=>g.week===w);return gs.length>0&&gs.every(g=>g.status==='Final');}
function pickedWeeks(){return D.weeks.filter(w=>D.picks.some(p=>p[0]===w));}
function renderPush(){
  const P=people(), cell={}, cor={}, mis={};
  D.picks.forEach(([w,n,g,p,pts])=>{ if(p!=='Push'||pts==null) return; const k=w+'|'+n; cell[k]=cell[k]||{c:0,m:0};
    if(pts===2){cell[k].c++;cor[n]=(cor[n]||0)+1;} else if(pts===0){cell[k].m++;mis[n]=(mis[n]||0)+1;} });
  let h=grpBar()+'<div class="gridwrap"><table class="grid"><thead><tr><th class="stick">Wk</th>'+P.map(n=>`<th>${esc(n)}</th>`).join('')+'</tr></thead><tbody>';
  pickedWeeks().forEach(w=>{ h+=`<tr><td class="stick">${w}</td>`+P.map(n=>{const c=cell[w+'|'+n]; if(!c||(c.c+c.m===0)) return '<td></td>';
      const v=c.c-c.m; return `<td class="${v>0?'ok':v<0?'bad':''}">${v>0?'+'+v:v}</td>`;}).join('')+'</tr>'; });
  h+='</tbody><tfoot>'+
    `<tr><td class="stick">Correct</td>${P.map(n=>`<td>${cor[n]||0}</td>`).join('')}</tr>`+
    `<tr><td class="stick">Shots 🥃</td>${P.map(n=>`<td class="${mis[n]?'bad':''}">${mis[n]||0}</td>`).join('')}</tr>`+
    '</tfoot></table></div><div class="foot">+1 correct push (+$85) · −1 missed push (−$5 and a shot at the season-ending party)</div>';
  return h;
}
function renderHtc(){
  const P=people(), tot={}; let h=grpBar()+'<div class="gridwrap"><table class="grid"><thead><tr><th class="stick">Wk</th>'+P.map(n=>`<th>${esc(n)}</th>`).join('')+'</tr></thead><tbody>';
  pickedWeeks().forEach(w=>{ const fin=weekFinal(w);
    h+=`<tr><td class="stick">${w}${fin?'':' ⏳'}</td>`+P.map(n=>{ const pts=D.wkPts[w+'|'+n]||0; const inn=fin&&pts<=3&&(!isGuest(n)||played(n,w)); if(inn) tot[n]=(tot[n]||0)+1;
      return `<td class="${inn?'bad':''}">${inn?'HTC':''}</td>`;}).join('')+'</tr>'; });
  h+='</tbody><tfoot>'+`<tr><td class="stick">Entries</td>${P.map(n=>`<td class="${tot[n]?'bad':''}">${tot[n]||0}</td>`).join('')}</tr>`+
    '</tfoot></table></div><div class="foot">Hind Tit Club: 3 points or fewer in a week, −$5 and a shot per entry (counted once every game that week is final; ⏳ = week in progress)</div>';
  return h;
}

let GI=null, GD=null, GTIMER=null, TN='', HSIDE='a', NEWSOPEN=false, GCTAB=null, PBPF='all', BOXSIDE='a', GCOPEN=false;
function ago(s){ if(!s) return ''; const m=Math.round((Date.now()-new Date(s))/60000); if(isNaN(m)) return ''; if(m<60) return m+'m ago'; if(m<1440) return Math.round(m/60)+'h ago'; return Math.round(m/1440)+'d ago'; }
function newsList(items){ return items.map(a=>`<a href="${esc(a.href||'#')}" target="_blank" rel="noopener" style="display:flex;gap:8px;text-decoration:none;color:inherit;padding:6px 0;border-top:1px solid var(--line)">
   ${a.img?`<img src="${esc(a.img)}" alt="" style="width:64px;height:44px;object-fit:cover;border-radius:6px;flex:none">`:''}
   <span style="flex:1"><b style="font-size:13px">${esc(a.headline)}</b><br><span class="muted" style="font-size:12px">${esc(a.desc).slice(0,140)}${a.published?' · '+ago(a.published):''}</span></span></a>`).join(''); }
function teamNews(side){
  const d=GD||{}, t=side==='a'?d.away:d.home; const el=document.getElementById('tnews');
  if(!t||!t.id){ el.innerHTML='<div class="muted" style="font-size:13px">Team news loads once game details are in.</div>'; return; }
  el.innerHTML='<div class="muted" style="font-size:13px">Loading '+esc(t.name)+' news…</div>';
  google.script.run.withSuccessHandler(j=>{ TN=`<div style="margin-top:8px"><b style="font-size:13px">${esc(t.name)}</b>${newsList(JSON.parse(j))}</div>`; const e2=document.getElementById('tnews'); if(e2) e2.innerHTML=TN; })
    .withFailureHandler(e=>{ TN=`<div class="muted" style="font-size:13px">${esc(e.message)}</div>`; const e2=document.getElementById('tnews'); if(e2) e2.innerHTML=TN; })
    .getTeamNews(t.id, t.name);
}
function fieldSVG(A,H,sit,g){
  const m=String(sit.possessionText||'').match(/^([A-Z]{2,4})\s+(\d{1,2})$/), mid=/^(50|.*\s50)$/.test(String(sit.possessionText||''));
  let pos=null;
  if(m){ const n=Number(m[2]); pos = m[1]===H.abbr ? 100-n : m[1]===A.abbr ? n : null; }
  else if(mid) pos=50;
  if(pos==null) return '';
  const homeHas = sit.possession && sit.possession===H.id, awayHas = sit.possession && sit.possession===A.id;
  const dir = homeHas?-1:awayHas?1:0;
  let ltg=null; const dist=Number(sit.distance); if(dir&&!isNaN(dist)&&dist>0) ltg=Math.max(0,Math.min(100,pos+dir*dist));
  const X=p=>30+p*3, col=c=>c?'#'+c:'#555';
  let yl=''; for(let y=10;y<100;y+=10){ yl+=`<line x1="${X(y)}" y1="6" x2="${X(y)}" y2="104" stroke="rgba(255,255,255,.55)" stroke-width="1"/>`;
    const num=y<=50?y:100-y; yl+=`<text x="${X(y)}" y="98" font-size="9" fill="rgba(255,255,255,.8)" text-anchor="middle" font-family="Arial">${num}</text>`; }
  for(let y=5;y<100;y+=10) yl+=`<line x1="${X(y)}" y1="6" x2="${X(y)}" y2="12" stroke="rgba(255,255,255,.4)"/><line x1="${X(y)}" y1="98" x2="${X(y)}" y2="104" stroke="rgba(255,255,255,.4)"/>`;
  const ez=(x,t)=>`<rect x="${x}" y="4" width="30" height="102" fill="${col(t.color)}"/><text x="${x+15}" y="55" font-size="13" font-weight="800" fill="#fff" text-anchor="middle" font-family="Arial" transform="rotate(${x<100?-90:90} ${x+15} 55)" dominant-baseline="middle">${esc(t.abbr||'')}</text>`;
  const arrow = dir? `<path d="M${X(pos)+dir*16} 55 l${-dir*8} -6 v12 z" fill="#fff"/>`:'';
  const ballCol = homeHas?col(H.color):awayHas?col(A.color):'#7b4a1e';
  return `<svg viewBox="0 0 360 110" width="100%" style="margin-top:8px;border-radius:8px;display:block">
    <rect x="0" y="0" width="360" height="110" rx="8" fill="#2e7d32"/>
    <rect x="30" y="4" width="300" height="102" fill="url(#turf)"/>
    <defs><pattern id="turf" width="30" height="110" patternUnits="userSpaceOnUse"><rect width="15" height="110" fill="#2f8236"/><rect x="15" width="15" height="110" fill="#2b7a32"/></pattern></defs>
    ${ez(0,A)}${ez(330,H)}${yl}
    ${pos>=80&&dir===1||pos<=20&&dir===-1?`<rect x="${dir===1?X(80):X(0)}" y="4" width="60" height="102" fill="rgba(255,0,0,.12)"/>`:''}
    <line x1="${X(pos)}" y1="4" x2="${X(pos)}" y2="106" stroke="#4aa3ff" stroke-width="2.5"/>
    ${ltg!=null?`<line x1="${X(ltg)}" y1="4" x2="${X(ltg)}" y2="106" stroke="#ffd400" stroke-width="2.5"/>`:''}
    <ellipse cx="${X(pos)}" cy="55" rx="8" ry="5" fill="#7b4a1e" stroke="${ballCol}" stroke-width="2"/>
    <line x1="${X(pos)-3}" y1="55" x2="${X(pos)+3}" y2="55" stroke="#fff" stroke-width="1"/>
    ${arrow}
  </svg><div class="muted" style="font-size:11px;display:flex;justify-content:space-between;margin-top:3px"><span>◀ ${esc(A.abbr||g.away)} end zone</span><span>🟦 line of scrimmage · 🟨 first down</span><span>${esc(H.abbr||g.home)} end zone ▶</span></div>`;
}
function openGame(gi){GI=gi;GD=null;TN='';HSIDE='a';NEWSOPEN=false;GCTAB=null;PBPF='all';BOXSIDE='a';GCOPEN=false;document.getElementById('modal').classList.remove('hidden');document.body.style.overflow='hidden';drawDetail();loadDetail();}
(function(){                       // swipe down on the details panel to close it
  let y0=null, dy=0, sheet=null;
  document.addEventListener('touchstart',e=>{ sheet=e.target.closest&&e.target.closest('.sheetm'); if(!sheet||GI==null) return;
    const fromHead=!!e.target.closest('.mhead'); if(!fromHead&&sheet.scrollTop>0){ y0=null; return; }
    y0=e.touches[0].clientY; dy=0; sheet.classList.add('dragging'); },{passive:true});
  document.addEventListener('touchmove',e=>{ if(y0==null||!sheet) return; dy=e.touches[0].clientY-y0;
    if(dy>0){ sheet.style.transform=`translateY(${dy}px)`; if(e.cancelable) e.preventDefault(); } },{passive:false});
  document.addEventListener('touchcancel',()=>{ if(st&&st.mode==='x'&&!st.anim){ st.anim=true; place(0,true); setTimeout(cleanup,270); } },{passive:true});
  document.addEventListener('touchend',()=>{ if(y0==null||!sheet) return; sheet.classList.remove('dragging');
    if(dy>110){ sheet.style.transform='translateY(100%)'; setTimeout(()=>{ closeGame(); sheet.style.transform=''; },180); }
    else sheet.style.transform=''; y0=null; dy=0; });
})();
function closeGame(){GI=null;document.getElementById('modal').classList.add('hidden');document.body.style.overflow='';if(GTIMER){clearTimeout(GTIMER);GTIMER=null;}}
function loadDetail(){
  if(GI==null) return; const g=D.games[GI]; const b=document.getElementById('mref'); b.textContent='…';
  google.script.run.withSuccessHandler(j=>{ if(GI==null||D.games[GI]!==g) return; GD=JSON.parse(j); b.textContent='↻';
      if(GD&&GD.away&&GD.home&&(GD.state==='in'||GD.state==='post')&&setLive(g,GD.away.score,GD.home.score,GD.state,GD.detail)) render();
      drawDetail();
      if(GTIMER) clearTimeout(GTIMER); if(GD.state==='in') GTIMER=setTimeout(loadDetail,20000); })
    .withFailureHandler(e=>{ b.textContent='↻'; GD={error:e.message}; drawDetail(); })
    .getGameDetail(g.week,g.espnHome,D.archived?D.season:null);
}
function toDots(n){n=(n==null||n==='')?null:Number(n); if(n==null) return ''; let s='<span class="to">'; for(let i=0;i<3;i++) s+=`<i class="${i<n?'':'u'}"></i>`; return s+'</span>';}

function setHist(side){ HSIDE=side; drawDetail(); }
function teamHistory(t){
  const rows=D.games.filter(g=>g.status==='Final'&&(g.away===t||g.home===t)&&g.as!==''&&g.hs!=='').sort((a,b)=>b.week-a.week);
  let su=[0,0,0], ats=[0,0,0];
  const body=rows.map(g=>{
    const home=g.home===t, opp=home?g.away:g.home, ts=Number(home?g.hs:g.as), os=Number(home?g.as:g.hs);
    const r=ts>os?'w':ts<os?'l':'p'; su[r==='w'?0:r==='l'?1:2]++;
    let line='—', c='';
    if(g.spread!==''){ const fav=g.dog===g.home?g.away:g.home; const sp=Number(g.spread);
      line=sp===0?'PK':(t===fav?'−':'+')+sp; c=g.winner===t?'w':g.winner==='Push'?'p':'l'; ats[c==='w'?0:c==='l'?1:2]++; }
    const icon=k=>k?`<span class="ic ${k}">${k==='w'?'✓':k==='l'?'✕':'–'}</span>`:'';
    return `<tr><td class="l">Wk ${g.week}</td><td class="l">${home?'vs':'@'}</td><td class="l"><span class="opp">${logo(opp)}${esc(opp)}</span></td>
      <td class="l">${icon(r)}${ts}-${os}</td><td class="l">${icon(c)}${line}</td></tr>`; }).join('');
  const rec=a=>a[0]+'-'+a[1]+(a[2]?'-'+a[2]:'');
  return {body, n:rows.length, sum:`Straight up ${rec(su)} · Against the spread ${rec(ats)}`};
}
function historySection(g){
  const t=HSIDE==='h'?g.home:g.away, h=teamHistory(t);
  return `<div class="sec"><h3>${SEASON_YEAR} season</h3>
    <div class="seg" style="margin-bottom:6px"><button class="${HSIDE==='a'?'on':''}" onclick="setHist('a')">${esc(g.away)}</button><button class="${HSIDE==='h'?'on':''}" onclick="setHist('h')">${esc(g.home)}</button></div>
    <div class="histsum">${esc(t)} · ${h.sum}</div>
    ${h.n?`<div style="overflow-x:auto"><table class="hist"><thead><tr><th class="l">Wk</th><th></th><th class="l">Opponent</th><th class="l">Result</th><th class="l">Spread</th></tr></thead><tbody>${h.body}</tbody></table></div>`
      :'<div class="muted" style="font-size:13px">No completed games yet this season.</div>'}
    <div class="foot" style="margin:6px 0 0;text-align:left">Spread = the league’s locked line for that game (✓ covered · ✕ didn’t · – push).</div></div>`;
}
function splitBar(g,grp){
  const tot=grp.a.length+grp.h.length+grp.p.length; if(!tot) return '';
  const pa=Math.round(100*grp.a.length/tot), ph=Math.round(100*grp.h.length/tot), pp=Math.round(100*grp.p.length/tot);
  const bar=(t,p,side)=>{ const c=teamColor(t), b=`<div class="sbar" style="width:calc(${p}% * .78);background:${c}"></div>`, l=`<span class="slogo">${logo(t)}</span>`;
    return `<div class="shalf ${side}">${side==='l'?l+b:b+l}</div>`; };
  return `<div class="split"><span class="spct">${pa}%</span>${bar(g.away,pa,'l')}<div class="smid"></div>${bar(g.home,ph,'r')}<span class="spct">${ph}%</span></div>
    <div class="ssub muted">${grp.a.length} picked ${esc(g.away)} · ${grp.h.length} picked ${esc(g.home)}${grp.p.length?` · ${grp.p.length} push (${pp}%)`:''}</div>`;
}
function gcPos(A,H,sit){
  const t=String(sit.possessionText||''), m=t.match(/^([A-Z]{2,4})\s+(\d{1,2})$/);
  if(m){ const n=Number(m[2]); return m[1]===H.abbr?100-n:m[1]===A.abbr?n:null; }
  return /(^|\s)50$/.test(t)?50:null;
}
let ANIMSEEN={}, LASTLBL='';
const FP=520, FA=38*Math.PI/180, FH=96;
function fScale(v){ return FP/(FP+v*Math.sin(FA)); }                       // v = depth into the field (0 = near edge, 96 = far edge)
function fx(pct,v){ return 50+(pct-50)*fScale(v); }                          // flat % → on-screen % at that depth
function fy(v){ return FH/2+((FH-v*Math.cos(FA))-FH/2)*fScale(v); }         // on-screen px from the top of the field box
const MIDV=FH/2;                                                             // the ball and goal posts sit at mid-depth   // last play already animated, per game (replays only when a new play comes in)
function goalPost(leftPct){ const flip=leftPct>50;
  // ESPN-style: padded base sits BEHIND the end zone; the gooseneck curves forward so the crossbar and
  // uprights stand directly over the back line of the end zone (the svg's center, x=20, is placed on that line).
  return `<svg class="gpost${flip?' r':''}" style="left:${leftPct}%" viewBox="0 0 40 100" aria-hidden="true">
    <rect x="3.5" y="84" width="6" height="15" rx="2" fill="#6b7280"/>
    <path d="M6.5 84 V70 C6.5 62 10 59 15 58" stroke="#e8c234" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <path d="M14 60 L27 52 M14 60 V10 M27 52 V2" stroke="#e8c234" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`; }
const MINI_BALL='<ellipse cx="0" cy="0" rx="9" ry="5.5" fill="#8B4A1C" stroke="#fff" stroke-width="1.2"/><path d="M-3 0 H3 M-1.5 -1.6 V1.6 M0 -1.6 V1.6 M1.5 -1.6 V1.6" stroke="#fff" stroke-width=".9"/>';
function playOverlay(pos,dir,sit,X,poss,A,H){
  if(pos==null) return '';
  const W=400, GY=fy(MIDV), x=p=>fx(X(Math.max(0,Math.min(100,p))),MIDV)*W/100, bx=x(pos);
  const txt=String(sit.lastPlay||''), num=(m=>m?Number(m[1]):null)(txt.match(/(\d+)[\s-]*(?:yd|yard)/i));
  const type=String(sit.lastPlayType||''), yds=sit.lastPlayYards, sameTeam=!sit.lastPlayTeam||sit.lastPlayTeam===poss;
  const isInc=/incomplet/i.test(type), isPass=/pass/i.test(type)&&!/interception/i.test(type), isRun=/rush|run/i.test(type)&&!/fumble/i.test(type);
  let path='', endX=bx, endY=GY, kind='', kickGood=false;
  const kdir=sit.lastPlayTeam&&H&&sit.lastPlayTeam===H.id?-1:(sit.lastPlayTeam&&A&&sit.lastPlayTeam===A.id?1:0);   // kicking team's direction
  const isFG=/field goal/i.test(type), isPunt=/punt/i.test(type)&&!/block/i.test(type);
  if(isFG&&kdir){
    const dist=(yds!=null&&!isNaN(yds)&&yds>10)?yds:num; if(dist){
      const spot=kdir>0?100-(dist-10):(dist-10), s=x(spot), post=(kdir>0?fx(100,MIDV):fx(0,MIDV))*W/100;
      kickGood=/good/i.test(type+' '+txt)&&!/no good|miss|block/i.test(type+' '+txt);
      endX=kickGood?post:post+(kdir>0?-6:6); endY=kickGood?GY-50:GY-30;
      path=`M${s} ${GY} Q${(s+endX)/2} -60 ${endX} ${endY}`; kind='fg'; }
  }
  else if(isPunt&&kdir){
    const dist=(yds!=null&&!isNaN(yds)&&yds>0)?yds:num; if(dist){
      const e=bx, s=x(pos-kdir*dist); path=`M${s} ${GY} Q${(s+e)/2} -50 ${e} ${GY}`; endX=e; kind='punt'; }
  }
  else if(dir&&sameTeam&&isPass&&isInc){ const s=bx, e=x(pos+dir*12); path=`M${s} ${GY} Q${(s+e)/2} -22 ${e} ${GY}`; endX=e; kind='inc'; }
  else if(dir&&sameTeam&&(isPass||isRun)&&yds!=null&&!isNaN(yds)&&yds!==0){ const s=x(pos-dir*yds); path=isPass?`M${s} ${GY} Q${(s+bx)/2} -22 ${bx} ${GY}`:`M${s} ${GY} L${bx} ${GY}`; kind=isPass?'pass':'run'; }
  const key=(GI==null?'':GI)+'|'+(sit.lastPlayId||sit.lastPlay||''), fresh=kind&&ANIMSEEN[GI]!==key; if(kind) ANIMSEEN[GI]=key;
  const D1=kind==='run'?'1.1s':(kind==='fg'||kind==='punt')?'1.8s':'1.4s', id='pm'+Math.random().toString(36).slice(2,8);
  let svg=`<svg class="gplay" viewBox="0 0 ${W} 96" preserveAspectRatio="none" aria-hidden="true">`;
  if(kind){
    const sx=Number(path.split(' ')[0].slice(1));
    svg+=`<defs><clipPath id="${id}"><rect x="${Math.min(sx,endX)}" y="-80" height="200" width="${fresh?0:Math.abs(endX-sx)}">${fresh?`<animate attributeName="width" from="0" to="${Math.abs(endX-sx)}" dur="${D1}" fill="freeze"/>${endX<sx?`<animate attributeName="x" from="${sx}" to="${endX}" dur="${D1}" fill="freeze"/>`:''}`:''}</rect></clipPath></defs>
      <path d="${path}" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round" clip-path="url(#${id})" opacity=".9" vector-effect="non-scaling-stroke"/>`;
    const fades=kind==='inc'||kind==='fg';
    if(fresh) svg+=`<g>${MINI_BALL}<animateMotion dur="${D1}" fill="freeze" ${kind==='run'?'':'rotate="auto"'} path="${path}"/>${fades?`<animate attributeName="opacity" values="1;1;0" keyTimes="0;.9;1" dur="${D1}" fill="freeze"/>`:''}</g>`;
    if(kind==='inc'||(kind==='fg'&&!kickGood)) svg+=`<g transform="translate(${endX} ${kind==='fg'?endY:GY})" opacity="${fresh?0:1}">${fresh?`<animate attributeName="opacity" from="0" to="1" begin="${D1}" dur=".2s" fill="freeze"/>`:''}<path d="M-7 -7 L7 7 M7 -7 L-7 7" stroke="#e5484d" stroke-width="4" stroke-linecap="round"/></g>`;
  }
  if(kind==='fg'&&kickGood) svg+=`<g transform="translate(${endX+(endX>200?-14:14)} ${GY-54})" opacity="${fresh?0:1}">${fresh?`<animate attributeName="opacity" from="0" to="1" begin="${D1}" dur=".2s" fill="freeze"/>`:''}<circle r="7" fill="#2e7d32"/><path d="M-3.5 0 L-1 2.8 L3.8 -2.6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  // the ball sits on the line of scrimmage (appears there once the play animation finishes)
  svg+=`<g transform="translate(${bx} ${GY})" opacity="${fresh&&kind!=='inc'?0:1}">${fresh&&kind!=='inc'?`<animate attributeName="opacity" from="0" to="1" begin="${D1}" dur=".15s" fill="freeze"/>`:''}${MINI_BALL}</g></svg>`;
  LASTLBL=kind==='fg'?(kickGood?'Field goal — good':'Field goal — no good'):kind==='punt'?'Punt':kind?(kind==='inc'?'Incomplete pass':kind==='pass'?'Pass +'+yds:'Run '+(yds>0?'+':'')+yds):'';
  return svg;
}
let LASTSIT={};   // last known ball position per game, kept through timeouts, reviews, quarter breaks and halftime
function sitFor(g,d){
  const k=g.week+'|'+g.game, s=d.situation||null;
  if(s&&(s.possessionText||s.possession)){ LASTSIT[k]=s; return s; }
  const last=LASTSIT[k]||{};
  const out=Object.assign({},last,s||{});
  out.possession=last.possession||(s&&s.possession)||''; out.possessionText=last.possessionText||'';
  out.distance=last.distance; out.downDistanceText=(s&&s.downDistanceText)||last.downDistanceText||'';
  out.paused=true; return out;
}
function pauseLabel(sit,d){
  const det=String(d.detail||''), lp=String(sit.lastPlay||'');
  if(/half/i.test(det)) return 'Halftime';
  if(/end of/i.test(det)) return det.replace(/^.*?(end of.*)$/i,'$1');
  if(/timeout/i.test(lp)) return 'Timeout';
  if(/review|challenge/i.test(lp)) return 'Under review';
  if(/two-minute|two minute/i.test(lp)) return 'Two-minute warning';
  return '';
}
function gamecast(A,H,sit,g,d){
  const pos=gcPos(A,H,sit), homeHas=sit.possession&&sit.possession===H.id, awayHas=sit.possession&&sit.possession===A.id;
  const posTeam=homeHas?g.home:awayHas?g.away:null, dir=homeHas?-1:awayHas?1:0;
  const X=p=>8+p*0.84;   // % across the field image (8% end zones)
  const dist=Number(sit.distance); const ltg=(pos!=null&&dir&&!isNaN(dist)&&dist>0)?Math.max(0,Math.min(100,pos+dir*dist)):null;
  const mascot=t=>String((t&&t.name)||'').split(' ').slice(-1)[0].toUpperCase();
  const ez=(side,t,team)=>`<div class="ez ${side}" style="background:${teamColor(team)};color:${inkOn(teamColor(team))}"><span>${esc(mascot(t)||team)}</span></div>`;
  let lines=''; for(let y=10;y<100;y+=10) lines+=`<i class="yl${y===50?' mid':''}" style="left:${X(y)}%"></i>`;
  const arrow=(pos!=null&&dir)?`<i class="garrow ${dir<0?'left':'right'}" style="left:${dir<0?X(Math.max(0,pos-14)):X(pos)}%;width:${0.84*Math.min(14,dir<0?pos:100-pos)}%"></i>`:'';
  const lastPlayTeam=posTeam?logo(posTeam):'';
  return `<div class="gc">
    <div class="gchead">${lastPlayTeam}<div><b>CURRENT DRIVE</b><div class="muted">${esc((d.drive&&d.drive.desc)||'')}</div></div>${sit.paused&&pauseLabel(sit,d)?`<span class="gpause">⏸ ${esc(pauseLabel(sit,d))}</span>`:''}${sit.isRedZone?'<span class="rz">RED ZONE</span>':''}</div>
    <div class="gcdd"><div><span class="muted">Down:</span><b>${esc(sit.downDistanceText||'—').replace(/\s+at\s+.*$/,'')}</b></div><div><span class="muted">Ball on:</span><b>${esc(sit.possessionText||'—')}</b></div></div>
    ${true?`<div class="gfield"><div class="gplane">${ez('l',A,g.away)}${ez('r',H,g.home)}${lines}
        ${pos!=null?`<i class="los" style="left:${X(pos)}%"></i>`:''}${ltg!=null?`<i class="fdl" style="left:${X(ltg)}%"></i>`:''}${arrow}</div>
      ${posTeam&&pos!=null?`<div class="gpin" style="left:${fx(X(pos),FH)}%"><span>${logo(posTeam)}</span></div>`:''}
      ${goalPost(fx(0,MIDV))}${goalPost(fx(100,MIDV))}${playOverlay(pos,dir,sit,X,sit.possession,A,H)}</div>
      <div class="gnums"><span style="left:4%">${esc(A.abbr||'')}</span><span style="left:${X(20)}%">20</span><span style="left:${X(50)}%">50</span><span style="left:${X(80)}%">20</span><span style="left:96%">${esc(H.abbr||'')}</span></div>`:''}
    ${sit.lastPlay?`<div class="lp gclp"><b>Last play</b>${LASTLBL?` <span class="gplbl">${esc(LASTLBL)}</span>`:''}<div>${esc(sit.lastPlay)}</div></div>`:''}
    <table style="margin-top:6px"><tr><td class="l">${esc(g.away)} timeouts</td><td>${toDots(sit.awayTimeouts)}</td></tr><tr><td class="l">${esc(g.home)} timeouts</td><td>${toDots(sit.homeTimeouts)}</td></tr></table>
    ${d.drive&&d.drive.plays&&d.drive.plays.length?`<details class="drivebox"><summary>Drive plays (${d.drive.plays.length})</summary><ul>${d.drive.plays.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></details>`:''}</div>`;
}

/* ---------- game center (live + final) ---------- */
function setGc(t){GCTAB=t;drawDetail();}
function setPbp(f){PBPF=f;drawDetail();}
function setBox(s){BOXSIDE=s;drawDetail();}
const qName=q=>({1:'1st quarter',2:'2nd quarter',3:'3rd quarter',4:'4th quarter'})[q]||(q>4?'Overtime':'');
function teamByAbbr(ab,A,H,g){ return ab===A.abbr?g.away:ab===H.abbr?g.home:null; }
function lineScore(A,H,g,aSc,hSc){
  const al=A.lines||[], hl=H.lines||[]; const n=Math.max(al.length,hl.length,4);
  const hd=[...Array(n)].map((_,i)=>`<th>${i<4?i+1:'OT'}</th>`).join('');
  const rw=(t,ab,arr,sc)=>`<tr><td class="l"><span class="opp">${logo(t)}<b>${esc(ab||t)}</b></span></td>${[...Array(n)].map((_,i)=>`<td>${arr[i]!=null?arr[i]:''}</td>`).join('')}<td><b>${sc}</b></td></tr>`;
  return `<div style="overflow-x:auto"><table class="lsc"><thead><tr><th class="l"></th>${hd}<th>T</th></tr></thead>${rw(g.away,A.abbr,al,aSc)}${rw(g.home,H.abbr,hl,hSc)}</table></div>`;
}
function boxTab(d,g){
  const sides=d.box||[]; if(!sides.length) return '<div class="muted gcempty">Player stats will show up once the game is underway.</div>';
  const side=BOXSIDE==='h'?(sides.find(s=>s.teamId===d.home.id)||sides[1]):(sides.find(s=>s.teamId===d.away.id)||sides[0]); if(!side) return '';
  const t=BOXSIDE==='h'?g.home:g.away;
  return `<div class="seg"><button class="${BOXSIDE==='a'?'on':''}" onclick="setBox('a')">${logo(g.away)} ${esc(g.away)}</button><button class="${BOXSIDE==='h'?'on':''}" onclick="setBox('h')">${logo(g.home)} ${esc(g.home)}</button></div>`+
    side.cats.map(c=>`<div class="bxh">${logo(t)} ${esc(/^[A-Z]/.test(c.label)&&c.label.indexOf(' ')>0?c.label:esc(t)+' '+c.label)}</div>
      <div class="bxwrap"><table class="bx"><thead><tr><th class="l"></th>${c.labels.map(l=>`<th>${esc(l)}</th>`).join('')}</tr></thead><tbody>
      ${c.rows.map(r=>`<tr><td class="l"><b>${esc(r.name)}</b>${r.jersey?` <span class="muted">#${esc(r.jersey)}</span>`:''}</td>${r.stats.map(s=>`<td>${esc(s)}</td>`).join('')}</tr>`).join('')}
      ${c.totals&&c.totals.length&&c.totals.some(x=>x!=='')?`<tr class="tot"><td class="l">TEAM</td>${c.totals.map(s=>`<td>${esc(s)}</td>`).join('')}</tr>`:''}</tbody></table></div>`).join('');
}
function playRow(p,A,H,g){ const t=teamByAbbr(p.team,A,H,g);
  return `<div class="kp">${t?logo(t):'<span class="logo"></span>'}<div class="kpt"><div class="muted">${p.q?(p.q>4?'OT':'Q'+p.q):''} ${esc(p.clock||'')}${p.type?' · '+esc(p.type):''}</div>${esc(p.text)}</div><div class="kps">${p.away!=null?p.away+'–'+p.home:''}</div></div>`; }
function pbpTab(d,A,H,g){
  const seg=`<div class="seg"><button class="${PBPF==='all'?'on':''}" onclick="setPbp('all')">All plays</button><button class="${PBPF==='scoring'?'on':''}" onclick="setPbp('scoring')">Scoring plays</button><button class="${PBPF==='key'?'on':''}" onclick="setPbp('key')">Key plays</button></div>`;
  if(PBPF==='scoring'){ const s=(d.scoring||[]); return seg+(s.length?s.map(p=>playRow({...p,type:''},A,H,g)).join(''):'<div class="muted gcempty">No scoring yet.</div>'); }
  if(PBPF==='key'){ const k=(d.keyPlays||[]); return seg+(k.length?k.map(p=>playRow(p,A,H,g)).join(''):'<div class="muted gcempty">No key plays yet.</div>'); }
  let drives=(d.pbp||[]).slice(); if(!drives.length) return seg+'<div class="muted gcempty">Plays will show up once the game starts.</div>';
  const live=d.state==='in'; if(live) drives.reverse();   // newest drive first while the game is on
  let lastQ=null, out='';
  drives.forEach((dr,i)=>{ if(dr.q!==lastQ){ out+=`<div class="pbq">${esc(qName(dr.q))}</div>`; lastQ=dr.q; }
    const t=teamByAbbr(dr.team,A,H,g), plays=live?dr.plays.slice().reverse():dr.plays;
    out+=`<details class="drv"${live&&i===0?' open':''}><summary>${t?logo(t):'<span class="logo"></span>'}<div class="drt"><b>${esc(dr.result||'Drive')}</b><div class="muted">${esc(dr.desc)}</div></div>
      <div class="dsc"><b>${dr.away!=null?dr.away:''}</b><b>${dr.home!=null?dr.home:''}</b><span>${esc(A.abbr)}</span><span>${esc(H.abbr)}</span></div><span class="chev">▾</span></summary>
      <ul>${plays.map(p=>`<li class="${p.scoring?'scr':''}"><span class="muted">${p.dd?esc(p.dd)+' · ':''}${esc(p.clock)}</span><br>${esc(p.text)}</li>`).join('')}</ul></details>`; });
  return seg+out;
}
function statsTab(d,g){
  const s=d.teamStats||[]; if(!s.length) return '<div class="muted gcempty">Team stats will show up once the game is underway.</div>';
  return `<table class="tstat"><thead><tr><th class="l"></th><th>${logo(g.away)}</th><th>${logo(g.home)}</th></tr></thead><tbody>${s.map(r=>`<tr><td class="l">${esc(r.label)}</td><td>${esc(r.a)}</td><td>${esc(r.h)}</td></tr>`).join('')}</tbody></table>`;
}
const OUT_RE=new RegExp('out|ir|injured|doubtful','i');
function isOutStatus(s){ return OUT_RE.test(String(s||'')); }
function leadersHTML(d,A,H,g){
  if(!(d.leaderPairs&&d.leaderPairs.length)) return '';
    const who=(p,side)=>{ if(!p) return `<div class="lside ${side}"><div class="muted">—</div></div>`;
      const pic=p.headshot?`<img class="hs" src="${esc(p.headshot)}" alt="">`:`<div class="hs"></div>`;
      const top=side==='a'?`${pic}<span class="lv">${esc(p.value)}</span>`:`<span class="lv">${esc(p.value)}</span>${pic}`;
      return `<div class="lside ${side}"><div class="ltop">${top}</div>
        <div class="ln"><b>${esc(p.name)}</b> <span class="muted">${esc(p.pos)}</span>${isOutStatus(p.injured)?' <span class="inj">'+esc(p.injured==='Injured Reserve'?'IR':p.injured)+'</span>':''}</div>
        <div class="ld2 muted">${esc(p.detail)}</div></div>`; };
    return `<div class="ldblock"><div class="pvh">${esc(d.leadersTitle||'Leaders')}</div>
      <div class="lhead"><span>${logo(g.away)} <b>${esc(A.abbr||g.away)}</b></span><span><b>${esc(H.abbr||g.home)}</b> ${logo(g.home)}</span></div>`+
      d.leaderPairs.map(r=>`<div class="lrow">${who(r.away,'a')}<div class="lcat">${esc(r.label)}</div>${who(r.home,'h')}</div>`).join('')+'</div>';
}
function predictorHTML(d,g){
  const p=d.predictor; if(!p) return '';
  const pa=Math.max(0,Math.min(100,Number(p.away)||0)), ph=Math.max(0,Math.min(100,Number(p.home)||0)), C=2*Math.PI*54;
  const ca=teamColor(g.away), ch=teamColor(g.home);
  return `<div class="pvh">Matchup predictor</div><div class="pred"><div class="pp l"><b>${pa.toFixed(1)}%</b><span>${esc(g.away)}</span></div>
    <svg viewBox="0 0 140 140" class="donut"><circle cx="70" cy="70" r="54" fill="none" stroke="var(--line)" stroke-width="14"/>
      <circle cx="70" cy="70" r="54" fill="none" stroke="${ch}" stroke-width="14" stroke-dasharray="${C*ph/100} ${C}" transform="rotate(-90 70 70)"/>
      <circle cx="70" cy="70" r="54" fill="none" stroke="${ca}" stroke-width="14" stroke-dasharray="${C*pa/100} ${C}" transform="rotate(${-90+360*ph/100} 70 70)"/>
      <line x1="70" y1="40" x2="70" y2="100" stroke="var(--line)" stroke-dasharray="2 3"/></svg>
    <div class="dlogos">${logo(g.away)}${logo(g.home)}</div><div class="pp r"><b>${ph.toFixed(1)}%</b><span>${esc(g.home)}</span></div></div>
    <div class="muted" style="font-size:12px;text-align:center">According to ESPN Analytics</div>`;
}
function injuriesHTML(d,g){
  const t=d.injuries||[]; if(!t.length) return '';
  const RED=new RegExp('out|ir|reserve|doubtful','i'), ORANGE=new RegExp('question','i');
  const dot=function(s){ return RED.test(s)?'#d64545':(ORANGE.test(s)?'#f59e0b':'#3fa34d'); };
  const sideTeam=x=>x.teamId===d.away.id?g.away:x.teamId===d.home.id?g.home:x.team;
  return `<div class="pvh">Injury report</div>`+t.map(x=>`<div class="injt">${logo(sideTeam(x))}<b>${esc(x.team||sideTeam(x))}</b></div>
    <table class="injtbl"><thead><tr><th class="l">Name</th><th class="l">Status</th><th>Est. return</th></tr></thead><tbody>${x.list.map(i=>`<tr>
      <td class="l"><span class="injn">${i.headshot?`<img src="${esc(i.headshot)}" alt="">`:'<span class="hsx"></span>'}<span><b>${esc(i.name)}</b><br><span class="muted">${esc(i.pos)}</span></span></span></td>
      <td class="l"><b><i class="sdot" style="background:${dot(i.status)}"></i>${esc(i.status)}</b><br><span class="muted">${esc(i.part)}</span></td><td>${esc(i.ret||'—')}</td></tr>`).join('')}</tbody></table>`).join('');
}
function paraHTML(p){ return p.indexOf('## ')===0 ? '<h4>'+esc(p.slice(3))+'</h4>' : '<p>'+esc(p)+'</p>'; }
function articleHTML(r){
  // The ESPN player markup comes from the server (v.embedHtml) — keeping it out of this file avoids
  // Google's page server altering it, which previously broke the whole app.
  const VT='vid'+'eo', v=r.video;
  let media='';
  if(v&&v.url) media='<'+VT+' class="rcv" controls playsinline preload="none"'+(v.poster?' poster="'+esc(v.poster)+'"':'')+' src="'+esc(v.url)+'"></'+VT+'>'+(v.title?'<div class="rcvt">'+esc(v.title)+'</div>':'');
  else if(v&&v.embedHtml) media='<div class="rcvf">'+v.embedHtml+'</div>'+(v.title?'<div class="rcvt">'+esc(v.title)+'</div>':'');
  else if(v&&v.web) media='<a class="rcvl" href="'+esc(v.web)+'" target="_blank" rel="noopener">'+(v.poster?'<img src="'+esc(v.poster)+'" alt="">':'')+'<span>▶ '+esc(v.title||'Watch on ESPN')+'</span></a>';
  else if(r.image) media='<img class="rci" src="'+esc(r.image)+'" alt="">';
  return {media, text:`${r.headline?`<h2 class="rch">${esc(r.headline)}</h2>`:''}${r.byline?`<div class="muted" style="font-size:12px;margin:-4px 0 8px">${esc(r.byline)}</div>`:''}
    <div class="rcb">${(r.paragraphs||[]).map(paraHTML).join('')}</div>${r.link?`<a href="${esc(r.link)}" target="_blank" rel="noopener" style="font-size:13px">Read on ESPN ›</a>`:''}`};
}
function previewTab(d,g){
  const a=d.preview?articleHTML(d.preview):null;
  const parts=[a?a.media:'', a?a.text:''].filter(Boolean);
  return parts.length?parts.join('<div class="pvsep"></div>'):'<div class="muted gcempty">ESPN usually posts the preview video and article a few days before kickoff.</div>';
}
function recapTab(d){
  const r=d.recap; if(!r) return '<div class="muted gcempty">The recap is usually posted shortly after the game ends.</div>';
  const a=articleHTML(r); return a.media+a.text;
}
function gameCenter(A,H,sit,g,d,aSc,hSc){
  const live=d.state==='in', pre=d.state!=='in'&&d.state!=='post';
  const tabs=[];
  if(pre) tabs.push(['gc','Gamecast'],['preview','Preview']);
  else { if(d.state==='post'&&d.recap) tabs.push(['recap','Recap']); tabs.push(['gc','Gamecast'],['box','Box score'],['pbp','Play-by-play'],['stats','Team stats']); }
  if(!GCTAB||!tabs.find(t=>t[0]===GCTAB)) GCTAB=tabs[0][0];
  const lead=leadersHTML(d,A,H,g);
  const gcParts=[live?gamecast(A,H,sitFor(g,d),g,d):'', lead, pre?predictorHTML(d,g):'', pre?injuriesHTML(d,g):''].filter(Boolean);
  const gcBody=gcParts.join('<div class="pvsep"></div>')||'<div class="muted gcempty">Gamecast details will show up closer to kickoff.</div>';
  const body=GCTAB==='gc'?gcBody:GCTAB==='preview'?previewTab(d,g):GCTAB==='box'?boxTab(d,g):GCTAB==='pbp'?pbpTab(d,A,H,g):GCTAB==='stats'?statsTab(d,g):recapTab(d);
  const inner=`${pre?'':lineScore(A,H,g,aSc,hSc)}<div class="gctabs">${tabs.map(([k,l])=>`<button class="${GCTAB===k?'on':''}" onclick="setGc('${k}')">${l}</button>`).join('')}</div><div class="gcbody">${body}</div>`;
  if(live) return `<div class="sec"><h3>Live</h3>${inner}</div>`;
  return `<details class="sec gcbox" ${GCOPEN?'open':''} ontoggle="GCOPEN=this.open"><summary><h3>Game center</h3><span class="chev">▶</span></summary>${inner}</details>`;
}
function drawDetail(){
  if(GI==null) return; const g=D.games[GI], d=GD||{}, fin=g.status==='Final';
  const A=d.away||{}, H=d.home||{};
  document.getElementById('mtitle').textContent=`Week ${g.week}`;
  const aSc=A.score!=null&&A.score!==''?A.score:g.as, hSc=H.score!=null&&H.score!==''?H.score:g.hs;
  const sit=d.situation||null, possId=sit&&sit.possession;
  const tm=(t,info,sc,side)=>`<div class="tm${possId&&info.id===possId?' pos':''}">${info.logo?`<img src="${esc(info.logo)}" alt="">`:logo(t)}
      <div class="nm">${esc(t)}</div><div class="rc">${esc(info.record||(D.records||{})[t]||'')}</div></div>`;
  let h=`<div class="sec"><div class="sb">${tm(g.away,A,aSc,'a')}<div><span class="sc">${aSc===''?'–':aSc}</span> <span class="muted">–</span> <span class="sc">${hSc===''?'–':hSc}</span></div>${tm(g.home,H,hSc,'h')}</div>
     <div class="sub">${esc(d.detail||g.status)}${d.venue?' · '+esc(d.venue):''}${d.broadcast?' · '+esc(d.broadcast):''}</div></div>`;
  // spread
  const fav=g.spread!==''?(g.dog===g.home?g.away:g.home):null;
  h+=`<div class="sec"><h3>Against the spread</h3><table class="atstbl"><tr><td class="l" title="Locked line">${DKLOCK}</td><td>${fav?`<span class="dkfav">${logo(fav)}${esc((D.abbrs||{})[fav]||fav)} −${g.spread}</span>`:'—'}</td></tr>
     ${adjOf(g,g.away)!==''?`<tr><td class="l">Adjusted score</td><td>${esc(g.away)} ${adjOf(g,g.away)} – ${adjOf(g,g.home)} ${esc(g.home)}</td></tr>`:''}
     ${g.winner?`<tr><td class="l">${fin?'Covered':'Covering now'}</td><td><b>${esc(g.winner)}</b></td></tr>`:''}
     ${dkText(g)?`<tr><td class="l" title="${isStarted(g)?'DraftKings line at close':'Current DraftKings line'}"><span class="dknow">${DK_IMG}${isStarted(g)?'close':'now'}</span></td><td>${dkText(g).replace(/^<span class="dknow">.*?<\/span> /,'')}</td></tr>`:''}</table></div>`;
  if(d.error) h+=`<div class="sec muted">Couldn’t load live details: ${esc(d.error)}</div>`;
  else if(!GD) h+=`<div class="sec">${spinner('Loading game details…',1)}</div>`;
  // game center: gamecast · box score · play-by-play · team stats · recap (stays here after the game)
  if(GD&&!d.error) h+=gameCenter(A,H,sit,g,d,aSc,hSc);
  h+=historySection(g);
  // news
  h+=`<details class="sec newsbox" ${NEWSOPEN?'open':''} ontoggle="NEWSOPEN=this.open"><summary><h3>News</h3><span class="chev">▶</span></summary>${d.news&&d.news.length?newsList(d.news):(GD&&!d.error?'<div class="muted" style="font-size:13px">No game articles yet.</div>':'')}
     <div class="acts" style="margin-top:8px"><a href="#" onclick="teamNews('a');return false;">📰 ${esc(g.away)}</a><a href="#" onclick="teamNews('h');return false;">📰 ${esc(g.home)}</a></div>
     <div id="tnews">${TN?TN:''}</div></details>`;
  // who picked
  const grp=pickGroups(g); const chips=(arr,team)=>arr.map(n=>`<span class="chip${fin&&g.winner===team?' ok':''}">${esc(n)}</span>`).join('')||'<span class="chip">—</span>';
  if(!picksVisible(g)) h+=`<div class="sec"><h3>Who picked</h3><div class="muted" style="font-size:13px"><svg class="lockic" viewBox="0 0 11 12" aria-hidden="true"><rect x="1" y="5" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M3 5V3.5a2.5 2.5 0 0 1 5 0V5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Picks are revealed when this game kicks off.</div></div>`;
  else h+=`<div class="sec"><h3>Who picked</h3>${splitBar(g,grp)}<div class="who" style="border:0;padding:0"><div class="lbl">${esc(g.away)}</div>${chips(grp.a,g.away)}
     <div class="lbl">${esc(g.home)}</div>${chips(grp.h,g.home)}${grp.p.length?`<div class="lbl">Push</div>${chips(grp.p,'Push')}`:''}
     ${grp.n.length?`<div class="lbl">No pick</div>${grp.n.map(n=>`<span class="chip">${esc(n)}</span>`).join('')}`:''}</div></div>`;
  document.getElementById('mbody').innerHTML=h;
}

const FLAGS={'england':'gb-eng','united kingdom':'gb','uk':'gb','scotland':'gb-sct','wales':'gb-wls','ireland':'ie','germany':'de','brazil':'br','spain':'es',
  'mexico':'mx','france':'fr','australia':'au','italy':'it','canada':'ca','netherlands':'nl','japan':'jp'};
function isIntl(ev){const c=String(ev.country||'').toLowerCase(); return c&&!['usa','us','united states','united states of america'].includes(c);}
function flagBadge(country){const code=FLAGS[String(country).toLowerCase()]; return code?`<span class="flag" title="${esc(country)}"><img src="https://flagcdn.com/w80/${code}.png" alt="${esc(country)}"></span>`:`<span class="pill" style="margin-left:6px">${esc(country)}</span>`;}
function byesFor(w){ const play={}; D.games.filter(g=>g.week===w).forEach(g=>{play[g.away]=1;play[g.home]=1;});
  return Object.keys(D.logos||{}).filter(t=>!play[t]).sort(); }
function byeLine(w){ const b=byesFor(w); return `<div class="sec byeline" style="font-size:13px"><b>Bye week:</b> ${b.length?b.map(t=>`${logo(t)} ${esc((D.abbrs||{})[t]||t)}`).join(' · '):'<span class="muted">No teams with a bye</span>'}</div>`; }
function lineFromSheet(g){   // e.g. "CHI -3" from the stored home-team line (used once ESPN stops showing odds)
  if(!g||g.line==null) return ''; const ab=t=>(D.abbrs||{})[t]||t;
  return g.line===0?'PK':(g.line<0?ab(g.home)+' -'+Math.abs(g.line):ab(g.away)+' -'+Math.abs(g.line)); }
function homeWeek(){ const ws=D.weeks.filter(w=>D.games.some(g=>g.week===w&&g.status!=='Final')); return ws.length?ws[0]:D.weeks[D.weeks.length-1]; }
function bookiesFor(w){ return (D.bookies||[]).filter(b=>b.week===w); }
function bookieName(w){ const b=bookiesFor(w); return b.length?b[0].name:''; }
function etInfo(d){
  const p={}; new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',month:'numeric',day:'numeric',hour:'numeric',hour12:false}).formatToParts(d).forEach(x=>p[x.type]=x.value);
  return {wd:p.weekday,m:Number(p.month),d:Number(p.day),h:Number(p.hour)%24};
}
function slotOf(d){
  const e=etInfo(d), key=e.m+'/'+e.d;
  if(e.m===12&&e.d===25) return {key:key+'xmas',label:'Christmas Day'};
  if(e.wd==='Thu'&&e.m===11&&e.d>=22&&e.d<=28) return {key:key+'tg',label:'Thanksgiving'};
  if(e.wd==='Thu') return {key:key+'tnf',label:'Thursday Night Football'};
  if(e.wd==='Fri') return {key:key+'fri',label:(e.m===11&&e.d>=23&&e.d<=29)?'Black Friday':'Friday'};
  if(e.wd==='Sat') return {key:key+'sat',label:'Saturday'};
  if(e.wd==='Sun'){ if(e.h<12) return {key:key+'intl',label:'Sunday Morning (International)'};
    if(e.h<16) return {key:key+'early',label:'Sunday Early Games'};
    if(e.h<19) return {key:key+'late',label:'Sunday Late Games'};
    return {key:key+'snf',label:'Sunday Night Football'}; }
  if(e.wd==='Mon') return {key:key+'mnf',label:'Monday Night Football'};
  return {key:key+e.wd,label:e.wd+' Games'};
}
function fmtCD(ms){ if(ms<=0) return 'Kickoff!'; const s=Math.floor(ms/1000), d=Math.floor(s/86400), h=Math.floor(s%86400/3600), m=Math.floor(s%3600/60), x=s%60;
  return (d?d+'d ':'')+(d||h?h+'h ':'')+m+'m '+String(x).padStart(2,'0')+'s'; }
function tick(){ document.querySelectorAll('.cd[data-t]').forEach(el=>{ el.textContent=fmtCD(Number(el.dataset.t)-Date.now()); }); }
// Live scores: ESPN's live feed is newer than the sheet (which refreshes every minute or so), so while a game is
// on, its score and clock from ESPN are written onto the game itself. Every view (Home, List, Cards, Sheet,
// game details) reads from that one place, so they always agree.
function setLive(g,as,hs,state,detail){
  if(!g||g.status==='Final') return false;
  as=Number(as); hs=Number(hs); if(isNaN(as)||isNaN(hs)) return false;
  const st=state==='post'?'Final':(detail||g.status);
  if(g.as===as&&g.hs===hs&&g.status===st) return false;
  g.as=as; g.hs=hs; g.status=st; return true;
}
function overlayLive(w){ const evs=HS[w]; if(!Array.isArray(evs)||!D) return false; let ch=false;
  evs.forEach(ev=>{ if(ev.state!=='in'&&ev.state!=='post') return; const g=D.games.find(x=>x.week===w&&x.espnHome===ev.espnHome); if(setLive(g,ev.as,ev.hs,ev.state,ev.detail)) ch=true; });
  return ch; }
function liveWeeks(){ return D?[...new Set(D.games.filter(g=>isStarted(g)&&g.status!=='Final').map(g=>g.week))]:[]; }
function loadSchedule(w){
  if(D&&D.archived){ HS[w]=[]; return; }                 // past season: no ESPN schedule (Sheet order only)
  google.script.run.withSuccessHandler(j=>{HS[w]=JSON.parse(j); const ch=overlayLive(w); if(TAB==='home'||TAB==='pick'||(TAB==='week'&&(VIEW==='grid'||GORDER==='live'))||ch) render();})
    .withFailureHandler(e=>{HS[w]={error:e.message}; if(TAB==='home'||TAB==='pick') render();}).getWeekSchedule(w);
}
let BKOPEN={cur:false,next:false};
function toggleBk(k){ BKOPEN[k]=!BKOPEN[k]; render(); }
function contactCard(b,w,small){
  const digits=String(b.phone||'').replace(/[^0-9+]/g,''), k=small?'next':'cur', open=BKOPEN[k];
  return `<div class="sec bkcard${open?' open':''}"><div class="bk" onclick="toggleBk('${k}')" role="button" aria-expanded="${open}"><div class="star">★</div><div class="who2"><div class="muted" style="font-size:12px">${small?'Next week (Week '+w+')':'Week '+w+' bookie'}</div>
    <b>${esc((b.first||b.name)+' '+(b.last||''))}</b>${open?`<div class="muted" style="font-size:13px">${esc(b.phone)}${b.email?' · '+esc(b.email):''}</div>`:''}</div><span class="bkchev">${open?'▾':'▸'}</span></div>
    ${open?`<div class="acts">${digits?`<a href="tel:${esc(digits)}">📞 Call</a><a href="sms:${esc(digits)}">💬 Text</a>`:''}${b.email?`<a href="mailto:${esc(b.email)}">✉️ Email</a>`:''}</div>`:''}</div>`;
}
/* Home week: the open week, except a just-finished week stays up until Wednesday (winner banner from Tuesday on) */
let HOMEW=null;
function nextDay(date,dow){ const d=new Date(date); d.setHours(0,0,0,0); do{ d.setDate(d.getDate()+1); }while(d.getDay()!==dow); return d; }
function weekDone(w){ const gs=D.games.filter(g=>g.week===w); return gs.length>0&&gs.every(g=>g.status==='Final'); }
function lastKick(w){ const ev=HS[w]; if(!Array.isArray(ev)||!ev.length) return null; return new Date(Math.max(...ev.map(e=>new Date(e.date).getTime()))); }
function autoHomeWeek(){
  const open=homeWeek(), prev=open-1;
  if(weekDone(open)) return open;                                   // season finished: stay on the last week
  if(prev>=1&&weekDone(prev)){
    if(!HS[prev]){ loadSchedule(prev); return prev; }
    const lk=lastKick(prev); if(lk&&Date.now()<nextDay(lk,3).getTime()) return prev;   // before Wednesday
  }
  return open;
}
function winnerTime(w){ const lk=lastKick(w); return !!lk&&Date.now()>=nextDay(lk,2).getTime(); }   // from Tuesday on
// Below the winner: Hind Tit Club (red) and push results (blue), only when they happened that week
function weekRecap(w){
  let out='';
  const htc=D.players.filter(n=>D.picks.some(p=>p[0]===w&&p[1]===n)&&(D.wkPts[w+'|'+n]||0)<=3);
  if(htc.length) out+=`<div class="wkbox htcbox"><div class="wkbl">Hind Tit Club</div><div class="wkbn">${htc.map(esc).join('<br>')}</div><div class="muted" style="font-size:12px;margin-top:4px">−$5 and a shot 🥃 each</div></div>`;
  const hits=[], misses=[];
  D.games.filter(g=>g.week===w&&g.status==='Final').forEach(g=>{
    const pm=D.pickMap[w+'|'+g.game]||{}, short=`${esc((D.abbrs||{})[g.away]||g.away)} @ ${esc((D.abbrs||{})[g.home]||g.home)}`;
    Object.keys(pm).forEach(n=>{ if(pm[n]!=='Push'||isGuest(n)) return; (g.winner==='Push'?hits:misses).push({n,short}); });
  });
  const toilet=D.players.map(n=>({n,m:missedPicks(n,w)})).filter(x=>x.m.length);
  if(toilet.length){
    const ab=t=>esc((D.abbrs||{})[t]||t), what=m=>m.length<=2?m.map(g=>`${ab(g.away)} @ ${ab(g.home)}`).join(', '):`${m.length} picks`;
    out+=`<div class="wkbox toiletbox"><div class="wkbl">🚽 Toilet Shot</div>${toilet.map(x=>`<div class="pushrow"><span class="pico">🚽</span><b>${esc(x.n)}</b><span class="muted">missed ${what(x.m)}</span></div>`).join('')}</div>`;
  }
  if(hits.length||misses.length){
    const row=(r,icon)=>`<div class="pushrow"><span class="pico">${icon}</span><b>${esc(r.n)}</b><span class="muted">${r.short}</span></div>`;
    out+=`<div class="wkbox pushbox"><div class="wkbl">Pushes</div>${hits.map(r=>row(r,'✅')).join('')}${misses.map(r=>row(r,'🥃')).join('')}</div>`;
  }
  return out;                                            // league only — no Friends & Family box on Home
}
function guestRecap(w){                                 // Friends & Family box under the league's recap
  if(!hasGuests()) return ''; const gw=guestWeek(w); if(!gw.players.length) return '';
  const who=gw.winner||gw.leader, pts=who?(D.wkPts[w+'|'+who]||0):0;
  const htc=gw.final?gw.players.filter(n=>(D.wkPts[w+'|'+n]||0)<=3):[];
  const toil=gw.players.filter(n=>missedPicks(n,w).length);
  const shots=[]; D.games.filter(g=>g.week===w&&g.status==='Final').forEach(g=>{ const pm=D.pickMap[w+'|'+g.game]||{};
    gw.players.forEach(n=>{ if(pm[n]==='Push') shots.push((g.winner==='Push'?'✅ ':'🥃 ')+esc(n)); }); });
  return `<div class="wkbox gbox"><div class="wkbl">Friends &amp; Family</div>
    ${who?`<div class="wkbn">${gw.final?'🏆 ':'Leading: '}${esc(who)} <span class="muted" style="font-size:13px">· ${pts} pt${pts===1?'':'s'}${gw.final?' · +$85':''}</span></div>`:''}
    ${htc.length?`<div class="pushrow"><span class="pico">🔻</span><b>HTC</b><span class="muted">${htc.map(esc).join(', ')}</span></div>`:''}
    ${toil.length?`<div class="pushrow"><span class="pico">🚽</span><b>Toilet</b><span class="muted">${toil.map(esc).join(', ')}</span></div>`:''}
    ${shots.length?`<div class="pushrow"><span class="pico">🎯</span><b>Pushes</b><span class="muted">${shots.join(', ')}</span></div>`:''}
    <div class="muted" style="font-size:12px;margin-top:4px">${gw.players.length} guest${gw.players.length===1?'':'s'} played · bragging rights only</div></div>`;
}
// Swipe the Home tab left/right to change weeks. The page follows your finger and the neighbouring week slides in
// alongside it; past the trigger point (or with a quick flick) it finishes the slide on its own, otherwise it springs back.
function homeHTMLFor(w){ const keep=HOMEW, fn=window.loadSchedule; let html='';
  window.loadSchedule=x=>{ if(!HS[x]) fn(x); };                      // fetching is fine; just don't re-render mid-swipe
  try{ HOMEW=w; html=renderHome(); }finally{ HOMEW=keep; window.loadSchedule=fn; }
  return html; }
const WVIEWS=['games','cards','grid','board'];          // Week tab views, in button order
function weekViewHTMLFor(v){ const keep=VIEW; let html=''; try{ VIEW=v; html=renderWeek(); }finally{ VIEW=keep; } return html; }
// what a sideways swipe does on each tab: Home changes weeks, Week changes List / Cards / Sheet / Scores
function swipeCfg(){
  if(TAB==='home') return { target:dir=>{ const n=(HOMEW||autoHomeWeek())+(dir<0?1:-1), mx=D.weeks[D.weeks.length-1]||18; return n>=1&&n<=mx?n:null; },
    html:homeHTMLFor, commit:n=>setHomeWeek(n===autoHomeWeek()?null:n) };
  if(TAB==='week') return { target:dir=>{ const i=WVIEWS.indexOf(VIEW)+(dir<0?1:-1); return i>=0&&i<WVIEWS.length?WVIEWS[i]:null; },
    html:weekViewHTMLFor, commit:v=>{ GSELOPEN=false; GFOPEN=false; setView(v); } };
  return null;
}
(function(){
  let st=null;   // {x0,y0,t0,mode,dx,dir,next,peek,cfg}
  const sc=()=>document.getElementById('scroller'), app=()=>document.getElementById('app');
  function makePeek(next){
    const s=sc(), p=document.createElement('main'); p.className='peekpane';
    p.style.top=s.scrollTop+'px'; p.style.height=s.clientHeight+'px';
    p.innerHTML=st.cfg.html(next); s.appendChild(p); return p;
  }
  function place(dx,anim){
    const W=sc().clientWidth, a=app(), tr=anim?'transform .26s cubic-bezier(.2,.7,.3,1)':'none';
    a.style.transition=tr; a.style.transform=`translateX(${dx}px)`;
    if(st&&st.peek){ st.peek.style.transition=tr; st.peek.style.transform=`translateX(${dx+(st.dir<0?W:-W)}px)`; }
  }
  function cleanup(){ const a=app(); a.style.transition='none'; a.style.transform=''; if(st&&st.peek) st.peek.remove(); st=null; SWIPING=false; if(RENDER_PENDING){ RENDER_PENDING=false; render(); } }
  document.addEventListener('touchstart',e=>{
    if(st&&st.anim) return;
    st=null; const cfg=D&&swipeCfg(); if(!cfg||e.touches.length!==1) return;
    const t=e.target; if(!t.closest||!t.closest('#scroller')||t.closest('input,textarea,select,.modal,.gridwrap,.gselpanel,.tblwrap')) return;   // tables scroll sideways themselves
    st={x0:e.touches[0].clientX,y0:e.touches[0].clientY,t0:Date.now(),mode:null,dx:0,cfg};
  },{passive:true});
  document.addEventListener('touchmove',e=>{
    if(!st||st.anim) return;
    const dx=e.touches[0].clientX-st.x0, dy=e.touches[0].clientY-st.y0;
    if(!st.mode){ if(Math.abs(dx)<8&&Math.abs(dy)<8) return; st.mode=Math.abs(dx)>Math.abs(dy)*1.2?'x':'y'; }
    if(st.mode!=='x') return;
    SWIPING=true;
    if(e.cancelable) e.preventDefault();                               // don't scroll the page while swiping sideways
    const dir=dx<0?-1:1;
    if(st.dir!==dir){ if(st.peek) st.peek.remove(); st.dir=dir; st.next=st.cfg.target(dir); st.peek=st.next!=null?makePeek(st.next):null; }
    st.dx=st.peek?dx:dx*0.25;                                          // rubber-band at Week 1 / Week 18
    place(st.dx,false);
  },{passive:false});
  document.addEventListener('touchend',()=>{
    if(!st||st.mode!=='x'||st.anim){ if(st&&!st.anim) st=null; return; }
    const W=sc().clientWidth, v=Math.abs(st.dx)/Math.max(1,Date.now()-st.t0);
    const go=st.peek&&(Math.abs(st.dx)>W*0.3||(v>0.5&&Math.abs(st.dx)>40));
    st.anim=true;
    if(go){
      place(st.dir<0?-W:W,true);
      const s=st, done=()=>{ const n=s.next, cfg=s.cfg; cleanup(); cfg.commit(n); };
      setTimeout(done,270);
    } else { place(0,true); setTimeout(cleanup,270); }
  },{passive:true});
})();
function setHomeWeek(w){ HOMEW=w; render(); const sc=document.getElementById('scroller'); if(sc) sc.scrollTop=0; }
function renderHome(){
  const auto=autoHomeWeek(), w=HOMEW||auto; let h='';
  const maxW=D.weeks[D.weeks.length-1]||18;
  h+=`<div class="hwnav"><button ${w<=1?'disabled':''} onclick="setHomeWeek(${w-1})">‹ Week ${Math.max(1,w-1)}</button>
    <button class="${HOMEW==null||HOMEW===auto?'on':''}" onclick="setHomeWeek(null)">This week</button>
    <button ${w>=maxW?'disabled':''} onclick="setHomeWeek(${w+1})">Week ${Math.min(maxW,w+1)} ›</button></div>`;
  const wn=String((D.winners||[])[w-1]||'').trim();
  const recap=weekDone(w)&&(HOMEW!=null&&HOMEW!==auto||winnerTime(w));
  if(recap&&wn) h+=`<div class="wkwin"><div class="wkwl">Week ${w} Winner</div><div class="wkwn">${esc(wn)}</div></div>`;
  if(recap) h+=weekRecap(w);
  const bs=bookiesFor(w);
  if(bs.length) h+=bs.map(b=>contactCard(b,w,false)).join('')+(bs.length>1?'<div class="sec moved">More than one bookie is assigned to this week — check the Bookies tab.</div>':'');
  else h+=`<div class="sec muted">No bookie assigned for Week ${w} — check the Bookies tab.</div>`;
  const sched=HS[w];
  if(!sched){ loadSchedule(w); h+=`<div class="sec">${spinner('Loading kickoff times…',1)}</div>`; }
  else if(sched.error){ h+=`<div class="sec muted">Couldn’t load kickoff times: ${esc(sched.error)}</div>`; }
  else{
    const groups=[], byKey={};
    if(GORDER==='live'){
      sched.slice().sort((a,b)=>new Date(a.date)-new Date(b.date)).forEach(ev=>{ const d=new Date(ev.date), s=slotOf(d);
        if(!byKey[s.key]){byKey[s.key]={label:s.label,start:d,evs:[]};groups.push(byKey[s.key]);} byKey[s.key].evs.push(ev); });
    } else {
      // sheet order: games in the order on the pick sheet, with back-to-back games in the same time slot grouped together
      const idx=ev=>{ const g=D.games.find(x=>x.week===w&&x.espnHome===ev.espnHome); return g?sheetIdx(g):1e9; };
      let last=null;
      sched.slice().sort((a,b)=>idx(a)-idx(b)||new Date(a.date)-new Date(b.date)).forEach(ev=>{ const d=new Date(ev.date), s=slotOf(d);
        if(!last||last.key!==s.key){ last={key:s.key,label:s.label,start:d,evs:[]}; groups.push(last); }
        last.evs.push(ev); if(d<last.start) last.start=d; });
    }
    h+=`<div class="sub" style="text-align:left;margin-top:12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span><b>Week ${w} kickoffs</b> · times shown in your time zone</span>${orderChip()}</div>`;
    groups.forEach(gp=>{
      const live=gp.evs.some(e=>e.state==='in'), done=gp.evs.every(e=>e.state==='post');
      const right=done?'<div class="cd done">Final</div>':live?'<div class="cd live">LIVE</div>':`<div class="cd" data-t="${gp.start.getTime()}">${fmtCD(gp.start-Date.now())}</div>`;
      const intl=[...new Set(gp.evs.filter(isIntl).map(e=>e.country))];
      const where=intl.length?' · '+gp.evs.filter(isIntl).map(e=>e.city).filter((v,i,a)=>v&&a.indexOf(v)===i).join(' / '):'';
      h+=`<div class="slot"><div class="sh"><div><b>${esc(gp.label)}</b>${intl.map(flagBadge).join('')}<div class="when">${gp.start.toLocaleString([], {weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})} · ${gp.evs.length} game${gp.evs.length>1?'s':''}${esc(where)}</div></div>${right}</div>`+
        gp.evs.map(ev=>{ const g=D.games.find(x=>x.week===w&&x.espnHome===ev.espnHome); const aw=g?g.away:ev.espnAway, hm=g?g.home:ev.espnHome;
          const fav=g&&g.spread!==''?(g.dog===g.home?g.away:g.home):null;
          const lockA=fav&&fav===aw?'−'+g.spread:'', lockH=fav&&fav===hm?'−'+g.spread:'';
          const showSc=ev.state!=='pre';
          const cov=t=>g&&g.status==='Final'&&g.winner===t;
          // in progress: team ahead against the spread, from this screen's live scores
          const lc=t=>{ if(!g||ev.state!=='in'||g.spread===''||ev.as==null||ev.hs==null||ev.as===''||ev.hs==='') return false;
            const adj=(tm,sc)=>tm===g.dog?Number(sc):Number(sc)-Number(g.spread), a=adj(aw,ev.as), b=adj(hm,ev.hs);
            return t===aw?a>b:b>a; };
          const tr=(t,sc,ln)=>`<div class="tr${cov(t)?' cover':lc(t)?' livecov':''}" style="${cov(t)?'background:var(--green);color:var(--greenInk);border-radius:6px;padding:2px 4px':lc(t)?'background:var(--blue);color:var(--blueInk);border-radius:6px;padding:2px 4px':''}">${logo(t)}<span class="nm">${esc(t)} <span class="rec">(${esc((D.records||{})[t]||'')})</span></span><span class="sc">${showSc&&sc!=null&&sc!==''?sc:''}</span></div>`;
          const kick=ev.state==='pre'?new Date(ev.date).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+(ev.tv?' · '+ev.tv:''):(ev.state==='in'?`<span class="moved">${esc(ev.detail)}</span>`:'Final');
          const place=[ev.venue,[ev.city,ev.st].filter(Boolean).join(', ')+(isIntl(ev)&&ev.country?(ev.city?', ':'')+ev.country:'')].filter(Boolean).join(' · ');
          const wx=ev.indoor?'🏟️ Indoors':(ev.weather&&(ev.weather.temp!=null||ev.weather.text)?`🌤️ ${ev.weather.temp!=null?ev.weather.temp+'° ':''}${esc(ev.weather.text||'')}`:'');
          const favAbbr=fav?(fav===aw?(ev.aAbbr||fav):(ev.hAbbr||fav)):'';
          const moved=!!(g&&dkText(g).indexOf('class="moved"')>=0);
          return `<div class="hg" ${g?`onclick="openGame(${D.games.indexOf(g)})"`:''}>
            <div class="kick">${kick}</div>
            <div class="hbox"><div class="teams">${tr(aw,ev.as,lockA)}${tr(hm,ev.hs,lockH)}</div>
              <table class="mt"><tr><th title="Locked line" aria-label="Locked line"><img class="dklogo" src="https://www.google.com/s2/favicons?domain=draftkings.com&sz=64" alt="" onerror="this.remove()"> <svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px"><rect x="1" y="5" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M3 5V3.5a2.5 2.5 0 0 1 5 0V5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></th><th title="DraftKings" aria-label="DraftKings"><img class="dklogo" src="https://www.google.com/s2/favicons?domain=draftkings.com&sz=64" alt="DK" onerror="this.replaceWith(document.createTextNode('DK'))"></th><th>O/U</th></tr>
              <tr><td>${fav?esc(favAbbr)+' −'+g.spread:'—'}</td><td class="${moved?'moved':''}">${ev.line?esc(ev.line):(lineFromSheet(g)?esc(lineFromSheet(g)):'—')}</td><td>${ev.ou!=null?ev.ou:'—'}</td></tr></table></div>
            <div class="info">${place?`<span>📍 ${esc(place)}</span>`:''}${wx?`<span>${wx}</span>`:''}</div></div>`; }).join('')+'</div>';
    });
  }
  h+=byeLine(w);
  const nb=bookiesFor(w+1); if(nb.length) h+=contactCard(nb[0],w+1,true);
  h+=`<div class="foot">Scores refreshed ${esc(D.refreshed)}</div>`;
  [w-1,w+1].forEach(x=>{ if(x>=1&&x<=maxW&&!HS[x]&&!PREF[x]){ PREF[x]=1; setTimeout(()=>loadSchedule(x),400); } });   // so a swipe shows the neighbouring week right away
  return h;
}
const PREF={};
setInterval(()=>{ if(TAB==='home') tick(); },1000);

/* ---------- Picks entry ---------- */
let ME=null, MYPIN='', SEL={}, ORIG={}, ORIGTB='', SELWK=null, TBIN='', PMSG='', MYLOADED=false, NEEDPIN=false;
function retryPin(){ const p=(document.getElementById('pinRetry').value||'').trim(); if(!p) return; MYPIN=p; NEEDPIN=false; PMSG='';
  try{localStorage.setItem('pickemPin',p);}catch(e){} syncLogin(); SELWK=null; render(); }
try{ ME=localStorage.getItem('pickemMe'); MYPIN=localStorage.getItem('pickemPin')||''; }catch(e){}
function pushSVG(){return `<span class="pushicon" role="img" aria-label="Push"></span>`;}
function pickWeek(){ return homeWeek(); }
function teamColor(t){ let c=String((D.colors||{})[t]||'').trim(); if(!c) return '#2e7d32'; if(c[0]!=='#') c='#'+c; return c; }
function inkOn(hex){ const m=hex.replace('#',''); if(m.length<6) return '#fff'; const r=parseInt(m.slice(0,2),16)/255,g=parseInt(m.slice(2,4),16)/255,b=parseInt(m.slice(4,6),16)/255;
  const lin=v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4); const L=0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b); return L>0.4?'#111418':'#ffffff'; }
function myPin(){ if(isGuest(ME)) return true; const b=(D.bookies||[]).find(x=>x.name===ME); return !!(b&&b.pinRequired); }
function setMe(){ const n=document.getElementById('meSel').value, p=(document.getElementById('mePin')||{}).value||'';
  if(!n) return; ME=n; MYPIN=p; try{localStorage.setItem('pickemMe',n);localStorage.setItem('pickemPin',p);}catch(e){} syncLogin(); SEL={}; SELWK=null; render(); }
function switchMe(){ NEEDPIN=false; PMSG=''; MYPIN=''; try{localStorage.removeItem('pickemPin');}catch(e){} ME=null; SEL={}; SELWK=null; try{localStorage.removeItem('pickemMe');}catch(e){} syncLogin(); render(); }
function choose(gi,val){ const g=D.games[gi]; SEL[g.game]=SEL[g.game]===val?undefined:val; PMSG=''; render(); }
function changedGames(w){ return D.games.filter(g=>g.week===w&&(SEL[g.game]||'')!==(ORIG[g.game]||'')); }
function gameLocked(g,sched){ if(g.status&&g.status!=='Not started'&&g.status!=='Not found') return true;
  const ev=(sched||[]).find(e=>e.espnHome===g.espnHome); return !!(ev&&new Date(ev.date).getTime()<=Date.now()); }
function loadMine(w){                                   // your saved picks for week w (once per week; also prefetched at startup)
  if(SELWK===w) return; SELWK=w; SEL={}; TBIN=''; MYLOADED=false;
  google.script.run.withSuccessHandler(j=>{ if(SELWK!==w) return; const r=JSON.parse(j); ORIG=Object.assign({},r.picks); ORIGTB=r.tiebreak||''; SEL=Object.assign({},r.picks,SEL); if(!TBIN) TBIN=ORIGTB; MYLOADED=true; if(TAB==='pick') render(); })
    .withFailureHandler(e=>{ MYLOADED=true; PMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; if(/PIN/.test(e.message)){ MYPIN=''; NEEDPIN=true; try{localStorage.removeItem('pickemPin');}catch(x){} syncLogin(); } if(TAB==='pick') render(); })
    .getMyPicks(w,ME,MYPIN);
}
function renderPick(){
  if(!ME) return `<div class="sec who-in" style="text-align:center"><h3>Sign in to make picks</h3><div class="muted" style="font-size:13px">Pick your name and enter your PIN — this phone will remember you.</div>${signinButton('Sign in')}</div>`;
  const w=pickWeek(), gs=D.games.filter(g=>g.week===w), sched=HS[w];
  if(!sched) loadSchedule(w);
  loadMine(w);
  if(NEEDPIN) return `<div class="sec who-in"><h3>Enter your PIN</h3><div style="font-size:13px">${esc(ME)}, type your PIN (if your phone fills something in automatically, clear it and type the PIN yourself).</div>
      ${PMSG?`<div style="margin-top:6px;font-size:13px">${PMSG}</div>`:''}
      <input id="pinRetry" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" name="gmp-pin-nofill" data-lpignore="true" data-1p-ignore style="-webkit-text-security:disc;text-security:disc" placeholder="PIN">
      <button class="gobtn" onclick="retryPin()">Unlock my picks</button>
      <div class="foot"><a href="#" onclick="switchMe();return false;" style="color:var(--navy)">Not ${esc(ME)}?</a></div></div>`;
  if(!MYLOADED) return spinner(`Loading your week ${w} picks…`);
  const evOf=g=>(Array.isArray(sched)?sched:[]).find(e=>e.espnHome===g.espnHome)||{};
  const order=GORDER==='live'?gs.slice().sort((a,b)=>(new Date(evOf(a).date||0))-(new Date(evOf(b).date||0))):orderGames(gs);
  const open=order.filter(g=>g.spread!==''&&!gameLocked(g,sched));
  const picked=gs.filter(g=>SEL[g.game]).length;
  const tbGame=gs.find(g=>g.tb);
  let h=`<div class="sec"><div style="display:flex;justify-content:space-between;align-items:center"><div><b style="font-size:17px">Week ${w} picks</b> ${orderChip()}<div class="muted" style="font-size:13px">${esc(ME)} · ${picked} of ${gs.length} picked${changedGames(w).length||String(TBIN)!==String(ORIGTB)?' · <span class="moved">unsaved changes</span>':''}</div></div>
     <a href="#" onclick="openSignin();return false;" style="font-size:13px;color:var(--navy)">not you?</a></div>
     ${PMSG?`<div style="margin-top:8px;font-size:13px">${PMSG}</div>`:''}</div>`;
  if(!gs.some(g=>g.spread!=='')) h+=`<div class="sec muted">The week ${w} lines haven’t been locked in yet. Check back after the bookie loads them.</div>`;
  order.forEach(g=>{
    const gi=D.games.indexOf(g), ev=evOf(g), locked=g.spread===''||gameLocked(g,sched);
    const whole=g.spread!==''&&Number(g.spread)%1===0, cur=SEL[g.game];
    const fav=g.spread!==''?(g.dog===g.home?g.away:g.home):null;
    const favAbbr=fav?(fav===g.away?(ev.aAbbr||fav):(ev.hAbbr||fav)):'';
    const tbtn=(t,side)=>{ const ln=fav?(t===fav?'−'+g.spread:'+'+g.spread):'';
      const src=(D.logos||{})[t];
      const sel=cur===t, saved=sel&&ORIG[g.game]===t, col=teamColor(t);
      const sty=sel?`style="background:${col};border-color:${saved?'#2e7d32':col};color:${inkOn(col)}"`:'';
      return `<button class="pbtn${sel?' sel tsel':''}${saved?' saved':''}" ${sty} ${locked?'disabled':''} onclick="choose(${gi},'${esc(t).replace(/'/g,"\\'")}')">${saved?'<span class="savedtag">✓ Saved</span>':''}
        ${src?`<img src="${esc(src)}" alt="">`:''}<div class="nm">${esc(t)}</div><div class="sub">${side} · (${esc((D.records||{})[t]||'')}) ${ln}</div></button>`; };
    const mid=`<div class="midcol"><div class="vs">@</div>${whole?`<button class="pbtn pushb${cur==='Push'?' sel':''}${cur==='Push'&&ORIG[g.game]==='Push'?' saved':''}" ${locked?'disabled':''} onclick="choose(${gi},'Push')" aria-label="Push">${pushSVG()}</button>`:''}</div>`;
    const kick=ev.date?new Date(ev.date).toLocaleString([], {weekday:'short',hour:'numeric',minute:'2-digit'})+(ev.tv?' · '+ev.tv:''):'';
    h+=`<div class="pk${locked?' locked':''}"><div class="top"><span>${esc(kick)}</span><span>${g.spread===''?'Line not set yet':locked?'🔒 Kicked off — locked':((cur||'')!==(ORIG[g.game]||'')?'<span class="moved">● Changed — not saved</span>':(cur?'✓ Saved · tap to change':'Tap a team'))}</span></div>
      <div class="row">${tbtn(g.away,'Away')}${mid}${tbtn(g.home,'Home')}</div>
      <div class="pkfoot"><table class="mt"><tr><th title="Locked line"><img class="dklogo" src="https://www.google.com/s2/favicons?domain=draftkings.com&sz=64" alt="" onerror="this.remove()"> <svg width="11" height="12" viewBox="0 0 11 12" style="vertical-align:-1px"><rect x="1" y="5" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M3 5V3.5a2.5 2.5 0 0 1 5 0V5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></th><th title="DraftKings" aria-label="DraftKings"><img class="dklogo" src="https://www.google.com/s2/favicons?domain=draftkings.com&sz=64" alt="DK" onerror="this.replaceWith(document.createTextNode('DK'))"></th><th>O/U</th></tr>
      <tr><td>${fav?esc(favAbbr)+' −'+g.spread:'—'}</td><td class="${dkText(g).indexOf('moved')>=0?'moved':''}">${ev.line?esc(ev.line):(lineFromSheet(g)?esc(lineFromSheet(g)):'—')}</td><td>${ev.ou!=null?ev.ou:'—'}</td></tr></table>
      <button class="gdbtn" onclick="openGame(${gi})">Details ›</button></div></div>`;
  });
  if(tbGame) h+=`<div class="sec who-in"><h3>Tiebreaker</h3><div style="font-size:13px">Total points in <b>${esc(tbGame.away)} @ ${esc(tbGame.home)}</b></div>
     <input type="number" inputmode="numeric" value="${esc(TBIN)}" oninput="TBIN=this.value;const s=document.getElementById('saveBtn');if(s){s.disabled=false;}" ${gameLocked(tbGame,sched)?'disabled':''} placeholder="e.g. 45"></div>`;
  const nchg=changedGames(w).filter(g=>!gameLocked(g,sched)).length, tbchg=String(TBIN)!==String(ORIGTB);
  h+=`<div class="savebar"><button id="saveBtn" ${nchg||tbchg?'':'disabled'} onclick="savePicks()">${nchg||tbchg?`Save changes${nchg?' ('+nchg+')':''}`:'All picks saved ✓'}</button></div>`;
  h+=`<div class="foot"><svg class="lockic" viewBox="0 0 11 12" aria-hidden="true"><rect x="1" y="5" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M3 5V3.5a2.5 2.5 0 0 1 5 0V5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Your picks are private — nobody (including you, on other screens) sees anyone’s picks for a game until it kicks off. You can change or clear any pick (tap the selected team again to clear it) until that game kicks off — just tap Save. Each game locks at kickoff. Push is only offered when the locked line is a whole number. Your picks go straight into the league sheet.</div>`;
  return h;
}
function savePicks(){
  const w=pickWeek(), gs=D.games.filter(g=>g.week===w);
  const picks=changedGames(w).filter(g=>!gameLocked(g,HS[w])&&g.spread!=='').map(g=>({game:g.game,pick:SEL[g.game]||''}));
  const b=document.getElementById('saveBtn'); b.disabled=true; b.textContent='Saving…';
  google.script.run.withSuccessHandler(j=>{ const r=JSON.parse(j); PMSG=`✅ Saved ${r.saved} change${r.saved===1?'':'s'}${r.tiebreak?' and your tiebreaker':''}.`+(r.skipped.length?`<br><span class="moved">Not saved: ${esc(r.skipped.join('; '))}</span>`:'');
      SELWK=null; load(r.data); })
    .withFailureHandler(e=>{ PMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; if(/PIN/.test(e.message)){ NEEDPIN=true; MYPIN=''; } render(); })
    .submitPicks({week:w,name:ME,pin:MYPIN,picks:picks,tiebreak:TBIN});
}


/* ---------- sign in (shared by Picks + Message board) ---------- */
let SIGNAFTER=null, SMSG='', SBUSY=false;
function updateSignBtn(){ const l=document.getElementById('signLbl'); if(l) l.textContent=ME?ME:'Sign in'; const b=document.getElementById('signBtn'); if(b) b.classList.toggle('in',!!ME); }
function signinButton(label){ return `<button class="gobtn signin-cta" onclick="openSignin(()=>{ if(TAB==='pick') render(); if(!document.getElementById('board').classList.contains('hidden')) drawBoard(); })">
  <svg viewBox="0 0 24 24" width="18" height="18" style="vertical-align:-3px;margin-right:6px"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="currentColor"/></svg>${esc(label||'Sign in')}</button>`; }
function openSignin(after){ SIGNAFTER=after||null; SMSG=''; document.getElementById('signin').classList.remove('hidden'); drawSignin(); }
// When a box in the sign-in sheet gets the keyboard, keep the sheet above it.
document.addEventListener('focusin',e=>{ const s=e.target.closest&&e.target.closest('#signin');
  if(s){ s.classList.add('kb'); setTimeout(()=>{ try{ e.target.scrollIntoView({block:'center'}); }catch(x){} },250); } });
document.addEventListener('focusout',e=>{ const s=e.target.closest&&e.target.closest('#signin'); if(s) setTimeout(()=>{ if(!s.contains(document.activeElement)) s.classList.remove('kb'); },150); });
function closeSignin(){ document.getElementById('signin').classList.add('hidden'); }
function drawSignin(){
  const el=document.getElementById('sbody'); if(!el||!D) return;
  if(ME){ el.innerHTML=`<div class="sec who-in" style="text-align:center"><div style="display:flex;justify-content:center;margin:4px 0 8px">${avatar(ME,'','width:52px;height:52px;font-size:18px')}</div>
      <div>Signed in as <b>${esc(ME)}</b></div>
      <button class="gobtn" onclick="closeSignin()">Done</button>
      <button class="gobtn" style="background:var(--chip);color:var(--ink)" onclick="signOut()">Sign out / switch person</button></div>`; return; }
  const opts=D.players.map(n=>`<option>${esc(n)}</option>`).join('')+(hasGuests()?`<optgroup label="Friends &amp; Family">${gNames().map(n=>`<option>${esc(n)}</option>`).join('')}</optgroup>`:'');
  el.innerHTML=`<div class="sec who-in"><h3>Who are you?</h3>
    <select id="sinName" onchange="document.getElementById('sinPinWrap').style.display=(isGuest(this.value)||((D.bookies||[]).find(b=>b.name===this.value)||{}).pinRequired)?'block':'none'"><option value="">Choose your name…</option>${opts}</select>
    <div id="sinPinWrap" style="display:none"><input id="sinPin" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" name="gmp-pin-nofill" data-lpignore="true" data-1p-ignore style="-webkit-text-security:disc;text-security:disc" placeholder="Your PIN"></div>
    ${SMSG?`<div style="margin-top:8px;font-size:13px">${SMSG}</div>`:''}
    <button class="gobtn" ${SBUSY?'disabled':''} onclick="doSignin()">${SBUSY?'Checking…':'Sign in'}</button>
    <div class="foot">This phone will remember you. Your sign-in is used for Picks and the Message board.</div></div>`;
}
function doSignin(){
  const n=document.getElementById('sinName').value, p=(document.getElementById('sinPin')||{}).value||'';
  if(!n){ SMSG='<span class="moved">Choose your name first.</span>'; drawSignin(); return; }
  SBUSY=true; SMSG=''; drawSignin();
  google.script.run.withSuccessHandler(j=>{ SBUSY=false; const r=JSON.parse(j); ME=n; MYPIN=p; BADMIN=!!r.admin; NEEDPIN=false; SEL={}; SELWK=null;
      try{ localStorage.setItem('pickemMe',n); localStorage.setItem('pickemPin',p); }catch(e){} syncLogin();
      updateSignBtn(); closeSignin(); const f=SIGNAFTER; SIGNAFTER=null; if(f) f(); else if(TAB==='pick') render(); })
    .withFailureHandler(e=>{ SBUSY=false; SMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; drawSignin(); })
    .boardWhoAmI(n,p);
}
function signOut(){ ME=null; MYPIN=''; BADMIN=false; SEL={}; SELWK=null; NEEDPIN=false; try{ localStorage.removeItem('pickemMe'); localStorage.removeItem('pickemPin'); }catch(e){} syncLogin();
  updateSignBtn(); drawSignin(); if(TAB==='pick') render(); if(!document.getElementById('board').classList.contains('hidden')) drawBoard(); }
/* ---------- message board ---------- */
let BF={q:'',author:'',type:'',range:'',from:'',to:'',photo:false,file:false,replies:false}, BFOPEN=false;
let BD=null, BADMIN=false, BFILES=[], BTEXT='', BKIND='post', BMSG='', BBUSY=false, RTO=null, RTEXT='', RFILES=[], RBUSY=false, PICKFOR=null, BPOLL=null, PSEL={}, PCHANGE={};
let COLL={}; try{ COLL=JSON.parse(localStorage.getItem('gmpBoardCollapsed')||'{}'); }catch(e){}
function toggleColl(id){ if(COLL[id]) delete COLL[id]; else COLL[id]=1; try{ localStorage.setItem('gmpBoardCollapsed',JSON.stringify(COLL)); }catch(e){} keepScroll(drawBoard); }
function resetViewport(){ try{ if(document.activeElement) document.activeElement.blur(); window.scrollTo(0,0); }catch(e){} }   // iOS can leave the page shifted after the keyboard closes
document.addEventListener('focusout',e=>{ if(/TEXTAREA|INPUT/.test((e.target||{}).tagName||'')) setTimeout(()=>{ try{ window.scrollTo(0,0); }catch(x){} },60); });
/* polls */
function pollView(p){
  const pl=p.poll; if(!pl) return '';
  const votes=pl.votes||{}, anon=!!pl.anon;
  const mine=anon?(pl.mine||[]):(ME?(votes[ME]||[]):[]), voters=Object.keys(votes), total=anon?(pl.voters||0):voters.length;
  const counts=anon?pl.options.map((_,i)=>({length:(pl.counts||[])[i]||0,slice:()=>[]})):pl.options.map((_,i)=>voters.filter(n=>(votes[n]||[]).indexOf(i)>=0));
  const showResults=pl.closed||!canPost()||(mine.length&&!PCHANGE[p.id]);
  let body;
  if(showResults){
    const max=Math.max(1,...counts.map(c=>c.length));
    body=pl.options.map((o,i)=>{ const n=counts[i].length, pct=total?Math.round(100*n/total):0, me=mine.indexOf(i)>=0, lead=n===max&&n>0;
      return `<div class="pr${me?' me':''}${lead?' lead':''}"><div class="prb" style="width:${pct}%"></div><div class="prt"><span>${me?'✓ ':''}${esc(o)}</span><b>${pct}%</b></div>
        <div class="prv">${n} vote${n===1?'':'s'}${n&&!anon?' · '+esc(counts[i].slice(0,6).join(', '))+(n>6?' +'+(n-6):''):''}</div></div>`; }).join('');
  } else {
    const sel=PSEL[p.id]||mine.slice();
    body=pl.options.map((o,i)=>`<button class="po${sel.indexOf(i)>=0?' on':''}" onclick="pickOpt('${p.id}',${i},${pl.multi?1:0})">${pl.multi?(sel.indexOf(i)>=0?'☑':'☐'):'○'} ${esc(o)}</button>`).join('')+
      (pl.multi?`<button class="bpost" style="margin-top:6px" onclick="castVote('${p.id}')">Vote</button>`:'');
  }
  const canClose=ME&&(p.author===ME||BADMIN);
  return `<div class="poll" id="pv-${p.id}"><div class="pmeta">📊 ${anon?'🔒 Anonymous poll':'Public poll'} · ${total} voter${total===1?'':'s'}${pl.multi?' · pick any':''}${pl.closed?' · <b>Closed</b>':''}</div>${body}
    <div class="pact">${(!pl.closed&&ME&&mine.length&&!PCHANGE[p.id])?`<a href="#" onclick="PCHANGE['${p.id}']=1;PSEL['${p.id}']=null;swapPoll('${p.id}');return false;">Change vote</a>`:''}
    ${canClose?`<a href="#" onclick="boardCall('closePoll','${p.id}',${pl.closed?'false':'true'});return false;">${pl.closed?'Reopen voting':'Close voting'}</a>`:''}</div></div>`;
}
function pickOpt(id,i,multi){ if(!multi){ PSEL[id]=[i]; castVote(id); return; }
  const pl=(boardItem(id)||{}).poll||{}, s=(PSEL[id]||(pl.anon?pl.mine:(pl.votes||{})[ME])||[]).slice(); const k=s.indexOf(i); if(k>=0) s.splice(k,1); else s.push(i); PSEL[id]=s; swapPoll(id); }
function castVote(id){ const s=PSEL[id]||[]; delete PCHANGE[id]; delete PSEL[id];
  const it=boardItem(id);
  if(it&&it.poll&&ME){ const pl=it.poll;
    if(pl.anon){ const old=pl.mine||[]; pl.counts=(pl.counts||pl.options.map(()=>0)).map((c,i)=>c-(old.indexOf(i)>=0?1:0)+(s.indexOf(i)>=0?1:0));
      pl.voters=(pl.voters||0)+(!old.length&&s.length?1:0)-(old.length&&!s.length?1:0); pl.mine=s; }
    else { pl.votes=Object.assign({},pl.votes); if(s.length) pl.votes[ME]=s; else delete pl.votes[ME]; } }
  swapPoll(id);
  google.script.run.withSuccessHandler(j=>{ BD=JSON.parse(j); swapPoll(id); })
    .withFailureHandler(e=>{ BMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; keepScroll(drawBoard); })
    .voteBoard(ME,MYPIN,id,s); }
function pollEditor(){ if(!BPOLL) return '';
  return `<div class="pedit">${BPOLL.options.map((o,i)=>`<div class="pei"><input value="${esc(o)}" placeholder="Option ${i+1}" oninput="BPOLL.options[${i}]=this.value">${BPOLL.options.length>2?`<a href="#" onclick="BPOLL.options.splice(${i},1);drawBoard();return false;">✕</a>`:''}</div>`).join('')}
    ${BPOLL.options.length<10?`<a href="#" class="padd" onclick="BPOLL.options.push('');drawBoard();return false;">+ Add option</a>`:''}
    <label class="bann"><input type="checkbox" ${BPOLL.multi?'checked':''} onchange="BPOLL.multi=this.checked"> Allow more than one choice</label>
    <label class="bann"><input type="checkbox" ${BPOLL.anon?'checked':''} onchange="BPOLL.anon=this.checked"> 🔒 Anonymous — show totals only, not who voted for what</label></div>`; }
function boardSeen(){ try{ return localStorage.getItem('gmpBoardSeen')||''; }catch(e){ return ''; } }
function updateBoardDot(){ const latest=(D&&D.boardLatest)||'', unseen=latest&&latest>boardSeen();
  ['boardDot','menuDot'].forEach(id=>{ const e=document.getElementById(id); if(e) e.hidden=!unseen; }); }
function openBoard(){ document.getElementById('board').classList.remove('hidden'); document.body.style.overflow='hidden';
  drawBoard(); loadBoard(); if(ME) google.script.run.withSuccessHandler(j=>{ BADMIN=!!JSON.parse(j).admin; drawBoard(); }).withFailureHandler(()=>{}).boardWhoAmI(ME,MYPIN); }
function closeBoard(){ document.getElementById('board').classList.add('hidden'); document.body.style.overflow='';
  if(BD&&BD.posts.length){ const all=BD.posts.flatMap(p=>[p.ts].concat((p.replies||[]).map(r=>r.ts))); try{ localStorage.setItem('gmpBoardSeen',all.sort().pop()); }catch(e){} } updateBoardDot(); }
function loadBoard(){ google.script.run.withSuccessHandler(j=>{ BD=JSON.parse(j); drawBoard(); })
  .withFailureHandler(e=>{ BMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; drawBoard(); }).getBoard(ME||'',MYPIN||''); }
function linkify(s){ return esc(s).replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g,'<br>'); }
// First + last initials from the Bookies tab (falls back to the name itself)
function initials(n){
  const gu=((D&&D.guests)||[]).find(x=>x.name===n); if(gu&&gu.initials) return gu.initials.slice(0,2).toUpperCase();
  const b=(D&&D.bookies||[]).find(x=>x.name===n);
  const f=String((b&&b.first)||'').trim(), l=String((b&&b.last)||'').trim();
  if(f||l) return ((f[0]||'')+(l[0]||'')).toUpperCase()||'?';
  return String(n||'?').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
}
// One distinct color per league member (by sheet order), readable on light and dark backgrounds
const PCOLORS=['#e5484d','#2f80ed','#1fa35c','#d97706','#9b51e0','#0d9488','#db2777','#65a30d','#0891b2','#ea580c','#4f46e5','#059669','#c026d3','#b45309','#2563eb','#dc2626','#7c3aed','#0f766e','#be185d','#4d7c0f'];
function personColor(n){
  const i=D&&D.players?D.players.indexOf(n):-1;
  if(i>=0) return PCOLORS[i%PCOLORS.length];
  let h=0; for(const c of String(n||'')) h=(h*31+c.charCodeAt(0))>>>0; return PCOLORS[h%PCOLORS.length];
}
function avatar(n,cls,style){ if(n==='Go My Picks') return `<span class="av sysav${cls?' '+cls:''}" style="${style||''}">🏈</span>`;
  return `<span class="av${cls?' '+cls:''}" style="background:${personColor(n)};${style||''}">${esc(initials(n))}</span>`; }
function nameTag(n){ return n==='Go My Picks'?`<b class="pname">Go My Picks <span class="sysbadge">auto</span></b>`:`<b class="pname" style="color:${personColor(n)}">${esc(n)}</b>`; }
function rxBar(p){
  const rx=p.reactions||{}, keys=Object.keys(rx).filter(k=>rx[k]&&rx[k].length);
  const chips=keys.map(k=>`<button class="rx${ME&&rx[k].indexOf(ME)>=0?' me':''}" title="${esc(rx[k].join(', '))}" onclick="react('${p.id}','${k}')">${k} ${rx[k].length}</button>`).join('');
  const picker=PICKFOR===p.id?`<div class="rxpick">${(BD.emojis||[]).map(e=>`<button onclick="react('${p.id}','${e}')">${e}</button>`).join('')}</div>`:'';
  return `<div class="rxwrap" id="rxw-${p.id}"><div class="rxbar">${chips}${canPost()?`<button class="rx add" onclick="togglePicker('${p.id}')" aria-label="Add reaction">☺<sup>+</sup></button>`:''}</div>${picker}</div>`;
}
function postBody(p){
  const imgs=p.att.filter(a=>a.img), files=p.att.filter(a=>!a.img);
  return `${p.text?`<div class="bpt">${linkify(p.text)}</div>`:''}${pollView(p)}
    ${imgs.length?`<div class="bpi n${Math.min(imgs.length,3)}">${imgs.map(a=>`<a href="${esc(a.url)}" target="_blank" rel="noopener"><img src="${esc(a.src)}" alt="${esc(a.name)}" loading="lazy"></a>`).join('')}</div>`:''}
    ${files.map(a=>`<a class="bpf" href="${esc(a.url)}" target="_blank" rel="noopener">📎 ${esc(a.name)} <span class="muted">${Math.max(1,Math.round(a.size/1024))} KB</span></a>`).join('')}`;
}
function postActs(p,isReply){
  const mine=ME&&p.author===ME, ageMin=(Date.now()-new Date(p.ts))/60000, canEdit=mine&&(BADMIN||ageMin<=(BD.editMinutes||15));
  return [ (!isReply&&canPost())?`<button onclick="openReply('${p.id}')">↩ Reply</button>`:'', canEdit?`<button onclick="editPost('${p.id}')">Edit</button>`:'',
    (mine||BADMIN)?`<button onclick="delPost('${p.id}')">Delete</button>`:'',
    (!isReply&&BADMIN)?`<button onclick="kindPost('${p.id}','${p.kind==='announcement'?'post':'announcement'}')">${p.kind==='announcement'?'Unpin':'Pin'}</button>`:''].join('');
}
function bpost(p){
  const reps=p.replies||[];
  const replies=reps.map(r=>`<div class="br"><div class="bph">${avatar(r.author,'sm')}<div>${nameTag(r.author)} <span class="muted">${ago(r.ts)}${r.edited?' · edited':''}</span></div></div>
      ${postBody(r)}<div class="bfoot">${rxBar(r)}<div class="bpa">${postActs(r,true)}</div></div></div>`).join('');
  const composer=RTO===p.id?`<div class="brc"><textarea id="rtext" rows="2" placeholder="Reply to ${esc(p.author)}…" oninput="RTEXT=this.value">${esc(RTEXT)}</textarea>
      ${RFILES.length?`<div class="bsel">${RFILES.map((f,i)=>`<span>${f.mime.startsWith('image/')?'🖼️':'📎'} ${esc(f.name)} <a href="#" onclick="RFILES.splice(${i},1);drawBoard();return false;">✕</a></span>`).join('')}</div>`:''}
      <div class="bbar"><label class="bbtn">📷<input type="file" accept="image/*" multiple hidden onchange="addReplyFiles(this.files);this.value=''"></label>
      <button class="bbtn" onclick="RTO=null;RTEXT='';RFILES=[];drawBoard()">Cancel</button>
      <button class="bpost" ${RBUSY?'disabled':''} onclick="sendReply('${p.id}')">${RBUSY?'Sending…':'Reply'}</button></div></div>`:'';
  const col=!!COLL[p.id], nrx=Object.values(p.reactions||{}).reduce((s,a)=>s+(a?a.length:0),0);
  const preview=col?`<div class="bprev">${p.poll?'📊 ':''}${esc(String(p.text||'').split('\n')[0]||(p.att.length?'📎 attachment':''))}</div><div class="muted bcnt">${reps.length?reps.length+' repl'+(reps.length===1?'y':'ies'):''}${reps.length&&nrx?' · ':''}${nrx?nrx+' reaction'+(nrx===1?'':'s'):''}</div>`:'';
  return `<div class="bp${p.kind==='announcement'?' ann':''}${col?' col':''}"><div class="bph" onclick="toggleColl('${p.id}')">${avatar(p.author)}<div style="flex:1;min-width:0">${nameTag(p.author)}
      <div class="muted">${p.kind==='announcement'?'📌 Announcement · ':''}${ago(p.ts)}${p.edited?' · edited':''}</div>${preview}</div><span class="bchev" aria-label="${col?'Expand':'Collapse'}">${col?'▸':'▾'}</span></div>
    ${col?'':`${postBody(p)}<div class="bfoot">${rxBar(p)}<div class="bpa">${postActs(p,false)}</div></div>
    ${reps.length?`<div class="brs"><div class="brn">${reps.length} repl${reps.length===1?'y':'ies'}</div>${replies}</div>`:''}${composer}`}</div>`;
}
function openReply(id){ RTO=id; RTEXT=''; RFILES=[]; delete COLL[id]; drawBoard(); setTimeout(()=>{ const t=document.getElementById('rtext'); if(t) t.focus({preventScroll:true}); },50); }
async function addReplyFiles(list){ try{ for(const f of Array.from(list)) RFILES.push(await shrinkImage(f)); }catch(e){} drawBoard(); }
function sendReply(id){ RTEXT=(document.getElementById('rtext')||{}).value||RTEXT; if(!RTEXT.trim()&&!RFILES.length) return;
  RBUSY=true; drawBoard();
  google.script.run.withSuccessHandler(j=>{ BD=JSON.parse(j); RTO=null; RTEXT=''; RFILES=[]; RBUSY=false; resetViewport(); drawBoard(); })
    .withFailureHandler(e=>{ RBUSY=false; BMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; drawBoard(); })
    .postBoard({name:ME,pin:MYPIN,text:RTEXT,parent:id,files:RFILES}); }
function boardItem(id){ for(const p of (BD&&BD.posts)||[]){ if(p.id===id) return p; const r=(p.replies||[]).find(x=>x.id===id); if(r) return r; } return null; }
function boardScroller(){ return document.querySelector('#board .sheetm'); }
function keepScroll(fn){ const sc=boardScroller(), y=sc?sc.scrollTop:0; fn(); if(sc){ sc.scrollTop=y; requestAnimationFrame(()=>{ sc.scrollTop=y; }); } }
function swapRx(id){ const it=boardItem(id), el=document.getElementById('rxw-'+id); if(!it||!el){ keepScroll(drawBoard); return; } keepScroll(()=>{ el.outerHTML=rxBar(it); }); }
function swapPoll(id){ const it=boardItem(id), el=document.getElementById('pv-'+id); if(!it||!el){ keepScroll(drawBoard); return; } keepScroll(()=>{ el.outerHTML=pollView(it); }); }
function togglePicker(id){ const prev=PICKFOR; PICKFOR=PICKFOR===id?null:id; if(prev&&prev!==id) swapRx(prev); swapRx(id); }
function canPost(){ return !!ME&&!isGuest(ME); }
function react(id,emoji){ if(!canPost()) return;
  PICKFOR=null; const it=boardItem(id);
  if(it&&ME){ const rx=it.reactions=it.reactions||{}, l=rx[emoji]=(rx[emoji]||[]).slice(), i=l.indexOf(ME); if(i>=0) l.splice(i,1); else l.push(ME); if(!l.length) delete rx[emoji]; }
  swapRx(id);                                             // show it instantly, then confirm with the server
  google.script.run.withSuccessHandler(j=>{ BD=JSON.parse(j); swapRx(id); })
    .withFailureHandler(e=>{ BMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; keepScroll(drawBoard); })
    .reactBoard(ME,MYPIN,id,emoji);
}
function drawBoard(){
  const el=document.getElementById('bbody'); if(!el) return; let h='';
  if(ME&&isGuest(ME)) h+=`<div class="sec who-in" style="text-align:center"><h3>Reading as a guest</h3><div class="muted" style="font-size:13px">Friends &amp; Family guests can read the board; posting, replies, reactions and votes are for league members.</div></div>`;
  else if(!ME) h+=`<div class="sec who-in" style="text-align:center"><h3>Sign in to post</h3><div class="muted" style="font-size:13px">You can read the board without signing in.</div>${signinButton('Sign in')}</div>`;
  else h+=`<div class="sec bcomp"><div class="muted" style="font-size:12px;margin-bottom:4px">Posting as <b>${esc(ME)}</b>${BADMIN?' · admin':''}</div>
     <textarea id="btext" rows="3" placeholder="${BPOLL?'Ask your poll question…':'Share something with the league…'}" oninput="BTEXT=this.value">${esc(BTEXT)}</textarea>${pollEditor()}
     ${BFILES.length?`<div class="bsel">${BFILES.map((f,i)=>`<span>${f.mime.startsWith('image/')?'🖼️':'📎'} ${esc(f.name)} <a href="#" onclick="BFILES.splice(${i},1);drawBoard();return false;">✕</a></span>`).join('')}</div>`:''}
     <div class="bbar"><label class="bbtn">📷 Photo<input type="file" accept="image/*" multiple hidden onchange="addFiles(this.files,true);this.value=''"></label>
       <label class="bbtn">📎 File<input type="file" multiple hidden onchange="addFiles(this.files,false);this.value=''"></label>
       <button class="bbtn${BPOLL?' on':''}" onclick="BTEXT=(document.getElementById('btext')||{}).value||BTEXT;BPOLL=BPOLL?null:{options:['',''],multi:false};drawBoard()">📊 Poll</button>
       ${BADMIN?`<label class="bann"><input type="checkbox" ${BKIND==='announcement'?'checked':''} onchange="BKIND=this.checked?'announcement':'post'"> Announcement</label>`:''}
       <button class="bpost" ${BBUSY?'disabled':''} onclick="sendPost()">${BBUSY?'Posting…':'Post'}</button></div>
     ${BMSG?`<div style="font-size:13px;margin-top:6px">${BMSG}</div>`:''}</div>`;
  if(BD) h+=filterBar();
  h+=`<div id="blist">${boardListHTML()}</div>`;
  el.innerHTML=h;
}
function bfActive(){ return !!(BF.q||BF.author||BF.type||BF.range||BF.photo||BF.file||BF.replies); }
function bfMatch(p){
  const all=[p].concat(p.replies||[]);
  if(BF.author&&!all.some(x=>x.author===BF.author)) return false;
  if(BF.type==='announcement'&&p.kind!=='announcement') return false;
  if(BF.type==='post'&&(p.kind==='announcement'||p.poll)) return false;
  if(BF.type==='poll'&&!p.poll) return false;
  if(BF.photo&&!all.some(x=>(x.att||[]).some(a=>a.img))) return false;
  if(BF.file&&!all.some(x=>(x.att||[]).some(a=>!a.img))) return false;
  if(BF.replies&&!(p.replies||[]).length) return false;
  if(BF.range){ const now=new Date(), t=new Date(p.ts); let lo=null, hi=null;
    if(BF.range==='today'){ lo=new Date(now.getFullYear(),now.getMonth(),now.getDate()); }
    else if(BF.range==='7') lo=new Date(now-7*864e5); else if(BF.range==='30') lo=new Date(now-30*864e5);
    else if(BF.range==='custom'){ if(BF.from) lo=new Date(BF.from+'T00:00:00'); if(BF.to) hi=new Date(BF.to+'T23:59:59'); }
    const any=all.some(x=>{ const d=new Date(x.ts); return (!lo||d>=lo)&&(!hi||d<=hi); }); if(!any) return false; }
  if(BF.q){ const q=BF.q.toLowerCase(); const hay=all.map(x=>[x.text,x.author].concat((x.att||[]).map(a=>a.name)).join(' ')).join(' ')+' '+(p.poll?p.poll.options.join(' '):'');
    if(hay.toLowerCase().indexOf(q)<0) return false; }
  return true;
}
function boardListHTML(){
  if(!BD) return `<div class="sec">${spinner('Loading the board…',1)}</div>`;
  const posts=BD.posts.filter(bfMatch), on=bfActive();
  const ann=posts.filter(p=>p.kind==='announcement'), rest=posts.filter(p=>p.kind!=='announcement');
  let h=on?`<div class="bfres">Showing ${posts.length} of ${BD.posts.length} post${BD.posts.length===1?'':'s'} · <a href="#" onclick="clearBf();return false;">Clear filters</a></div>`:'';
  if(ann.length) h+=`<div class="bsect">📌 Announcements</div>`+ann.map(bpost).join('');
  h+=`<div class="bsect">League board</div>`+(rest.length?rest.map(bpost).join(''):`<div class="muted gcempty">${on?'No posts match these filters.':'No posts yet — be the first.'}</div>`);
  return h;
}
function renderBoardList(){ const el=document.getElementById('blist'); if(el) keepScroll(()=>{ el.innerHTML=boardListHTML(); }); }
function setBf(k,v){ BF[k]=v; if(k==='range'&&v!=='custom'){ BF.from=''; BF.to=''; } keepScroll(drawBoard); }
function clearBf(){ BF={q:'',author:'',type:'',range:'',from:'',to:'',photo:false,file:false,replies:false}; keepScroll(drawBoard); }
function filterBar(){
  const authors=[...new Set(BD.posts.flatMap(p=>[p.author].concat((p.replies||[]).map(r=>r.author))))].sort();
  const chip=(k,v,l)=>`<button class="gchip${BF[k]===v?' on':''}" onclick="setBf('${k}',${typeof v==='string'?`'${v}'`:v})">${l}</button>`;
  const tog=(k,l)=>`<button class="gchip${BF[k]?' on':''}" onclick="setBf('${k}',${!BF[k]})">${l}</button>`;
  return `<div class="bfbar"><input class="bfq" type="search" placeholder="🔎 Search posts, names, files…" value="${esc(BF.q)}" oninput="BF.q=this.value;renderBoardList()">
    <button class="gchip${BFOPEN||bfActive()&&!BF.q?' on':''}" onclick="BFOPEN=!BFOPEN;keepScroll(drawBoard)">⚙︎ Filters${bfActive()?' •':''}</button></div>
  ${BFOPEN?`<div class="sec bfp">
    <div class="bfrow"><span>Posted by</span><select onchange="setBf('author',this.value)"><option value="">Anyone</option>${ME?`<option value="${esc(ME)}" ${BF.author===ME?'selected':''}>Me (${esc(ME)})</option>`:''}${authors.filter(a=>a!==ME).map(a=>`<option ${BF.author===a?'selected':''}>${esc(a)}</option>`).join('')}</select></div>
    <div class="bfrow"><span>Type</span><div>${chip('type','','All')}${chip('type','announcement','📌 Announcements')}${chip('type','post','Posts')}${chip('type','poll','📊 Polls')}</div></div>
    <div class="bfrow"><span>When</span><div>${chip('range','','Any time')}${chip('range','today','Today')}${chip('range','7','Last 7 days')}${chip('range','30','Last 30 days')}${chip('range','custom','Dates…')}</div></div>
    ${BF.range==='custom'?`<div class="bfrow"><span></span><div class="bfdates"><input type="date" value="${esc(BF.from)}" onchange="setBf('from',this.value)"> to <input type="date" value="${esc(BF.to)}" onchange="setBf('to',this.value)"></div></div>`:''}
    <div class="bfrow"><span>Has</span><div>${tog('photo','🖼️ Photo')}${tog('file','📎 File')}${tog('replies','💬 Replies')}</div></div>
    ${bfActive()?`<div style="text-align:right"><a href="#" onclick="clearBf();return false;" style="font-size:13px">Clear all</a></div>`:''}</div>`:''}`;
}
function shrinkImage(file){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onerror=rej; r.onload=()=>{ const im=new Image(); im.onerror=()=>res({name:file.name,mime:file.type,data:String(r.result).split(',')[1]});
  im.onload=()=>{ const max=1600, s=Math.min(1,max/Math.max(im.width,im.height)); const c=document.createElement('canvas'); c.width=Math.round(im.width*s); c.height=Math.round(im.height*s);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height); res({name:file.name.replace(/\.\w+$/,'')+'.jpg',mime:'image/jpeg',data:c.toDataURL('image/jpeg',0.82).split(',')[1]}); }; im.src=r.result; }; r.readAsDataURL(file); }); }
function readFile(file){ return new Promise((res,rej)=>{ if(file.size>10*1024*1024){ rej(new Error(file.name+' is larger than 10 MB.')); return; }
  const r=new FileReader(); r.onerror=rej; r.onload=()=>res({name:file.name,mime:file.type||'application/octet-stream',data:String(r.result).split(',')[1]}); r.readAsDataURL(file); }); }
async function addFiles(list,asPhoto){ BMSG=''; try{ for(const f of Array.from(list)){ BFILES.push((asPhoto||/^image\//.test(f.type))&&!/gif$/.test(f.type)?await shrinkImage(f):await readFile(f)); } }
  catch(e){ BMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; } drawBoard(); }
function sendPost(){ BTEXT=(document.getElementById('btext')||{}).value||BTEXT;
  if(BPOLL&&(!BTEXT.trim()||BPOLL.options.filter(o=>o.trim()).length<2)){ BMSG='<span class="moved">Type a question and at least 2 options.</span>'; drawBoard(); return; }
  if(!BTEXT.trim()&&!BFILES.length){ BMSG='<span class="moved">Write something or add a photo first.</span>'; drawBoard(); return; }
  BBUSY=true; BMSG=''; drawBoard();
  google.script.run.withSuccessHandler(j=>{ BD=JSON.parse(j); BTEXT=''; BFILES=[]; BKIND='post'; BPOLL=null; BBUSY=false; BMSG='✅ Posted.'; resetViewport(); drawBoard(); })
    .withFailureHandler(e=>{ BBUSY=false; BMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; drawBoard(); })
    .postBoard({name:ME,pin:MYPIN,text:BTEXT,kind:BKIND,files:BFILES,poll:BPOLL?{options:BPOLL.options.filter(o=>o.trim()),multi:BPOLL.multi,anon:!!BPOLL.anon}:null}); }
function boardCall(fn,...args){ google.script.run.withSuccessHandler(j=>{ BD=JSON.parse(j); BMSG=''; keepScroll(drawBoard); })
  .withFailureHandler(e=>{ BMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; drawBoard(); })[fn](ME,MYPIN,...args); }
function delPost(id){ if(confirm('Remove this post from the board?')) boardCall('deleteBoardPost',id); }
function editPost(id){ const p=BD.posts.flatMap(x=>[x].concat(x.replies||[])).find(x=>x.id===id); const t=prompt('Edit your post',p?p.text:''); if(t!=null) boardCall('editBoardPost',id,t); }
function kindPost(id,kind){ boardCall('setBoardKind',id,kind); }
/* Keep taps lined up with what's on screen. In the home-screen app all scrolling happens inside the app's
   own scroll area, so the page itself should never be scrolled. iOS can nudge it (keyboard, rubber-band,
   long sessions), which shifts every tap by that amount — snap it back whenever that happens. */
function fixPageShift(){
  const se=document.scrollingElement||document.documentElement;
  if((window.scrollY||se.scrollTop||document.body.scrollTop)&&document.documentElement.classList.contains('shell')){ window.scrollTo(0,0); se.scrollTop=0; document.body.scrollTop=0; }
}
['scroll','resize','orientationchange','focusout','visibilitychange','pageshow'].forEach(ev=>window.addEventListener(ev,()=>setTimeout(fixPageShift,50),{passive:true}));
document.addEventListener('visibilitychange',()=>setTimeout(fixPageShift,50));
if(window.visualViewport){ visualViewport.addEventListener('resize',()=>setTimeout(fixPageShift,50)); visualViewport.addEventListener('scroll',()=>setTimeout(fixPageShift,50)); }
setInterval(fixPageShift,3000);
// Refresh button (circular arrow) in the top bar, just left of the menu
(function addRefreshButton(){
  const mb=document.getElementById('menuBtn'); if(!mb||document.getElementById('hdrRefresh')) return;
  const b=document.createElement('button'); b.id='hdrRefresh'; b.className='hrefresh'; b.setAttribute('aria-label','Refresh scores');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  b.onclick=()=>{ if(b.classList.contains('busy')) return; b.classList.add('busy');
    quietRefresh(true,()=>{ b.classList.remove('busy'); if(GI!=null&&typeof loadDetail==='function') loadDetail(); if(!document.getElementById('board').classList.contains('hidden')) loadBoard(); }); };
  mb.parentNode.insertBefore(b,mb);
})();
function anyLive(){ return !!(D&&D.games.some(g=>isStarted(g)&&g.status!=='Final')); }
let QBUSY=false;
function quietRefresh(force,done){
  if(D&&D.archived){ if(done) done(); return; }          // a finished season doesn't change
  if(QBUSY){ if(done) done(); return; } QBUSY=true;
  google.script.run.withSuccessHandler(j=>{ QBUSY=false; const sc=document.getElementById('scroller'), y=sc?sc.scrollTop:0; load(j); if(sc) sc.scrollTop=y; liveWeeks().forEach(w=>loadSchedule(w)); if(done) done(); })
    .withFailureHandler(()=>{ QBUSY=false; if(done) done(); }).refreshAndGet(!!force);
}
// While any game is live: refresh scores every minute (skipped while typing or making picks, or if the app is in the background)
setInterval(()=>{ const ae=document.activeElement, typing=ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName);
  if(document.hidden||!D||!anyLive()||TAB==='pick'||typing) return; quietRefresh(false); },60000);
// Pull down at the top of any main tab to refresh
(function(){
  let y0=null, x0=0, dy=0, armed=false, t0=0;
  const PULL=230;   // how far (px) you have to drag down before a release refreshes
  const sc=()=>document.getElementById('scroller'), ind=()=>document.getElementById('ptr');
  (function addIndicator(){ const s=sc(), app=document.getElementById('app'); if(!s||!app||document.getElementById('ptr')) return;
    const el=document.createElement('div'); el.id='ptr'; el.innerHTML='<i></i><span>Pull to refresh</span>'; s.insertBefore(el,app); })();
  const atTop=()=>{ const s=sc(); return (s?s.scrollTop:0)<=0&&(window.scrollY||0)<=0; };
  document.addEventListener('touchstart',e=>{ if(!e.target.closest||!e.target.closest('#scroller')||!atTop()||!D){ y0=null; return; } y0=e.touches[0].clientY; x0=e.touches[0].clientX; t0=Date.now(); dy=0; armed=false; },{passive:true});
  document.addEventListener('touchmove',e=>{ if(y0==null) return; dy=e.touches[0].clientY-y0; const el=ind(); if(!el) return;
    if(Math.abs(e.touches[0].clientX-x0)>45){ y0=null; armed=false; el.style.height='0px'; el.classList.remove('armed'); return; }   // sideways swipe — not a pull
    if(dy>0&&atTop()){ const h=Math.min(64,dy*.28); el.style.height=h+'px';                                  // more resistance
      armed=dy>PULL&&Date.now()-t0>250; el.querySelector('span').textContent=armed?'Release to refresh':'Keep pulling to refresh'; el.classList.toggle('armed',armed); } },{passive:true});
  document.addEventListener('touchend',()=>{ if(y0==null) return; y0=null; const el=ind(); if(!el) return;
    if(armed){ el.style.height='56px'; el.classList.add('busy'); el.querySelector('span').textContent='Refreshing…';
      quietRefresh(true,()=>{ el.classList.remove('busy','armed'); el.style.height='0px'; }); }
    else el.style.height='0px'; armed=false; });
})();
function refresh(){
  if(D&&D.archived){ setSeason(D.liveSeason); toggleMenu(false); return; }
  const b=document.getElementById('rf'); b.textContent='Refreshing…'; b.disabled=true;
  google.script.run.withSuccessHandler(j=>{b.textContent='↻ Refresh scores';b.disabled=false;HS={};load(j);toggleMenu(false);})
    .withFailureHandler(e=>{b.textContent='↻ Refresh scores';b.disabled=false;alert('Refresh failed: '+e.message);}).refreshAndGet();
}
google.script.run.withSuccessHandler(load).withFailureHandler(e=>{document.getElementById('app').innerHTML='<div class="loading">Couldn’t load: '+esc(e.message)+'</div>';}).getAppData();
/* ---------- Friends & Family: request, approve, see your guests (☰ → Friends & Family) ---------- */
let GMY=null, GMSG='', GBUSY=false, GNEW={first:'',last:'',sheet:'',phone:'',email:''}, GNOTE='';
function gReady(){ const em=GNEW.email.trim(); return GNEW.first.trim()&&GNEW.last.trim()&&GNEW.phone.replace(/\D/g,'').length>=10&&(!em||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)); }
let GSHEETED=false;                                     // true once you've typed in the Sheet name box yourself
function gSheetGuess(){ const f=GNEW.first.trim(), l=GNEW.last.trim(); return f?(f+(l?' '+l[0].toUpperCase()+'.':'')):''; }
function addGuestMenu(){ const m=document.getElementById('menu'); if(!m||document.getElementById('gmenu')) return;
  const b=document.createElement('button'); b.className='mitem'; b.id='gmenu'; b.textContent='👥 Friends & Family';
  b.onclick=()=>{ toggleMenu(false); openGuests(); };
  const sep=m.querySelector('.msep'); m.insertBefore(b,sep||null); }
function openGuests(){
  let el=document.getElementById('gmodal');
  if(!el){ el=document.createElement('div'); el.id='gmodal'; el.className='modal hidden';
    el.innerHTML='<div class="sheetm"><div class="mhead"><button onclick="closeGuests()">✕ Close</button><b>Friends &amp; Family</b><span style="width:60px"></span></div><div class="mbody" id="gbody"></div></div>';
    el.addEventListener('click',e=>{ if(e.target===el) closeGuests(); }); document.body.appendChild(el); }
  el.classList.remove('hidden'); document.body.style.overflow='hidden'; GMSG=''; drawGuests(); loadGuests(); }
function closeGuests(){ const el=document.getElementById('gmodal'); if(el) el.classList.add('hidden'); document.body.style.overflow=''; }
function loadGuests(){ if(!ME) return; google.script.run.withSuccessHandler(j=>{ GMY=JSON.parse(j); drawGuests(); })
  .withFailureHandler(e=>{ GMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; drawGuests(); }).getMyGuests(ME,MYPIN); }
function guestCall(fn,...args){ GBUSY=true; GMSG=''; drawGuests();
  google.script.run.withSuccessHandler(j=>{ GBUSY=false; GMY=JSON.parse(j); if(fn==='requestGuest'){ GSHEETED=false; GNEW={first:'',last:'',sheet:'',phone:'',email:''}; GNOTE=''; GMSG='✅ Request sent — the commissioner will be notified.'; }
      if(fn==='decideGuest') google.script.run.withSuccessHandler(load).getAppData();
      drawGuests(); })
    .withFailureHandler(e=>{ GBUSY=false; GMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; drawGuests(); })[fn](ME,MYPIN,...args); }
// The phone keyboard doesn't shrink this window, so while typing give the sheet extra room at the bottom and keep the box in view.
document.addEventListener('focusin',e=>{ const m=e.target.closest&&e.target.closest('#gmodal'); if(!m) return; m.classList.add('kb');
  setTimeout(()=>{ try{ e.target.scrollIntoView({block:'center',behavior:'smooth'}); }catch(x){} },300); });
document.addEventListener('focusout',e=>{ const m=e.target.closest&&e.target.closest('#gmodal'); if(m) setTimeout(()=>{ if(!m.contains(document.activeElement)||!/INPUT|TEXTAREA/.test(document.activeElement.tagName)) m.classList.remove('kb'); },200); });
function gFormSync(){ const s=document.getElementById('gsheet');
  if(s){ if(!GSHEETED) s.value=gSheetGuess(); s.placeholder=gSheetGuess()?'Sheet name — blank uses "'+gSheetGuess()+'"':'Sheet name (how they show in the app)'; } const b=document.getElementById('greq'); if(b) b.disabled=GBUSY||!gReady(); }
function gWho(g){ const full=[g.first,g.last].filter(Boolean).join(' '); return `<b>${esc(g.name)}</b>${full&&full!==g.name?` <span class="muted" style="font-size:12px">${esc(full)}</span>`:''}${g.phone?` <a class="muted" style="font-size:12px" href="tel:${esc(String(g.phone).replace(/[^0-9+]/g,''))}">${esc(g.phone)}</a>`:''}${g.email?` <span class="muted" style="font-size:12px">${esc(g.email)}</span>`:''}`; }
function drawGuests(){
  const el=document.getElementById('gbody'); if(!el) return;
  const st=s=>`<span class="gst ${s.toLowerCase()}">${esc(s)}</span>`;
  let h=`<div class="sec"><div style="font-size:14px">Friends and family who aren't on the roster can play along: same games, same locked spreads, same lock times, a tiebreaker, plus simulated money, shots, HTC and toilet shots. They have their own standings (use the <b>League · Friends &amp; Family · Everyone</b> switch on Standings and the Week views) and can read the message board. Guests never affect the league.</div></div>`;
  if(!ME) h+=`<div class="sec who-in" style="text-align:center"><h3>Sign in to request a guest</h3>${signinButton('Sign in')}</div>`;
  else if(isGuest(ME)) h+=`<div class="sec"><b>You're playing as a Friends &amp; Family guest.</b><div class="muted" style="font-size:13px;margin-top:4px">Make your picks on the Picks tab before each kickoff, and enter a tiebreaker. Your results show under Friends &amp; Family on the Standings tab.</div></div>`;
  else {
    h+=`<div class="sec"><h3 style="margin:0 0 6px">Request guest access</h3>
      <div class="gform"><input type="text" placeholder="First name" value="${esc(GNEW.first)}" oninput="GNEW.first=this.value;gFormSync()" maxlength="25" autocomplete="off">
      <input type="text" placeholder="Last name" value="${esc(GNEW.last)}" oninput="GNEW.last=this.value;gFormSync()" maxlength="25" autocomplete="off"></div>
      <input id="gsheet" type="text" placeholder="Sheet name (how they show in the app)" value="${esc(GSHEETED?GNEW.sheet:gSheetGuess())}" oninput="GSHEETED=true;GNEW.sheet=this.value;gFormSync()" maxlength="30" autocomplete="off" style="margin-top:6px">
      <input type="tel" placeholder="Phone" value="${esc(GNEW.phone)}" oninput="GNEW.phone=this.value;gFormSync()" maxlength="25" autocomplete="off" style="margin-top:6px">
      <input type="email" placeholder="Email (optional)" value="${esc(GNEW.email)}" oninput="GNEW.email=this.value;gFormSync()" maxlength="80" autocomplete="off" autocapitalize="off" spellcheck="false" style="margin-top:6px">
      <div class="muted" style="font-size:12px;margin-top:4px">First, last and phone are required; email and the note are optional. The sheet name fills in as first name + last initial; change it if you like.</div>
      <input type="text" placeholder="Note for the commissioner (optional)" value="${esc(GNOTE)}" oninput="GNOTE=this.value" maxlength="200" autocomplete="off" style="margin-top:6px">
      <button class="gobtn" id="greq" ${GBUSY||!gReady()?'disabled':''} onclick="guestCall('requestGuest',Object.assign({},GNEW,{sheet:(GSHEETED?GNEW.sheet.trim():'')||gSheetGuess()}),GNOTE)">${GBUSY?'Sending…':'Request access'}</button>
      <div class="foot">You'll be their sponsor. Once approved, their PIN is the last 4 digits of their phone (it also shows below) — send them the app link.</div></div>`;
    const mine=(GMY&&GMY.mine)||[];
    h+=`<div class="sec"><h3 style="margin:0 0 6px">Your guests</h3>${GMY?(mine.length?mine.map(g=>`<div class="grow2">${gWho(g)}${st(g.status)}${g.pin?`<span class="gpinv">PIN <b>${esc(g.pin)}</b></span>`:''}</div>`).join(''):'<div class="muted" style="font-size:13px">None yet.</div>'):spinner('Loading…',1)}</div>`;
    if(GMY&&GMY.admin){
      h+=`<div class="sec"><h3 style="margin:0 0 6px">Requests waiting (admin)</h3>${GMY.pending.length?GMY.pending.map((g,i)=>`<div class="grow2"><div>${gWho(g)} <span class="muted">· from ${esc(g.sponsor||'?')}</span>${g.note?`<div class="muted" style="font-size:12px">${esc(g.note)}</div>`:''}</div>
          <span class="gacts"><button class="gchip on" ${GBUSY?'disabled':''} onclick="guestCall('decideGuest',GMY.pending[${i}].name,true)">Approve</button><button class="gchip" ${GBUSY?'disabled':''} onclick="guestCall('decideGuest',GMY.pending[${i}].name,false)">Decline</button></span></div>`).join(''):'<div class="muted" style="font-size:13px">No requests waiting.</div>'}</div>`;
      const all=GMY.all||[];
      if(all.length) h+=`<div class="sec"><h3 style="margin:0 0 6px">All guests</h3>${all.map(g=>`<div class="grow2">${gWho(g)}${st(g.status)}<span class="muted" style="font-size:12px">${g.sponsor?'sponsor '+esc(g.sponsor):'added by you'}</span>${g.pin?`<span class="gpinv">PIN <b>${esc(g.pin)}</b></span>`:''}</div>`).join('')}<div class="foot">Add one yourself on the Guests tab of the spreadsheet: fill in First, Last, Phone (Sheet Name and Email optional), and set Status to Active — their PIN is the last 4 of their phone.</div></div>`;
    }
  }
  if(GMSG) h+=`<div class="sec" style="font-size:13px">${GMSG}</div>`;
  el.innerHTML=h;
}

/* ---------- Side Bets (☰ → 🤝 Side Bets): the yearly bets from the "Side Bets" tab, with a live wins tally ---------- */
let SB=null, SBMSG='', SBSEASON=null;
function addSideBetMenu(){ const m=document.getElementById('menu'); if(!m||document.getElementById('sbmenu')) return;
  const b=document.createElement('button'); b.className='mitem'; b.id='sbmenu'; b.textContent='🤝 Side Bets';
  b.onclick=()=>{ toggleMenu(false); openSideBets(); };
  const g=document.getElementById('gmenu'), sep=m.querySelector('.msep'); m.insertBefore(b,g?g.nextSibling:(sep||null)); }
function openSideBets(){
  if(D&&D.archived) SBSEASON=String(D.season);
  let el=document.getElementById('sbmodal');
  if(!el){ el=document.createElement('div'); el.id='sbmodal'; el.className='modal hidden';
    el.innerHTML='<div class="sheetm"><div class="mhead"><button onclick="closeSideBets()">✕ Close</button><b>Side Bets</b><span style="width:60px"></span></div><div class="mbody" id="sbbody"></div></div>';
    el.addEventListener('click',e=>{ if(e.target===el) closeSideBets(); }); document.body.appendChild(el); }
  el.classList.remove('hidden'); document.body.style.overflow='hidden'; SBMSG=''; drawSideBets();
  google.script.run.withSuccessHandler(j=>{ SB=JSON.parse(j); drawSideBets(); })
    .withFailureHandler(e=>{ SBMSG=`<span class="moved">⚠️ ${esc(e.message)}</span>`; drawSideBets(); }).getSideBets(); }
function closeSideBets(){ const el=document.getElementById('sbmodal'); if(el) el.classList.add('hidden'); document.body.style.overflow=''; }
let SBWHO='';
const sbAmt=a=>a===''||a==null?'':typeof a==='number'?'$'+a.toLocaleString():esc(a);
const sbMoney=v=>(v>0?'+':v<0?'−':'')+'$'+Math.abs(v).toLocaleString();
function sbNet(bets,n){ let net=0, settled=0, items=[];
  bets.forEach(b=>{ const v=(b.money||{})[n]||0; net+=v; if(b.settled) settled+=v;
    (b.items||[]).forEach(i=>{ if(i.winN.indexOf(n)>=0) items.push({dir:'gets',what:i.what,from:i.lose}); if(i.loseN.indexOf(n)>=0) items.push({dir:'owes',what:i.what,to:i.win}); }); });
  return {net,settled,items}; }
function sbIn(b,n){ return (b.rows||[]).some(x=>x.aN.indexOf(n)>=0||x.bN.indexOf(n)>=0); }
function sbRow(b,x){ const who=SBWHO, mine=who&&(x.aN.indexOf(who)>=0||x.bN.indexOf(who)>=0);
  if(who&&!mine&&b.rows.length>1) return '';
  const side=(k)=>{ const lab=k==='a'?x.a:x.b, v=k==='a'?x.av:x.bv, sub=k==='a'?x.as:x.bs, on=x.lead===k;
    return `<div class="sbs${on?' lead':''}"><div class="sbsl"><b>${esc(lab)}</b><span class="sbtot">${v===''||v==null?'':esc(String(v))}</span></div>${sub?`<div class="sbmem">${esc(sub)}</div>`:''}</div>`; };
  return `<div class="sbmu">${side('a')}<span class="sbvs">vs</span>${side('b')}</div>`; }
function drawSideBets(){
  const el=document.getElementById('sbbody'); if(!el) return;
  if(!SB){ el.innerHTML=(SBMSG?`<div class="sec">${SBMSG}</div>`:'')+(SBMSG?'':spinner('Loading side bets…',1)); return; }
  const seasons=[...new Set(SB.bets.map(b=>String(b.season)).concat(String(SB.season)))].sort((a,b)=>b-a);
  const cur=SBSEASON||String(SB.season), all=SB.bets.filter(b=>String(b.season)===cur);
  const ppl=[...new Set(all.flatMap(b=>(b.rows||[]).flatMap(x=>x.aN.concat(x.bN))))].sort((a,b)=>a.localeCompare(b));
  if(SBWHO&&ppl.indexOf(SBWHO)<0) SBWHO='';
  const bets=SBWHO?all.filter(b=>sbIn(b,SBWHO)):all;
  let h=`<div class="sbtop"><label class="grpsel${SBWHO?' on':''}"><select aria-label="Person" onchange="SBWHO=this.value;drawSideBets()"><option value="">Everyone</option>${ppl.map(n=>`<option${n===SBWHO?' selected':''}>${esc(n)}</option>`).join('')}</select></label>
    ${seasons.length>1?`<label class="grpsel"><select aria-label="Season" onchange="SBSEASON=this.value;drawSideBets()">${seasons.map(s=>`<option${s===cur?' selected':''}>${s}</option>`).join('')}</select></label>`:''}</div>`;
  if(SBMSG) h+=`<div class="sec">${SBMSG}</div>`;
  // totals: one person's net, or everyone's nets
  if(SBWHO){ const t=sbNet(bets,SBWHO);
    h+=`<div class="sec sbsum"><div class="sbsl"><b>${esc(SBWHO)} as the bets stand</b><span class="sbnet ${t.net>0?'up':t.net<0?'dn':''}">${sbMoney(t.net)}</span></div>
      <div class="muted" style="font-size:12.5px">${t.net>0?'Would collect $'+t.net:t.net<0?'Would pay $'+Math.abs(t.net):'All square'} across ${bets.length} bet${bets.length===1?'':'s'}${t.settled?` · settled so far ${sbMoney(t.settled)}`:''}</div>
      ${t.items.map(i=>`<div class="sbitem">${i.dir==='gets'?'🎁 Gets':'📦 Owes'} ${esc(i.what)} ${i.dir==='gets'?'from '+esc(i.from):'to '+esc(i.to)}</div>`).join('')}</div>`; }
  else { const nets=ppl.map(n=>({n,...sbNet(all,n)})).sort((a,b)=>b.net-a.net||a.n.localeCompare(b.n));   // everyone in any bet, $0 included
    if(nets.length) h+=`<div class="sec"><div class="cmphd">Where everyone stands</div><div class="sbnets">${nets.map(x=>`<button onclick="SBWHO='${esc(x.n).replace(/'/g,"\\'")}';drawSideBets()"><span>${esc(x.n)}</span><b class="${x.net>0?'up':x.net<0?'dn':''}">${x.net?sbMoney(x.net):'$0'}</b></button>`).join('')}</div>
      <div class="muted" style="font-size:12px;margin-top:6px">As the bets stand right now (open bets count whoever is ahead). Tap a name for their bets.</div></div>`; }
  h+=bets.length?bets.map(b=>{ const done=!!b.settled, mine=SBWHO?((b.money||{})[SBWHO]||0):null;
    return `<div class="sec sbbet${done&&!/^push$/i.test(b.winners)?' settled':''}"><div class="sbhd"><div><b>${esc(b.proposer||'—')}</b> <span class="muted">vs</span> <b>${esc(b.takers||'—')}</b><div class="sbkind">${esc(b.kind||'')}</div></div>
      <div style="text-align:right">${b.amount!==''?`<span class="sbamt">${sbAmt(b.amount)}</span>`:''}${mine!=null&&mine!==0?`<div class="sbmine ${mine>0?'up':'dn'}">${esc(SBWHO)} ${sbMoney(mine)}</div>`:''}</div></div>
      ${b.notes?`<div class="sbnote">${esc(b.notes)}</div>`:''}${b.note?`<div class="sbinfo">${esc(b.note)}</div>`:''}
      ${(b.rows||[]).map(x=>sbRow(b,x)).join('')}
      ${b.unknown&&b.unknown.length?`<div class="moved" style="font-size:12px;margin-top:4px">Not found: ${b.unknown.map(esc).join(', ')}</div>`:''}
      <div class="sbst ${done?'won':''}">${done?(/^push$/i.test(b.winners)?'🤝 Push — no winner':'🏆 Winner'+(/,|&| and /i.test(b.winners)?'s':'')+': '+esc(b.winners)):(b.rows&&b.rows.length?'⏳ Open — shaded side is ahead right now':'⏳ Open')}</div></div>`; }).join('')
    :`<div class="sec muted">No side bets for ${esc(cur)}${SBWHO?' with '+esc(SBWHO):''} yet.</div>`;
  h+=`<div class="foot">The commissioner keeps these on the Side Bets tab of the league spreadsheet.</div>`;
  el.innerHTML=h; }

/* ---------- Compare picks: pick 2+ people and a week; see where they differ and how much each can gain or lose ---------- */
let CMP=[], CMPW=null, CMPALL=false;
try{ CMP=JSON.parse(localStorage.getItem('gmpCompare')||'[]'); }catch(e){}
function addCompareMenu(){ const m=document.getElementById('menu'); if(!m||document.getElementById('cmpmenu')) return;
  const b=document.createElement('button'); b.className='mitem'; b.id='cmpmenu'; b.textContent='⚖️ Compare picks';
  b.onclick=()=>{ toggleMenu(false); openCompare(); };
  const sep=m.querySelector('.msep'); m.insertBefore(b,sep||null); }
function openCompare(){
  let el=document.getElementById('cmpmodal');
  if(!el){ el=document.createElement('div'); el.id='cmpmodal'; el.className='modal hidden';
    el.innerHTML='<div class="sheetm"><div class="mhead"><button onclick="closeCompare()">✕ Close</button><b>Compare picks</b><span style="width:60px"></span></div><div class="mbody" id="cmpbody"></div></div>';
    el.addEventListener('click',e=>{ if(e.target===el) closeCompare(); }); document.body.appendChild(el); }
  CMPW=WEEK; CMP=CMP.filter(n=>people().indexOf(n)>=0);
  if(!CMP.length&&ME&&people().indexOf(ME)>=0) CMP=[ME];
  el.classList.remove('hidden'); document.body.style.overflow='hidden'; drawCompare(); }
function closeCompare(){ const el=document.getElementById('cmpmodal'); if(el) el.classList.add('hidden'); document.body.style.overflow=''; }
function cmpTog(i){ const n=people()[i], k=CMP.indexOf(n); k>=0?CMP.splice(k,1):CMP.push(n);
  try{ localStorage.setItem('gmpCompare',JSON.stringify(CMP)); }catch(e){} drawCompare(); }
function cmpWeek(d){ const ws=D.weeks, i=ws.indexOf(CMPW)+d; if(i>=0&&i<ws.length){ CMPW=ws[i]; drawCompare(); } }
// points a pick earns for a given result: 1 for a correct pick, 2 for a correct push
function cmpPts(p,res){ return p&&p===res?(res==='Push'?2:1):0; }
function drawCompare(){
  const el=document.getElementById('cmpbody'); if(!el) return;
  const w=CMPW, all=people(), sel=CMP.filter(n=>all.indexOf(n)>=0);
  const gs=D.games.filter(g=>g.week===w).sort((a,b)=>sheetIdx(a)-sheetIdx(b));
  const pk=(g,n)=>(D.pickMap[g.week+'|'+g.game]||{})[n]||'';
  const fin=g=>g.status==='Final'&&g.winner;
  let h=`<div class="cmpwk"><button onclick="cmpWeek(-1)" ${D.weeks.indexOf(w)<=0?'disabled':''}>‹</button><b>Week ${w}</b><button onclick="cmpWeek(1)" ${D.weeks.indexOf(w)>=D.weeks.length-1?'disabled':''}>›</button></div>
    <div class="sec"><div class="muted" style="font-size:13px;margin-bottom:6px">Tap two or more people. The first one you tap is who everyone else is measured against.</div>
    <div class="cmpppl">${all.map((n,i)=>{ const k=sel.indexOf(n); return `<button class="${k>=0?'on':''}${k===0?' base':''}" onclick="cmpTog(${i})">${esc(n)}${n===ME?' (you)':''}</button>`; }).join('')}</div>
    ${sel.length?`<button class="linkbtn" style="margin-top:6px" onclick="CMP=[];try{localStorage.setItem('gmpCompare','[]')}catch(e){};drawCompare()">Clear</button>`:''}</div>`;
  if(sel.length<2){ el.innerHTML=h+`<div class="sec muted">Pick at least two people to compare.</div>`; return; }
  const seen=gs.filter(g=>sel.some(n=>pk(g,n)));
  if(!seen.length){ el.innerHTML=h+`<div class="sec muted">Week ${w} picks aren't visible yet — they show once the league sheet is revealed or the game kicks off.</div>`; return; }
  // pair summaries vs the first person
  const base=sel[0];
  const pair=o=>{ let diff=0,same=0,now=0,lo=0,hi=0,left=0,hidden=0,proj=0,live=0;
    gs.forEach(g=>{ const a=pk(g,base), b=pk(g,o); if(!a||!b){ if(!picksVisible(g)) hidden++; return; }
      if(a===b){ same++; return; } diff++;
      if(fin(g)) now+=cmpPts(a,g.winner)-cmpPts(b,g.winner);
      else { left++; const lr=liveRes(g); if(lr){ live++; proj+=cmpPts(a,lr)-cmpPts(b,lr); } const ds=[g.away,g.home,'Push'].map(r=>cmpPts(a,r)-cmpPts(b,r)); lo+=Math.min(...ds); hi+=Math.max(...ds); } });
    return {diff,same,now,lo:now+lo,hi:now+hi,left,hidden,live,proj:now+proj}; };
  const sg=v=>v>0?'+'+v:v<0?'−'+Math.abs(v):'even';
  h+=`<div class="sec"><div class="cmphd">${esc(base)} vs…</div>${sel.slice(1).map(o=>{ const r=pair(o), wk=n=>D.wkPts[w+'|'+n]||0, pl=v=>v+(v===1?' pt':' pts');
    return `<div class="cmprow"><div class="cmpn"><b>${esc(o)}</b><span class="muted"> · ${esc(base)} ${pl(wk(base))}, ${esc(o)} ${pl(wk(o))}</span></div>
      <div class="cmpfacts"><span><b>${r.diff}</b> different</span><span><b>${r.same}</b> same</span>
      <span class="${r.now>0?'up':r.now<0?'dn':''}">so far <b>${sg(r.now)}</b></span>
      ${r.live?`<span class="cmpproj">if scores hold <b>${sg(r.proj)}</b></span>`:''}
      ${r.left?`<span>${r.left} left: ${esc(base)} ends <b>${sg(r.lo)}</b> to <b>${sg(r.hi)}</b></span>`:`<span>${r.diff?'all decided':''}</span>`}</div>
      ${r.hidden?`<div class="muted" style="font-size:12px">${r.hidden} game${r.hidden>1?'s':''} still hidden</div>`:''}</div>`; }).join('')}
    <div class="muted" style="font-size:12px;margin-top:6px">+ means ${esc(base)} is ahead. A correct pick is 1 point, a correct push 2.</div></div>`;
  // game-by-game table
  const rows=gs.filter(g=>{ const ps=sel.map(n=>pk(g,n)); return ps.some(Boolean)&&(CMPALL||new Set(ps).size>1); });
  const cell=(g,n)=>{ const p=pk(g,n); if(!p) return `<td class="muted">${picksVisible(g)?'—':'🔒'}</td>`;
    const lr=liveRes(g), st=fin(g)?(p===g.winner?'ok':'bad'):(lr&&p===lr?'livecov':'');   // live: blue if this pick is winning right now
    return `<td class="${st}${p==='Push'?' pu':''}">${p==='Push'?'Push':(logo(p)||esc((D.abbrs||{})[p]||p))}</td>`; };
  h+=`<div class="sec"><div class="cmphd" style="display:flex;justify-content:space-between;align-items:center">${CMPALL?'All games':'Games where they differ'} <button class="linkbtn" onclick="CMPALL=!CMPALL;drawCompare()">${CMPALL?'Only differences':'Show all games'}</button></div>
    ${rows.length?`<div class="cmptw"><table class="cmpt"><thead><tr><th>Game</th>${sel.map(n=>`<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>${rows.map(g=>{
      const ab=t=>esc((D.abbrs||{})[t]||t);
      const hasSc=g.as!==''&&g.as!=null&&g.hs!==''&&g.hs!=null, lr=liveRes(g);
      const tm=t=>{ const sc=t===g.away?g.as:g.hs, adj=adjOf(g,t), on=lr===t;
        return `<div class="cmpsc${on?' on':''}">${ab(t)} <b>${hasSc?sc:''}</b>${hasSc&&adj!==''&&Number(adj)!==Number(sc)?` <span class="muted">adj ${adj}</span>`:''}</div>`; };
      return `<tr><td class="gm">${tm(g.away)}${tm(g.home)}<div class="muted">${fin(g)?(g.winner==='Push'?'Push':'Final · '+ab(g.winner)+' covered'):isLive(g.status)?`<span class="moved">${esc(g.status)}</span>${lr==='Push'?' · even vs spread':''}`:'Not started'}</div></td>${sel.map(n=>cell(g,n)).join('')}</tr>`; }).join('')}</tbody></table></div>`
      :`<div class="muted">They picked every visible game the same way.</div>`}</div>`;
  el.innerHTML=h; }

/* ---------- Seasons: look back at a finished season (read-only), from its saved workbook ---------- */
const seasonName=s=>s+'-'+String(Number(s)+1).slice(2);
function seasonChip(){ if(!D||!D.seasons||D.seasons.length<2) return '';
  return `<label class="grpsel${D.archived?' on':''}"><select aria-label="Season" onchange="setSeason(this.value)">${D.seasons.map(s=>`<option value="${s}"${s===D.season?' selected':''}>${seasonName(s)}${s===D.liveSeason?'':' season'}</option>`).join('')}</select></label>`; }
let SEASONBUSY=false;
function setSeason(s){ s=Number(s); if(!D||SEASONBUSY||s===D.season) return; SEASONBUSY=true;
  const app=document.getElementById('app'); if(app) app.innerHTML=`<div class="loading">Loading the ${seasonName(s)} season…</div>`;
  const back=()=>{ SEASONBUSY=false; };
  google.script.run.withSuccessHandler(j=>{ back(); HS={}; GSEL=new Set(); SBSEASON=null; load(j); if(!D.archived){ WEEKAUTO=true; WEEK=autoHomeWeek(); render(); } })
    .withFailureHandler(e=>{ back(); alert('Couldn’t load that season: '+e.message); render(); })
    .getAppData(s===D.liveSeason?null:s); }
function seasonBanner(){ if(!D||!D.archived) return '';
  return `<div class="pastbar"><span>📅 Looking back at <b>${seasonName(D.season)}</b> · final results, read only</span><button onclick="setSeason(${D.liveSeason})">Back to ${seasonName(D.liveSeason)}</button></div>`; }
function addSeasonMenu(){ const m=document.getElementById('menu'); if(!m) return; let b=document.getElementById('seasmenu');
  if(!D||!D.seasons||D.seasons.length<2){ if(b) b.remove(); return; }
  if(!b){ b=document.createElement('button'); b.className='mitem'; b.id='seasmenu'; b.onclick=()=>{ toggleMenu(false); openSeasons(); };
    const sep=m.querySelector('.msep'); m.insertBefore(b,sep||null); }
  b.textContent='📅 Past seasons'; }
function openSeasons(){
  let el=document.getElementById('seasmodal');
  if(!el){ el=document.createElement('div'); el.id='seasmodal'; el.className='modal hidden';
    el.innerHTML='<div class="sheetm"><div class="mhead"><button onclick="closeSeasons()">✕ Close</button><b>Seasons</b><span style="width:60px"></span></div><div class="mbody" id="seasbody"></div></div>';
    el.addEventListener('click',e=>{ if(e.target===el) closeSeasons(); }); document.body.appendChild(el); }
  document.getElementById('seasbody').innerHTML=`<div class="muted" style="font-size:13px;margin:0 0 10px">Look back at a finished season: standings, every week's picks, pushes, HTC and money, as it ended.</div>`+
    D.seasons.map(s=>`<button class="seasbtn${s===D.season?' on':''}" onclick="closeSeasons();setSeason(${s})"><b>${seasonName(s)}</b><span>${s===D.liveSeason?'This season':'Final results'}</span></button>`).join('');
  el.classList.remove('hidden'); document.body.style.overflow='hidden'; }
function closeSeasons(){ const el=document.getElementById('seasmodal'); if(el) el.classList.add('hidden'); document.body.style.overflow=''; }
function renderPastPick(){ return `<div class="sec" style="text-align:center"><h3>${seasonName(D.season)} is over</h3><div class="muted" style="font-size:13px;margin-bottom:10px">Picks are only made in the current season.</div><button class="cmpbtn" onclick="setSeason(${D.liveSeason})">Go to ${seasonName(D.liveSeason)}</button></div>`; }
// Home for a past season: champion, podium, money and weeks won, from the season's final standings
function renderPastHome(){
  const S=(D.standings||[]).slice().sort((a,b)=>a[0]-b[0]); if(!S.length) return '<div class="sec muted">No standings saved for this season.</div>';
  const top=S[0][2], champs=S.filter(r=>r[2]===top).map(r=>r[1]);
  const by=(i,dir)=>S.slice().sort((a,b)=>dir*(Number(b[i])-Number(a[i])))[0];
  const rich=by(5,1), poor=by(5,-1), wk=by(4,1), last=S[S.length-1];
  const money=v=>(v>0?'+$':v<0?'−$':'$')+Math.abs(Number(v)||0);
  return `<div class="wkwin"><div class="wkwl">${seasonName(D.season)} Champion</div><div class="wkwn">${esc(champs.join(' & '))}</div><div class="muted" style="margin-top:4px">${top} points</div></div>
    <div class="sec"><div class="cmphd">Final top 5</div>${S.slice(0,5).map(r=>`<div class="pastrow"><span class="pr">${r[0]}</span><b>${esc(r[1])}</b><span>${r[2]} pts</span><span class="${Number(r[5])>0?'up':Number(r[5])<0?'dn':''}">${money(r[5])}</span></div>`).join('')}</div>
    <div class="sec pastfacts">
      <div><span class="muted">Biggest winner</span><b>${esc(rich[1])}</b><span class="up">${money(rich[5])}</span></div>
      <div><span class="muted">Most weeks won</span><b>${esc(wk[1])}</b><span>${wk[4]} week${Number(wk[4])===1?'':'s'}</span></div>
      <div><span class="muted">Biggest loser</span><b>${esc(poor[1])}</b><span class="dn">${money(poor[5])}</span></div>
      <div><span class="muted">Last place</span><b>${esc(last[1])}</b><span>${last[2]} pts</span></div></div>
    <div class="pastnav"><button onclick="tab('stand')">Final standings</button><button onclick="tab('week')">Week by week</button><button onclick="tab('push')">Pushes</button><button onclick="tab('htc')">HTC</button></div>`; }


/* =====================================================================================
   MODERN REDESIGN (dev) — Home hero, More screen, team-color accents
   ===================================================================================== */
const $money=v=>{ v=Number(v)||0; return (v>0?'+$':v<0?'−$':'$')+Math.abs(v).toLocaleString(); };
function podSub(r,kind,top){ if(!r) return '';
  return kind==='win'?`${r[4]} week${Number(r[4])===1?'':'s'} won · ${$money(r[5])}`:`${top-Number(r[2])} back · holding the stein`; }

/* ---- team-color accents: each phone picks a team; the app takes the team color that stands out best ---- */
function hexRgb(h){ h=String(h||'').replace('#',''); if(h.length===3) h=h.split('').map(c=>c+c).join(''); const n=parseInt(h,16); return isNaN(n)?null:[n>>16&255,n>>8&255,n&255]; }
function rgbHex(c){ return '#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join(''); }
function lum(c){ const f=v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }; return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]); }
function contrast(a,b){ const x=lum(a), y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
function mix(c,t,k){ return c.map((v,i)=>v+(t[i]-v)*k); }
function chroma(c){ return Math.max(...c)-Math.min(...c); }
function isDark(){ return THEME==='dark'||(THEME!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches); }
let MYTEAM=null; try{ MYTEAM=localStorage.getItem('gmpTeam'); }catch(e){}
function applyAccent(){
  const r=document.documentElement.style;
  const TV=['--accent','--accentInk','--navy','--onAccent','--bg','--head','--line','--card','--chip','--band','--bandAlt','--thead','--stripeA','--stripeB'];
  if(!MYTEAM||!D||!D.colors||!D.colors[MYTEAM]){ TV.forEach(k=>r.removeProperty(k)); document.documentElement.classList.remove('teamed'); return; }
  const dark=isDark(), bg=dark?[10,15,26]:[244,246,250];
  const cands=[D.colors[MYTEAM],(D.colors2||{})[MYTEAM]].map(hexRgb).filter(Boolean);
  // the color that pops: enough chroma and the most contrast with the background (white/black/grey count less)
  // the team's main color, unless it nearly disappears on this background (navy on night) or is grey/white/black
  // lead with the team's more vivid color (Broncos orange, Seahawks green, Packers gold); the darker one becomes the header band
  const vivid=c=>chroma(c)+.5*Math.max(...c);
  let best=cands.slice().sort((a,b)=>vivid(b)-vivid(a))[0];
  let fill=best; for(let k=0;k<12&&contrast(fill,bg)<3;k++) fill=mix(fill,dark?[255,255,255]:[0,0,0],.12);   // buttons, bars
  let ink=fill;  for(let k=0;k<16&&contrast(ink,dark?[18,26,42]:[255,255,255])<4.5;k++) ink=mix(ink,dark?[255,255,255]:[0,0,0],.1);   // text
  const on=contrast(fill,[255,255,255])>=contrast(fill,[10,15,26])?'#FFFFFF':'#0A0F1A';
  r.setProperty('--accent',rgbHex(fill)); r.setProperty('--accentInk',rgbHex(ink)); r.setProperty('--navy',rgbHex(ink)); r.setProperty('--onAccent',on);
  // team look: a light (or dark) wash of the team color everywhere, and the team's deep color as the Home header band
  const deep=cands.slice().sort((a,b)=>lum(a)-lum(b))[0], bright=best;
  const W=[255,255,255], K=[10,15,26];
  let band=deep; if(dark&&contrast(band,K)<1.35) band=mix(bright,[0,0,0],.55);     // navy on night: use a dark shade of the bright color
  if(contrast(band,W)<4.5) band=mix(band,[0,0,0],.35);                               // white text must read on the band
  if(dark){ r.setProperty('--bg',rgbHex(mix(K,bright,.06))); r.setProperty('--head',rgbHex(mix(K,bright,.06))); r.setProperty('--card',rgbHex(mix([18,26,42],bright,.07)));
            r.setProperty('--line',rgbHex(mix([30,39,56],bright,.18))); r.setProperty('--chip',rgbHex(mix([27,36,54],bright,.10))); }
  else    { r.setProperty('--bg',rgbHex(mix(W,bright,.07))); r.setProperty('--head',rgbHex(mix(W,bright,.07))); r.setProperty('--line',rgbHex(mix(W,bright,.22)));
            r.setProperty('--chip',rgbHex(mix(W,bright,.12))); let th=deep; for(let k=0;k<10&&contrast(th,mix(W,bright,.07))<7;k++) th=mix(th,[0,0,0],.15); r.setProperty('--thead',rgbHex(th)); }
  r.setProperty('--band',rgbHex(band)); r.setProperty('--bandAlt',rgbHex(mix(band,bright,.25)));
  r.setProperty('--stripeA',rgbHex(bright)); r.setProperty('--stripeB',rgbHex(deep));
  document.documentElement.classList.add('teamed');
}
(function(){ const _at=applyTheme; applyTheme=function(){ _at.apply(this,arguments); setTimeout(applyAccent,0); }; })();
try{ matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>setTimeout(applyAccent,0)); }catch(e){}
function setTeam(t){ MYTEAM=t||null; try{ t?localStorage.setItem('gmpTeam',t):localStorage.removeItem('gmpTeam'); }catch(e){} savePrefs({team:MYTEAM||''}); applyAccent(); render(); if(document.getElementById('moremodal')&&!document.getElementById('moremodal').classList.contains('hidden')) drawMore(); }

/* ---- Home hero: picks countdown, make-picks button, your season, season leader ---- */
function homeHero(){
  if(!D||D.archived) return '';
  const auto=autoHomeWeek(); if(HOMEW!=null&&HOMEW!==auto) return '';
  const w=pickWeek(), gs=D.games.filter(g=>g.week===w), sched=HS[w];
  if(!sched) loadSchedule(w);
  if(ME&&MYPIN&&SELWK!==w) loadMine(w);
  const now=Date.now(), kicks=(Array.isArray(sched)?sched:[]).map(e=>new Date(e.date).getTime()).filter(t=>t>now).sort((a,b)=>a-b);
  const next=kicks[0]||null, picked=ME&&SELWK===w&&MYLOADED?Object.keys(ORIG||{}).filter(k=>ORIG[k]).length:null;
  const first=((D.bookies||[]).find(b=>b.name===ME)||{}).first||ME;
  const day=next?new Date(next).toLocaleDateString([], {weekday:'long'}):'';
  const S=D.standings||[], me=S.find(r=>r[1]===ME), lead=S[0];
  let h=`<div class="hero"><div class="hband"><div class="hhi">Week ${w}${bookieName(w)?' · Bookie: '+esc(bookieName(w)):''}</div>
    <h2 class="hh1">${ME?'Hey '+esc(first)+', ':''}${next?'picks lock '+esc(day):'this week’s games are underway'}</h2>`;
  if(next) h+=`<div class="hcard"><div class="hrow"><span class="hlbl">Next pick locks in</span>${picked!=null?`<span class="hprog">${picked} of ${gs.length} picked</span>`:''}</div>
      <div class="hcd" data-lock="${next}">${lockTiles(next-now)}</div>
      <button class="hcta" onclick="tab('pick')">${ME?(picked===gs.length?'Review my picks':'Make my picks'):'Sign in to pick'} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`;
  h+='</div>';                                              // end of the band (team header on Home)
  if(me){ const rank=me[0], sfx=n=>n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th';
    h+=`<div class="hstats"><div><span>Rank</span><b>${rank}${sfx(rank)}</b><i>of ${S.length}</i></div><div><span>Points</span><b>${me[2]}</b><i>${me[3]?Math.abs(me[3])+' back':'leading'}</i></div><div><span>Won/Lost</span><b>${$money(me[5])}</b><i>${Number(me[5])>0?'up':Number(me[5])<0?'down':'even'}</i></div></div>`; }
  if(lead) h+=`<div class="hlead"><span class="hcup">${cupSVG()}</span><div><span>Season leader</span><b>${esc(lead[1])} · ${lead[2]} pts</b></div><em>${$money(lead[5])}</em></div>`;
  return h+'</div>';
}
function lockTiles(ms){ ms=Math.max(0,ms); const d=Math.floor(ms/864e5), hh=Math.floor(ms/36e5)%24, mm=Math.floor(ms/6e4)%60, ss=Math.floor(ms/1e3)%60, p=n=>String(n).padStart(2,'0');
  const t=d>0?[[d,'days'],[hh,'hours'],[mm,'min']]:[[hh,'hours'],[mm,'min'],[ss,'sec']];
  return t.map(([v,l])=>`<div><b>${p(v)}</b><span>${l}</span></div>`).join(''); }
setInterval(()=>{ document.querySelectorAll('.hcd[data-lock]').forEach(el=>{ const ms=Number(el.dataset.lock)-Date.now(); if(ms<=0){ if(TAB==='home') render(); } else el.innerHTML=lockTiles(ms); }); },1000);
(function(){ const _rh=renderHome; renderHome=function(){ return homeHero()+_rh.apply(this,arguments); }; })();
(function(){ const _r=render; render=function(){ const r=_r.apply(this,arguments);
  document.documentElement.classList.toggle('teamhome',TAB==='home'&&!!document.querySelector('.hero')); return r; }; })();

/* ---- More screen (replaces the ☰ dropdown) ---- */
const MI={board:'<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>',
  push:'<path d="M7 7h10v10H7z"/><path d="M4 12h3M17 12h3"/>',htc:'<path d="M12 3v18M5 8l7-5 7 5"/><circle cx="12" cy="15" r="3"/>',
  bets:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',cmp:'<path d="M12 3v18M5 7l-3 6h6zM19 7l-3 6h6z"/><path d="M5 7h14"/>',
  ff:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.7"/>',
  past:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',team:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>'};
function moreRow(k,label,sub,act,right){ return `<button class="mrow" onclick="${act}"><span class="mic"><svg viewBox="0 0 24 24" aria-hidden="true">${MI[k]}</svg></span><span class="mtx"><b>${label}</b><i>${sub}</i></span>${right||''}<svg class="mchev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`; }
function openMore(){
  let el=document.getElementById('moremodal');
  if(!el){ el=document.createElement('div'); el.id='moremodal'; el.className='modal hidden';
    el.innerHTML='<div class="sheetm"><div class="mhead"><button onclick="closeMore()">✕ Close</button><b>More</b><span style="width:60px"></span></div><div class="mbody" id="morebody"></div></div>';
    el.addEventListener('click',e=>{ if(e.target===el) closeMore(); }); document.body.appendChild(el); }
  el.classList.remove('hidden'); document.body.style.overflow='hidden'; drawMore(); }
function closeMore(){ const el=document.getElementById('moremodal'); if(el) el.classList.add('hidden'); document.body.style.overflow=''; }
function drawMore(){
  const el=document.getElementById('morebody'); if(!el||!D) return;
  const b=(D.bookies||[]).find(x=>x.name===ME), full=b?((b.first||ME)+' '+(b.last||'')).trim():ME;
  const unseen=(D.boardLatest||'')&&(D.boardLatest>boardSeen());
  const go=(fn)=>`closeMore();${fn}`;
  let h=`<div class="macct">${ME?`<span class="mav">${esc(String(ME)[0]||'?')}</span><div><b>${esc(full)}</b><i>${isGuest(ME)?'Friends &amp; Family guest':'Member'}${b&&b.week?' · Bookie Week '+b.week:''}</i></div><button onclick="closeMore();signOut()">Sign out</button>`
      :`<span class="mav">?</span><div><b>Not signed in</b><i>Sign in to make picks and post</i></div><button onclick="closeMore();openSignin()">Sign in</button>`}</div>
    <div class="mlab">League</div><div class="mlist">`+
    moreRow('board','Message board','Week threads, sheets and posts',go('openBoard()'),unseen?'<span class="mbadge">New</span>':'')+
    moreRow('push','Pushes','Correct pushes +$85 · missed −$5',go("tab('push')"))+
    moreRow('htc','Hind Tit Club','3 points or fewer in a week',go("tab('htc')"))+
    moreRow('bets','Side Bets','Where everyone stands right now',go('openSideBets()'))+
    moreRow('cmp','Compare picks','See who you can gain on this week',go('openCompare()'))+
    (typeof openGuests==='function'&&ME&&!isGuest(ME)?moreRow('ff','Friends &amp; Family','Guests and requests',go('openGuests()')):'')+
    (D.seasons&&D.seasons.length>1?moreRow('past','Past seasons','Look back at a finished season',go('openSeasons()')):'')+
    moreRow('team','Team colors',MYTEAM?esc(MYTEAM)+' colors on this phone':'Use your team’s colors in the app','drawTeams()',MYTEAM&&D.logos[MYTEAM]?`<img class="mteam" src="${D.logos[MYTEAM]}" alt="">`:'')+
    `</div><div class="mlab">Appearance</div><div class="seg mseg2">${[['auto','Auto'],['light','Day'],['dark','Night']].map(([k,l])=>`<button class="${THEME===k?'on':''}" onclick="setTheme('${k}');drawMore()">${l}</button>`).join('')}</div>
    <button class="mrefresh" onclick="closeMore();quietRefresh(true)">↻ Refresh scores</button>
    <div class="mlab">Coming soon</div><div class="msoon"><span>League info</span><span>Hall of Champions</span><span>By-Laws</span></div>`;
  el.innerHTML=h; }
function drawTeams(){
  const el=document.getElementById('morebody'); if(!el||!D) return;
  const teams=Object.keys(D.colors||{}).sort((a,b)=>a.localeCompare(b));
  el.innerHTML=`<button class="mback" onclick="drawMore()">‹ More</button><h3 style="margin:6px 4px 2px">Team colors</h3>
    <div class="muted" style="font-size:13px;margin:0 4px 12px">Pick your team and the app takes on its colors on this phone. Everyone can choose their own.</div>
    <div class="tgrid"><button class="tpick${!MYTEAM?' on':''}" onclick="setTeam(null);drawTeams()"><span class="tsw" style="background:#FB6A2B"></span><b>Go My Picks orange</b></button>`+
    teams.map(t=>`<button class="tpick${MYTEAM===t?' on':''}" onclick="setTeam('${esc(t).replace(/'/g,"\\'")}');drawTeams()">${D.logos[t]?`<img src="${D.logos[t]}" alt="">`:''}<span class="tsw" style="background:${esc(D.colors[t])}"></span><span class="tsw" style="background:${esc((D.colors2||{})[t]||D.colors[t])}"></span><b>${esc(t)}</b></button>`).join('')+'</div>'; }
// the ☰ button and a new More tab open the More screen; Pushes and HTC move into it
toggleMenu=function(force){ if(force===false){ const m=document.getElementById('menu'); if(m) m.hidden=true; return; } openMore(); };
(function(){ const tabs=document.querySelector('header .tabs'); if(!tabs||document.getElementById('tMore')) return;
  const b=document.createElement('button'); b.id='tMore'; b.textContent='More'; b.onclick=openMore; tabs.appendChild(b); })();
(function(){ const _ld=load_; load_=function(j){ _ld.apply(this,arguments); applyAccent(); }; })();

/* ---- preferences saved to the signed-in person (team colors, Day/Night), so they stick on every device ---- */
let PREFFOR=null;
function savePrefs(p){ if(!ME||!MYPIN) return; try{ google.script.run.withFailureHandler(()=>{}).setMyPrefs(ME,MYPIN,p); }catch(e){} }
function loadPrefs(){
  if(!ME||!MYPIN||PREFFOR===ME) return; PREFFOR=ME; const who=ME;
  google.script.run.withSuccessHandler(j=>{ if(ME!==who) return; let p={}; try{ p=JSON.parse(j)||{}; }catch(e){}
      // saved choice wins; a choice made on this phone before it was saved goes up to the account
      if('team' in p){ MYTEAM=p.team||null; try{ MYTEAM?localStorage.setItem('gmpTeam',MYTEAM):localStorage.removeItem('gmpTeam'); }catch(e){} }
      else if(MYTEAM) savePrefs({team:MYTEAM});
      if(p.theme){ THEME=p.theme; try{ localStorage.setItem('pickemTheme',THEME); }catch(e){} }
      else if(THEME&&THEME!=='auto') savePrefs({theme:THEME});
      applyTheme(); applyAccent(); render(); })
    .withFailureHandler(()=>{ PREFFOR=null; }).getMyPrefs(ME,MYPIN); }
(function(){ const _st=setTheme; setTheme=function(t){ _st.apply(this,arguments); savePrefs({theme:t}); }; })();
(function(){ const _sl=syncLogin; syncLogin=function(){ const r=_sl.apply(this,arguments); if(!ME) PREFFOR=null; else setTimeout(loadPrefs,0); return r; }; })();
(function(){ const _ld2=load_; load_=function(){ const r=_ld2.apply(this,arguments); setTimeout(loadPrefs,0); return r; }; })();

/* =====================================================================================
   HOLIDAY THEMES (dev) — Thanksgiving, Christmas, New Year's. Each turns on by date
   (holiday week, or extended), dresses every screen with an animated scene, and hands
   back to the team colors after. Settings live under More → Holiday themes.
   ===================================================================================== */
const HOLIBASE=((document.currentScript&&document.currentScript.src)||'https://zagaz15-lgtm.github.io/gomypicks/dev/app.js').replace(/app\.js.*$/,'')+'holiday/';
const HOLI={
  thx:{name:'Thanksgiving',chip:'Thanksgiving',dark:true,accent:'#E8861A',on:'#1F1206',top:'#3B1A0B',
       sky:'linear-gradient(180deg,#3B1A0B 0%,#6B2C10 45%,#A2481A 100%)',swatch:'linear-gradient(160deg,#4A2511,#E8861A)'},
  xmas:{name:'Christmas',chip:'Christmas',accent:'#D62D20',accentN:'#EF4B3F',on:'#FFFFFF',top:'#050E1E',topD:'#8FB0C8',
       sky:'linear-gradient(180deg,#050E1E 0%,#0B2238 45%,#1B3E52 75%,#2C5366 100%)',skyD:'linear-gradient(180deg,#8FB0C8 0%,#BCD3E2 40%,#E3EDF4 75%,#F4F8FB 100%)',
       swatch:'linear-gradient(160deg,#0B3B2C,#D62D20)'},
  nye:{name:'New Year’s',chip:'New Year’s',dark:true,accent:'#E2B33C',on:'#14110A',top:'#03040F',
       sky:'linear-gradient(180deg,#03040F 0%,#0B0F2E 50%,#1C1F4A 100%)',swatch:'linear-gradient(160deg,#0B0F2E,#E2B33C)'}};
const HOLIKEYS=['thx','xmas','nye'];
// each holiday's dates: [holiday week], [extended]
function thanksgivingDay(y){ const d=new Date(y,10,1); const first=(4-d.getDay()+7)%7; return new Date(y,10,1+first+21); }
function holiRanges(key,now){
  const y=now.getFullYear(), day=(Y,M,D)=>new Date(Y,M,D), end=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),23,59,59);
  if(key==='thx'){ const t=thanksgivingDay(y); return {week:[day(y,10,t.getDate()-3),end(day(y,10,t.getDate()+3))],ext:[day(y,10,1),end(day(y,10,t.getDate()+3))]}; }
  if(key==='xmas') return {week:[day(y,11,20),end(day(y,11,27))],ext:[day(y,11,1),end(day(y,11,27))]};
  const yy=now.getMonth()===11?y:y-1;           // New Year's runs from Dec 28 into the new year
  return {week:[day(yy,11,28),end(day(yy+1,0,4))],ext:[day(yy,11,28),end(day(yy+1,1,15))]};   // extended: through the end of the season
}
const fmtD=d=>d.toLocaleDateString([], {weekday:'short',month:'short',day:'numeric'}), fmtS=d=>d.toLocaleDateString([], {month:'short',day:'numeric'});
let HOLIPREF={on:true,thx:'week',xmas:'ext',nye:'week'}, HOLIPREV='';
try{ const s=JSON.parse(localStorage.getItem('gmpHoli')||'null'); if(s) HOLIPREF=Object.assign(HOLIPREF,s); HOLIPREV=localStorage.getItem('gmpHoliPrev')||''; }catch(e){}
const holiCode=()=>[HOLIPREF.on?1:0,HOLIPREF.thx,HOLIPREF.xmas,HOLIPREF.nye].join('|');
function holiFromCode(c){ const p=String(c||'').split('|'); if(p.length!==4) return false; HOLIPREF={on:p[0]==='1',thx:p[1],xmas:p[2],nye:p[3]}; try{ localStorage.setItem('gmpHoli',JSON.stringify(HOLIPREF)); }catch(e){} return true; }
function activeHoliday(){
  if(HOLIPREV) return HOLIPREV==='none'?null:HOLIPREV;
  if(!HOLIPREF.on) return null; const now=new Date();
  for(const k of HOLIKEYS){ const m=HOLIPREF[k]; if(m!=='week'&&m!=='ext') continue; const r=holiRanges(k,now)[m]; if(now>=r[0]&&now<=r[1]) return k; }
  return null; }
function holiDark(k){ return !!(k&&(HOLI[k].dark||isDark())); }

/* ---- scene pieces ---- */
function holiRand(seed){ let s=seed; return ()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
function holiStars(n,maxTop,seed){ const r=holiRand(seed); let h=''; for(let i=0;i<n;i++) h+=`<i class="hstar" style="left:${(r()*100).toFixed(1)}%;top:${(r()*maxTop).toFixed(1)}%;animation-duration:${(2+r()*3).toFixed(1)}s;animation-delay:${(-r()*5).toFixed(1)}s"></i>`; return h; }
function holiSnow(n,seed){ const r=holiRand(seed); let h=''; for(let i=0;i<n;i++){ const s=[2,3,3,4,5,6][Math.floor(r()*6)];
  h+=`<i class="hsnow" style="left:${(r()*100).toFixed(1)}%;width:${s}px;height:${s}px;opacity:${(.5+r()*.45).toFixed(2)};--dx:${Math.round(r()*60-30)}px;animation-duration:${(r()*9+7)*(6/(s+2))|0}s;animation-delay:${(-r()*16).toFixed(1)}s"></i>`; } return h; }
const LEAFP=['<path d="M12 2l2 4 4-1-1 4 4 2-4 2 1 4-4-1-2 4-2-4-4 1 1-4-4-2 4-2-1-4 4 1z"/><path d="M12 9v13" stroke="#4A2511" stroke-width="1.1" fill="none"/>',
  '<path d="M12 2c2 2 1 4 3 4s3-2 4 0-1 3 0 4 3 1 2 3-3 0-3 2 1 3-1 4-3-1-4 1-1 3-2 1 0-3-2-3-3 1-3-1 2-2 1-3-3-1-2-3 3 0 3-2-2-3 0-4 2 1 3-1 0-3 2-4z"/><path d="M12 8v14" stroke="#4A2511" stroke-width="1.1" fill="none"/>'];
function holiLeaves(n,seed){ const r=holiRand(seed), C=['#E8861A','#C8471B','#F2B33D','#9C3D14','#D9661F','#B5551A']; let h='';
  for(let i=0;i<n;i++){ const s=[18,22,26,30,34][Math.floor(r()*5)], d=(9+r()*8).toFixed(1), dl=(-r()*17).toFixed(1);
    h+=`<i class="hleafw" style="left:${(r()*100).toFixed(1)}%;animation-duration:${(d/3).toFixed(1)}s;animation-delay:${dl}s"><svg class="hleaf" width="${s}" height="${s}" viewBox="0 0 24 24" fill="${C[Math.floor(r()*C.length)]}" style="--dx:${Math.round(r()*120-60)}px;--rot:${(r()<.5?-1:1)*Math.round(300+r()*420)}deg;animation-duration:${d}s;animation-delay:${dl}s">${LEAFP[Math.floor(r()*2)]}</svg></i>`; }
  return h; }
// fireworks: rockets launch from the bottom of the screen and burst at different heights, left to right, in mixed colors and styles
function holiFireworks(){
  const r=holiRand(27), P=['#F6D77A','#FF7AB6','#7FD4FF','#B48CFF','#FFFFFF','#FF5A5A','#6CFFB0','#FFB347'], pick=()=>P[Math.floor(r()*P.length)];
  const STY=['peony','ring','willow','double','chrys','palm'];
  let h='';
  for(let i=0;i<11;i++){
    const x=6+((i*37)%88)+(r()*8-4), y=8+r()*46, R=Math.round(48+r()*50), d=(3.6+r()*2.4).toFixed(2), dl=(-(i*.9+r()*.5)).toFixed(2);
    const sty=STY[i%STY.length], c1=pick(), c2=r()<.6?pick():c1;
    let g=''; const n=sty==='palm'?8:sty==='ring'?24:18;
    for(let a=0;a<n;a++){ const t=a*2*Math.PI/n+(sty==='palm'?.2:0), cs=Math.cos(t), sn=Math.sin(t), col=a%2?c2:c1;
      if(sty==='ring'){ g+=`<circle cx="${(R*cs).toFixed(1)}" cy="${(R*sn).toFixed(1)}" r="2.6" fill="${col}"/>`; continue; }
      const inner=sty==='chrys'?.08:.22, outer=sty==='palm'?1.05:1;
      g+=`<line x1="${(R*inner*cs).toFixed(1)}" y1="${(R*inner*sn).toFixed(1)}" x2="${(R*outer*cs).toFixed(1)}" y2="${(R*outer*sn).toFixed(1)}" stroke="${col}" stroke-width="${sty==='palm'?3.4:sty==='chrys'?1.4:2.4}" stroke-linecap="round"/>`;
      if(sty!=='willow'&&sty!=='chrys') g+=`<circle cx="${(R*1.1*cs).toFixed(1)}" cy="${(R*1.1*sn).toFixed(1)}" r="${sty==='palm'?3.4:2.4}" fill="${col}"/>`;
      if(sty==='double') g+=`<circle cx="${(R*.55*cs).toFixed(1)}" cy="${(R*.55*sn).toFixed(1)}" r="2" fill="${c2}"/>`;
      if(sty==='chrys') for(let k=1;k<4;k++) g+=`<circle cx="${(R*(.3+k*.25)*cs).toFixed(1)}" cy="${(R*(.3+k*.25)*sn).toFixed(1)}" r="1.4" fill="${col}"/>`;
    }
    const W=2*R+16;
    h+=`<div class="hfw" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%"><i class="hrocket" style="--h:${(104-y).toFixed(0)}vh;background:linear-gradient(180deg,${c1},rgba(255,255,255,0));animation-duration:${d}s;animation-delay:${dl}s"></i>`+
       `<i class="hflash" style="background:radial-gradient(circle,${c1}88 0%,transparent 70%);animation-duration:${d}s;animation-delay:${dl}s"></i>`+
       `<svg class="hburst ${sty}" width="${W}" height="${W}" viewBox="${-W/2} ${-W/2} ${W} ${W}" style="left:${-W/2}px;top:${-W/2}px;filter:drop-shadow(0 0 6px ${c1});animation-duration:${d}s;animation-delay:${dl}s">${g}</svg></div>`;
  }
  return h; }
// a strand of multi-colored bulbs; width in px, or fills its box when width is null
function holiLights(cls){ const n=24, step=26, C=['#FF4D4D','#FFD84D','#4DFF88','#4DB8FF']; let cord='M0 4 ', b='';
  for(let i=0;i<n;i++){ cord+=`Q ${i*step+step/2} 18 ${(i+1)*step} 4 `;
    b+=`<i class="hbulb" style="left:${i*step+step/2-4.5}px;background:${C[i%4]};color:${C[i%4]};animation-duration:${(2.4+(i%3)*.5).toFixed(1)}s;animation-delay:${(-(i*.37)%2.4).toFixed(2)}s"></i>`; }
  return `<div class="hlights ${cls}" aria-hidden="true"><svg width="${n*step}" height="30" viewBox="0 0 ${n*step} 30"><path d="${cord}" fill="none" stroke="#0A2A1F" stroke-width="2"/></svg>${b}</div>`; }
function holiScene(k,dark){
  if(k==='thx') return holiLeaves(22,11)+'<i class="hglow"></i>';
  if(k==='xmas') return (dark?holiStars(30,40,3):'')+`<i class="hforest" style="background-image:url('${HOLIBASE}forest-${dark?'night':'day'}.svg')"></i>`+holiSnow(dark?70:60,9);
  if(k==='nye') return holiStars(40,60,5)+holiFireworks()+`<i class="hcity" style="background-image:url('${HOLIBASE}city.svg')"></i>`;
  return ''; }

/* ---- turn the theme on/off ---- */
let HOLINOW=null, HOLIDRAWN='';
function sendHoliPref(){ try{ if(window.top!==window) window.top.postMessage({pickemHoliPref:{on:HOLIPREF.on,thx:HOLIPREF.thx,xmas:HOLIPREF.xmas,prev:HOLIPREV}},'*'); }catch(e){} }
function applyHoliday(){
  sendHoliPref();
  const k=activeHoliday(), root=document.documentElement, dark=holiDark(k), sig=k?k+(dark?'N':'D'):'';
  HOLINOW=k;
  HOLIKEYS.forEach(x=>root.classList.toggle('holi-'+x,x===k));
  root.classList.toggle('holi',!!k); root.classList.toggle('holi-dark',!!k&&dark); root.classList.toggle('holi-day',!!k&&!dark);
  let fx=document.getElementById('holifx');
  if(!k){ if(fx) fx.remove(); document.querySelectorAll('.hlights').forEach(e=>e.remove()); HOLIDRAWN=''; return; }
  const H=HOLI[k], rs=root.style;
  rs.setProperty('--holisky',dark||!H.skyD?H.sky:H.skyD);
  rs.setProperty('--accent',k==='xmas'&&dark?H.accentN:H.accent); rs.setProperty('--accentInk',k==='xmas'?(dark?'#FF8A80':'#B42318'):H.accent);
  rs.setProperty('--navy',k==='xmas'?(dark?'#FF8A80':'#B42318'):H.accent); rs.setProperty('--onAccent',H.on);
  if(!fx){ fx=document.createElement('div'); fx.id='holifx'; fx.setAttribute('aria-hidden','true'); document.body.insertBefore(fx,document.body.firstChild); }
  if(HOLIDRAWN!==sig){ fx.innerHTML=holiScene(k,dark); HOLIDRAWN=sig; }
  // lights: along the top of the header and the tab bar (Christmas)
  const hd=document.querySelector('header'), tb=document.querySelector('header .tabs');
  document.querySelectorAll('.hlights').forEach(e=>e.remove());
  if(k==='xmas'){ if(hd) hd.insertAdjacentHTML('afterbegin',holiLights('htop')); if(tb) tb.insertAdjacentHTML('afterbegin',holiLights('hnav')); }
}
// holidays take over from the team colors while they're on
(function(){ const _aa=applyAccent; applyAccent=function(){
  if(activeHoliday()){ const r=document.documentElement.style;
    ['--bg','--head','--line','--card','--chip','--band','--bandAlt','--thead','--stripeA','--stripeB'].forEach(v=>r.removeProperty(v));
    document.documentElement.classList.remove('teamed'); applyHoliday(); return; }
  ['--holisky'].forEach(v=>document.documentElement.style.removeProperty(v));
  applyHoliday(); return _aa.apply(this,arguments); }; })();
setInterval(()=>{ if(activeHoliday()!==HOLINOW) applyAccent(); },60000);   // midnight rollover

/* ---- Home: holiday art and greeting ---- */
function holiHomeArt(k){
  if(k==='xmas') return `<img class="hart hsleigh" src="${HOLIBASE}sleigh.png" alt="Santa and his sleigh">`+`<div class="hbandsnow" aria-hidden="true">${holiSnow(40,21)}</div>`;
  if(k==='thx') return `<img class="hart hturkey" src="${HOLIBASE}thanksgiving.png" alt="Happy Thanksgiving">`;
  if(k==='nye'){ const n=new Date(), y=n.getMonth()===11?n.getFullYear()+1:n.getFullYear(); return `<div class="hart hyear">Happy ${y}!</div>`; }
  return ''; }
function holiGreet(k,first){ const nm=first?', '+esc(first):'';
  return k==='xmas'?`Merry Christmas${nm}.`:k==='thx'?`Happy Thanksgiving${nm}.`:k==='nye'?`Happy New Year${nm}.`:''; }
(function(){ const _hh=homeHero; homeHero=function(){ let h=_hh.apply(this,arguments); const k=HOLINOW; if(!k||!h) return h;
  const first=((D.bookies||[]).find(b=>b.name===ME)||{}).first||ME;
  h=h.replace('<div class="hband">','<div class="hband">'+holiHomeArt(k));
  h=h.replace(/<h2 class="hh1">([^<]*)<\/h2>/,(m,t)=>`<h2 class="hh1">${holiGreet(k,ME?first:'')} ${t.replace(/^Hey [^,]*, /,'').replace(/^./,c=>c.toUpperCase())}</h2>`);
  return h; }; })();

/* ---- More → Holiday themes ---- */
MI.holi='<path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8"/><circle cx="12" cy="12" r="3"/>';
(function(){ const _dm=drawMore; drawMore=function(){ _dm.apply(this,arguments); const el=document.getElementById('morebody'); if(!el) return;
  const k=activeHoliday(), row=moreRow('holi','Holiday themes',k?HOLI[k].name+' theme is on'+(HOLIPREV?' (preview)':''):HOLIPREF.on?'Thanksgiving, Christmas, New Year’s':'Off','drawHolidays()');
  const lists=el.querySelectorAll('.mlist'); if(lists.length) lists[0].insertAdjacentHTML('beforeend',row); }; })();
function setHoliPref(p){ Object.assign(HOLIPREF,p); try{ localStorage.setItem('gmpHoli',JSON.stringify(HOLIPREF)); }catch(e){} savePrefs({holiday:holiCode()}); applyAccent(); render(); drawHolidays(); }
function setHoliPreview(k){ HOLIPREV=k; try{ k?localStorage.setItem('gmpHoliPrev',k):localStorage.removeItem('gmpHoliPrev'); }catch(e){} applyAccent(); render(); drawHolidays(); }
function drawHolidays(){
  const el=document.getElementById('morebody'); if(!el) return; const now=new Date();
  const modes=[['off','Off'],['week','Holiday week'],['ext','Extended']];
  el.innerHTML=`<button class="mback" onclick="drawMore()">‹ More</button><h3 style="margin:6px 4px 2px">Holiday themes</h3>
    <div class="muted" style="font-size:13px;margin:0 4px 12px">The app dresses up for each holiday, then goes back to your team colors. Pick how long each one stays on.</div>
    <div class="hset hsw"><div><b>Holiday themes</b><i>Saved to your account, like team colors</i></div><button role="switch" aria-checked="${HOLIPREF.on}" aria-label="Holiday themes" class="hswitch${HOLIPREF.on?' on':''}" onclick="setHoliPref({on:${!HOLIPREF.on}})"><span></span></button></div>`+
    HOLIKEYS.map(k=>{ const r=holiRanges(k,now), H=HOLI[k];
      return `<div class="hset${HOLIPREF.on?'':' dim'}"><div class="hsrow"><span class="hswatch" style="background:${H.swatch}"></span><div><b>${H.name}</b><i>Holiday week: ${fmtD(r.week[0])} – ${fmtD(r.week[1])}</i><i>Extended: ${fmtS(r.ext[0])} – ${k==='nye'?'end of the season':fmtS(r.ext[1])}</i></div></div>
        <div class="seg hseg">${modes.map(([m,l])=>`<button class="${HOLIPREF[k]===m?'on':''}" ${HOLIPREF.on?'':'disabled'} onclick="setHoliPref({${k}:'${m}'})">${l}</button>`).join('')}</div></div>`; }).join('')+
    `<div class="mlab">Preview on this phone</div><div class="seg hseg hprev">${[['','By date'],['thx','Thanksgiving'],['xmas','Christmas'],['nye','New Year’s'],['none','None']].map(([k,l])=>`<button class="${HOLIPREV===k?'on':''}" onclick="setHoliPreview('${k}')">${l}</button>`).join('')}</div>
    <div class="muted" style="font-size:12px;margin:6px 4px 0">Preview shows a theme now without changing your dates. “By date” goes back to normal.</div>`; }
// prefs: the holiday setting rides along with team colors and Day/Night
(function(){ const _lp=loadPrefs; loadPrefs=function(){ if(!ME||!MYPIN||PREFFOR===ME) return _lp.apply(this,arguments); const who=ME, r=_lp.apply(this,arguments);
  try{ google.script.run.withSuccessHandler(j=>{ if(ME!==who) return; let p={}; try{ p=JSON.parse(j)||{}; }catch(e){}
      if(p.holiday){ if(holiFromCode(p.holiday)){ applyAccent(); render(); } } else if(localStorage.getItem('gmpHoli')) savePrefs({holiday:holiCode()}); }).withFailureHandler(()=>{}).getMyPrefs(who,MYPIN); }catch(e){}
  return r; }; })();
try{ applyAccent(); }catch(e){}

/* ---- the home-screen page shows a sliver above the app: keep it the same color as the app's header, whatever is on ---- */
let EDGE='';
function postEdge(){ try{ if(window.top===window) return; const hd=document.querySelector('header'); if(!hd) return;
  let c=getComputedStyle(hd).backgroundColor;
  if(!c||c==='transparent'||/rgba\(.*,\s*0\)$/.test(c)){ const k=HOLINOW; c=k?(holiDark(k)||!HOLI[k].topD?HOLI[k].top:HOLI[k].topD):getComputedStyle(document.documentElement).getPropertyValue('--head').trim()||'#0A0F1A'; }
  if(c===EDGE) return; EDGE=c; window.top.postMessage({pickemHead:c,turfA:c,turfB:c},'*'); }catch(e){} }
(function(){ const _a=applyAccent; applyAccent=function(){ const r=_a.apply(this,arguments); EDGE=''; postEdge(); return r; }; })();
(function(){ const _r=render; render=function(){ const r=_r.apply(this,arguments); postEdge(); return r; }; })();
(function(){ const _t=applyTheme; applyTheme=function(){ const r=_t.apply(this,arguments); EDGE=''; setTimeout(postEdge,30); return r; }; })();
setTimeout(postEdge,0);
