import {G,W,H,rnd,clamp,box,hit,D} from './engine.js';
import {cam,reset as camReset} from './camera.js';
import {spr,ctx,rect,txt,bgDraw,groundDraw,platDraw} from './renderer.js';
import {spawnEnemy,spawnProp} from './enemies.js';
import {spawnVehicle} from './vehicles.js';
import {spawnPickup} from './pickups.js';
import {spawnBoss} from './bosses.js';
import {newPlayer} from './player.js';
import {fx,smoke} from './explosions.js';
import {music,sfx} from './audio.js';
export const MS=[
 {name:'JUNGLE OUTPOST',th:0,len:4400,pool:['soldier','soldier','vest','mg','grenadier'],rare:['rocket','jeepE'],boss:['tank',1],veh:[['jeep',900],['tank',2800]],decor:['palm','bush','rock','tower_j','bush'],weather:null},
 {name:'DESERT CONVOY',th:1,len:5000,pool:['soldier','vest','mg','rocket','grenadier','jeepE','jeepE'],rare:['tankE','sniper'],boss:['heli',1],veh:[['jeep',700],['htank',2500]],decor:['cactus','rocks_d','barbed','tower_d','bunker'],weather:'sand'},
 {name:'INDUSTRIAL FORTRESS',th:2,len:5400,pool:['vest','mg','sniper','robot','drone','grenadier','turret'],rare:['heavy'],boss:['tank',2],veh:[['mech',900],['tank',3100]],decor:['pipes','tank_ind','lamp','barrier'],hz:'laser',moving:true},
 {name:'FROZEN MILITARY BASE',th:3,len:5600,pool:['heavy','rocket','sniper','mg','vest','drone','turret'],rare:['robot','commander'],boss:['heli',2],veh:[['htank',900],['heli',3100]],decor:['pine','radar','barbed','rock','pine'],hz:'ice',weather:'snow'},
 {name:'ENEMY HEADQUARTERS',th:4,len:6400,pool:['heavy','commander','robot','drone','sniper','rocket','turret','tankE'],rare:['heavy','robot'],boss:['mech',2],veh:[['mech',900],['heli',2700],['htank',4300]],decor:['lamp','sentry','barrier','ruin2'],hz:'laser',moving:true}];
const DS={palm:1.7,bush:1.3,rock:1.1,tower_j:1.6,cactus:1.4,rocks_d:1.1,barbed:1.1,tower_d:1.3,bunker:1.2,pipes:1.2,tank_ind:1.1,lamp:1.4,barrier:1.1,pine:1.5,radar:1.4,sentry:1,ruin2:1};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const base=(o)=>Object.assign({gy:232,plats:[],decor:[],events:[],ei:0,ck:[],ckx:40,weather:null,hz:[],icz:[],stuff:[],len:W,th:0,boss:null,ice:null},o);
function buildMission(i){
 const c=MS[i],r=rng(900+i*131),pick=a=>a[Math.floor(r()*a.length)],gy=232,BX=c.len-W;
 const L=base({name:c.name,th:c.th,len:c.len,ck:[Math.floor(c.len*.33),Math.floor(c.len*.66)],weather:c.weather,boss:c.boss,mission:i,kind:'mission',bossX:BX});
 let x=560,sec=0;
 while(x<BX-200){
  const n=Math.min(7,2+Math.floor(i*.5+r()*2.2)+(sec%4===3?1:0)),ty=[];for(let k=0;k<n;k++)ty.push(r()<.18?pick(c.rare):pick(c.pool));
  L.events.push({x,e:ty});
  const px=x-150+r()*80;if(r()<.6)L.stuff.push(['barrel',px]);if(r()<.35)L.stuff.push(['crate',px+26]);if(r()<.15)L.stuff.push(['ammo',px+50]);if(r()<.3&&i>=2)L.stuff.push(['radbarrel',px+70]);if(r()<.14&&i<3)L.stuff.push(['hut',px+170]);
  if(i>=3&&r()<.3)L.stuff.push(['bunker',px+200]);
  if(sec%3===1){const pw=96+Math.floor(r()*64);L.plats.push({x:x-60,y:gy-54,w:pw});
   if(r()<.5){L.plats.push({x:x-20+pw*.5,y:gy-100,w:64});L.stuff.push(['gem',x+10+pw*.5,gy-112])}
   L.events.push({x:x-40,e:[pick(['sniper','soldier','mg'])],y:gy-54,xo:40,stay:1})}
  if(c.moving&&sec%4===2){L.plats.push({x:x,y:gy-64,w:80,base:x,range:70,spd:1.1+r()*.6,mv:1})}
  if(c.hz==='laser'&&sec%3===2)L.hz.push({t:'laser',x:x+120,p:2.6,o:r()*2.6});
  if(c.hz==='ice'&&sec%3===0)L.icz.push([x,x+280]);
  if(i===4&&sec%2===0)L.events.push({x:x+60,e:['turret'],y:gy,xo:80});
  x+=240+r()*70;sec++;
 }
 for(const [t,vx] of c.veh)L.stuff.push(['veh',t,vx]);
 for(let k=0;k<5;k++){const px=Math.floor(c.len*(.12+k*.17));L.stuff.push([k%2?'health':'ammo_p',px]);L.stuff.push(['weapon',px+70,1+Math.floor(r()*7)])}
 for(let px=300;px<BX;px+=360+r()*200)L.stuff.push(['gem',px,gy-24]);
 L.stuff.push(['wall',Math.floor(c.len*.48)],['special',Math.floor(c.len*.3)],['special',Math.floor(c.len*.62)],['life',Math.floor(c.len*.55),gy-110]);
 L.plats.push({x:Math.floor(c.len*.55)-40,y:gy-54,w:96},{x:Math.floor(c.len*.55)-10,y:gy-100,w:48});
 for(let px=40;px<c.len;px+=60+r()*120)L.decor.push([pick(c.decor),px]);
 L.events.push({x:BX+W-20,boss:1});L.events.sort((a,b)=>a.x-b.x);
 if(L.icz.length)L.ice=px=>L.icz.some(z=>px>z[0]&&px<z[1]);
 return L}
function buildSurvival(){const L=base({name:'SURVIVAL',th:0,kind:'survival',len:W,cool:1.5});L.plats.push({x:60,y:232-56,w:100},{x:320,y:232-56,w:100},{x:190,y:232-104,w:100});L.stuff.push(['barrel',230],['crate',130],['radbarrel',400]);L.decor=[['palm',60],['bush',420],['rock',250]];return L}
function buildRush(){const L=base({name:'BOSS RUSH',th:0,kind:'rush',len:W,cool:2,seq:[['tank',1],['heli',1],['mech',1],['tank',2],['heli',2],['mech',2]],si:0});L.plats.push({x:30,y:232-56,w:90},{x:360,y:232-56,w:90});L.decor=[['rock',250]];return L}
function applyStuff(L){
 const gy=L.gy;
 for(const s of L.stuff){const t=s[0];
  if(['barrel','crate','ammo','radbarrel','wall','hut','bunker'].includes(t))spawnProp(t,s[1]);
  else if(t==='veh')spawnVehicle(s[1],s[2]);
  else if(t==='health')spawnPickup('health',s[1],gy-10,{});
  else if(t==='ammo_p')spawnPickup('ammo',s[1],gy-10,{});
  else if(t==='weapon')spawnPickup('weapon',s[1],gy-12,{wid:s[2]});
  else if(t==='gem')spawnPickup('gem',s[1],s[2]||gy-20,{});
  else spawnPickup(t,s[1],s[2]||gy-12,{});
  }
 for(const p of L.plats){p.dx=0;p.x0=p.x}
}
export function startLevel(mode,mission,keep){
 const L=mode==='survival'?buildSurvival():mode==='rush'?buildRush():buildMission(mission);
 G.level=L;G.enemies=[];G.props=[];G.pickups=[];G.vehicles=[];G.boss=null;G.bossDead=0;G.popups=[];G.time=0;G.wave=0;G.bossWarn=0;L.clearT=0;
 G.kills=keep?G.kills:0;G.secrets=keep?G.secrets:0;
 camReset(0);if(L.kind!=='mission')cam.lock={l:0};
 const old=G.player;G.player=newPlayer(40);if(keep&&old){G.player.hp=Math.min(old.maxHp,Math.max(old.hp,60));G.player.gren=Math.max(old.gren,6);for(let i=0;i<8;i++){G.player.own[i]=old.own[i];G.player.ammo[i]=old.ammo[i]}G.player.wep=old.wep;G.player.spec=Math.max(old.spec,1)}
 if(L.kind!=='mission'){G.player.x=W/2}
 applyStuff(L);
 if(L.kind==='mission'){const mu=L.mission;music(mu)}else music(L.kind==='rush'?4:1);
 for(const h of L.hz)h.on=false;
 wx=Array.from({length:70},()=>({x:rnd(W),y:rnd(H),v:rnd(.6,1.4)}));
 L.banner=3;
}
function startBoss(type,lvl){const L=G.level;cam.lock={l:L.kind==='mission'?Math.min(L.len-W,Math.max(cam.x,0)):0};if(L.kind==='mission')cam.lock.l=L.len-W;spawnBoss(type,cam.lock.l+W+70,lvl);G.bossWarn=3;music(5)}
const WAVE=[['soldier','soldier','vest','mg','grenadier'],['soldier','vest','mg','rocket','grenadier','jeepE'],['vest','mg','sniper','robot','drone','grenadier'],['heavy','rocket','sniper','mg','drone','commander'],['heavy','commander','robot','drone','sniper','tankE']];
function spawnWave(L){
 const n=++G.wave,tier=Math.min(4,Math.floor((n-1)/3)),cnt=Math.min(14,3+n),pool=WAVE[tier];L.th=Math.floor((n-1)/4)%5;
 if(n%5===0){startBoss(['tank','heli','mech'][(n/5-1)%3],1+Math.floor((n-1)/15));spawnPickup('health',W/2,60,{fall:1,life:20});return}
 for(let i=0;i<cnt;i++){const left=i%2===0,x=left?cam.x-30-i*14:cam.x+W+30+i*14,t=pool[Math.floor(Math.random()*pool.length)];const e=spawnEnemy(t,x,undefined,{});if(!e.d.air&&!e.d.veh&&!e.d.turret)e.st='attack';if(e.d.veh){e.face=left?1:-1}}
 spawnPickup('weapon',rnd(60,W-60),40,{wid:1+Math.floor(Math.random()*7),fall:1,life:20});if(n%2===0)spawnPickup('health',rnd(60,W-60),30,{fall:1,life:20});
}
export let wx=[];
function runEv(L,ev){
 if(ev.boss){startBoss(L.boss[0],L.boss[1]);return}
 ev.e.forEach((t,i)=>{const e=spawnEnemy(t,ev.x+(ev.xo||0)+i*30+rnd(0,14),ev.y,{stay:ev.stay});if(DEF_air(e)){e.x=cam.x+W+30+i*30}})
}
const DEF_air=e=>e.d.air;
export function update(dt){
 const L=G.level,p=G.player;if(!L)return;G.time+=dt;L.banner-=dt;G.bossWarn-=dt;
 while(L.ei<L.events.length&&cam.x+W+40>=L.events[L.ei].x)runEv(L,L.events[L.ei++]);
 for(const c of L.ck)if(p.x>c&&c>L.ckx){L.ckx=c;G.popups.push({x:p.x,y:p.y-50,t:1.6,s:'CHECKPOINT'});sfx('pickup')}
 for(const pl of L.plats)if(pl.mv){const o=pl.x;pl.x=pl.base+Math.sin(G.time*pl.spd)*pl.range;pl.dx=pl.x-o}
 for(const h of L.hz){if(h.t==='laser'){h.on=((G.time+h.o)%h.p)<h.p*.55;if(h.on&&!p.dead&&Math.abs(p.x-h.x)<5&&p.y>L.gy-100&&!p.victory){const tt=G.vehicles.find(v=>v.driven)||p;if(Math.abs(tt.x-h.x)<tt.w/2+2)p.hit(14*D().dmg,0)}}}
 if(L.icz.length&&!p.dead){L.itm=(L.itm||0)-dt;if(L.itm<=0&&L.ice(p.x)){L.itm=1.6;L.ic=L.ic||[];L.ic.push({x:p.x+rnd(-50,50),y:-14,w:.9})}
  for(const ic of L.ic||[]){ic.w-=dt;if(ic.w<=0){ic.y+=300*dt;if(ic.y>L.gy){ic.dead=1;fx('fx.spark2',ic.x,L.gy,{s:.5})}else if(Math.abs(ic.x-p.x)<8&&ic.y>p.y-p.h&&ic.y<p.y+4){p.hit(16*D().dmg,0);ic.dead=1}}}
  if(L.ic)L.ic=L.ic.filter(i=>!i.dead)}
 if(L.kind==='survival'){L.cool-=dt;const alive=G.enemies.some(e=>!e.dead)||(G.boss&&!G.boss.dead);
  if(G.boss&&G.bossDead){G.boss=null;G.bossDead=0}
  if(!alive&&!p.dead){if(L.cool<=0){spawnWave(L);L.cool=2.5}}else if(alive)L.cool=Math.max(L.cool,2.2)}
 if(L.kind==='rush'){
  if(!G.boss&&!p.dead){L.cool-=dt;if(L.cool<=0){if(L.si>=L.seq.length){if(!L.done){L.done=1;G.hooks.clear()}}else{const s=L.seq[L.si++];L.th=(L.si-1)%5;p.hp=Math.min(p.maxHp,p.hp+50);for(let i=1;i<8;i++)if(p.own[i])p.ammo[i]+=5;p.gren=Math.min(20,p.gren+4);startBoss(s[0],s[1])}}}
  else if(G.boss&&G.bossDead){L.clearT+=dt;if(L.clearT>3){G.boss=null;G.bossDead=0;L.clearT=0;L.cool=2.5;G.popups.push({x:W/2+cam.x,y:100,t:1.5,s:'BOSS DOWN!'})}}}
 if(L.kind==='mission'&&G.bossDead){L.clearT+=dt;if(L.clearT>1)p.victory=true;if(L.clearT>4&&!L.done){L.done=1;G.hooks.clear()}}
}
let sandT=0;
export function drawBack(){
 const L=G.level,gy=L.gy;
 bgDraw(L.th,cam.x);
 for(const [n,x] of L.decor){const sx=x-cam.x;if(sx<-90||sx>W+90)continue;spr('tiles.'+n,0,sx,gy+2,{s:DS[n]||1})}
 groundDraw(L.th,cam.x,gy);
 for(const z of L.icz){const sx=z[0]-cam.x;if(sx>W||sx+z[1]-z[0]<0)continue;rect(sx,gy,z[1]-z[0],4,'#bff',.45)}
 for(const pl of L.plats){const sx=pl.x-cam.x;if(sx>W||sx+pl.w<0)continue;platDraw(L.th,sx,pl.y,pl.w);rect(sx,pl.y+16,pl.w,2,'#000',.25)}
 for(const h of L.hz){const sx=h.x-cam.x;if(sx<-10||sx>W+10)continue;rect(sx-3,gy-100,6,100,'#444');rect(sx-4,gy-102,8,5,'#a22');rect(sx-4,gy-4,8,4,'#222');
  if(h.on){ctx.fillStyle='rgba(255,40,40,.9)';ctx.fillRect(sx-1,gy-96,2,92);ctx.fillStyle='rgba(255,120,120,.3)';ctx.fillRect(sx-3,gy-96,6,92)}else rect(sx-1,gy-96,1,92,'#a22',.25)}
 for(const ic of L.ic||[]){const sx=ic.x-cam.x;if(ic.w>0){txt('v',sx-2,gy-10,{c:'#8cf',z:9});if(((ic.w*12)|0)%2)rect(sx-1,0,2,4,'#8cf')}else{ctx.fillStyle='#bdf';ctx.beginPath();ctx.moveTo(sx-3,ic.y-12);ctx.lineTo(sx+3,ic.y-12);ctx.lineTo(sx,ic.y+2);ctx.fill()}}
}
export function drawFront(dt){
 const L=G.level;
 if(L.weather==='sand'){rect(0,0,W,H,'#d9a04a',.16);ctx.fillStyle='rgba(235,190,110,.5)';for(const q of wx){q.x-=q.v*260*dt;q.y+=Math.sin(q.x*.03)*.4;if(q.x<-20){q.x=W+10;q.y=rnd(H)}ctx.fillRect(q.x,q.y,10*q.v,1)}}
 else if(L.weather==='snow'){ctx.fillStyle='#fff';for(const q of wx){q.y+=q.v*45*dt;q.x-=q.v*18*dt;if(q.y>H){q.y=-4;q.x=rnd(W+40)}if(q.x<0)q.x=W;ctx.fillRect(q.x,q.y,q.v>1?2:1,q.v>1?2:1)}}
 if(L.th===4&&L.kind==='mission'){rect(0,0,W,H,'#400',.1)}
}
export {MS as MISSIONS};
