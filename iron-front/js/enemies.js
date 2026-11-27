import {G,W,rnd,clamp,D,addScore,box,hit} from './engine.js';
import {spr,frames,ctx,rect,txt} from './renderer.js';
import {cam,shake} from './camera.js';
import {stepBody} from './physics.js';
import {shot} from './projectiles.js';
import {fx,explode,sparks,debris,smoke} from './explosions.js';
import {dropRandom,spawnPickup} from './pickups.js';
import {pTarget} from './collision.js';
import {sfx} from './audio.js';
export const DEF={
 soldier:{sp:'soldier',hp:3,spd:38,w:14,h:32,sc:100,atk:'rifle',rate:1.7,rng:180},
 mg:{sp:'mg',hp:8,spd:28,w:16,h:32,sc:200,atk:'burst',n:6,gap:.09,rate:2.4,rng:200},
 vest:{sp:'vest',hp:6,spd:36,w:14,h:32,sc:150,atk:'shotgun',rate:2,rng:130},
 rocket:{sp:'rocket',hp:6,spd:26,w:14,h:32,sc:250,atk:'rocket',rate:3.2,rng:240},
 grenadier:{sp:'grenadier',hp:5,spd:34,w:14,h:32,sc:200,atk:'grenade',rate:2.8,rng:210},
 sniper:{sp:'sniper',hp:5,spd:0,w:14,h:30,sc:300,atk:'snipe',rate:3.6,rng:360,still:1},
 heavy:{sp:'heavy',hp:26,spd:20,w:18,h:36,sc:600,atk:'burst',n:16,gap:.07,rate:3,rng:230},
 commander:{sp:'commander',hp:16,spd:52,w:14,h:34,sc:700,atk:'cmd',rate:1.5,rng:210},
 drone:{air:1,hp:8,spd:55,w:36,h:22,sc:350,atk:'drone',rate:1.3,rng:230},
 robot:{mech:1,hp:34,spd:30,w:30,h:52,sc:900,atk:'robot',rate:2.4,rng:250},
 jeepE:{veh:'jeep',hp:16,spd:105,w:54,h:32,sc:500,atk:'jeep',rate:1.6,rng:260},
 tankE:{veh:'htank',hp:46,spd:24,w:80,h:40,sc:900,atk:'tank',rate:3.2,rng:300},
 turret:{turret:1,hp:12,w:22,h:30,sc:300,atk:'turret',rate:1.8,rng:270,still:1}
};
export function spawnEnemy(type,x,y,o={}){
 const d=DEF[type],gy=G.level.gy;
 const e={kind:'enemy',type,d,x,y:y===undefined?(d.air?gy-100-rnd(25):gy):y,vx:0,vy:0,w:d.w,h:d.h,hp:d.hp*D().hp*(o.hpm||1),face:-1,st:(d.still||d.air||d.veh||d.mech)?'idle':'patrol',cd:rnd(.6,1.6),t:rnd(5),hurtT:0,dead:false,dt:0,burst:0,bt:0,shootT:0,pend:null,pt:0,x0:x,alertT:0,air:!!d.air,gs:d.air?0:1,lock:0,ram:0};
 if(d.veh||d.mech){e.st='attack'}
 if(o.stay){e.stay=true;e.st='idle'}
 e.hurt=(dm,hx,hy,kx)=>eHurt(e,dm,hx,hy,kx);G.enemies.push(e);return e}
function eHurt(e,dm,hx,hy,kx){
 if(e.dead)return;e.hp-=dm;e.hurtT=.09;if(e.st==='idle'||e.st==='patrol'){e.st='alert';e.alertT=.2}
 if(!e.d.veh&&!e.d.air&&!e.d.mech&&!e.d.turret)e.vx+=kx*.3;
 if(e.hp<=0){e.dead=true;e.dt=0;G.kills++;addScore(e.d.sc,e.x,e.y-e.h-4);
  const big=e.d.veh||e.d.mech||e.d.air||e.d.turret;
  if(big){explode(e.x,e.y-e.h/2,e.d.veh==='htank'?44:30,0,'p',false);fx('fx.fire',e.x,e.y,{s:.8,fps:10,life:2.5});if(e.d.air){e.gone=1}}
  else{sfx('edie',50);e.vx=kx*.8||(-e.face*40);sparks(e.x,e.y-16,5,'#c33',70)}
  if(Math.random()<(e.d.sc>=500?.8:.16))dropRandom(e.x,e.y-14);
  if(G.onKill)G.onKill(e)}
}
function ang(e,ox,oy){const t=pTarget(),tx=t.x,ty=t.y-Math.min(t.h*.5,18);let a=Math.atan2(ty-oy,tx-ox);return a}
function eb(x,y,a,sp,dm,o={}){shot(Object.assign({team:'e',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg:dm,life:3,spr:'proj.bullets',f:6,sc:1.1,r:2.5},o))}
function doAttack(e,k){
 const d=e.d,f=e.face,ox=e.x+f*16,oy=e.y-(d.air?4:d.mech?36:d.veh?24:d.turret?20:22),a=ang(e,ox,oy);
 switch(k){
  case'rifle':eb(ox,oy,a,175,8);sfx('eshoot',70);fx('fx.muzzle',ox+f*3,oy,{s:.4,fps:30,flip:f<0,top:1});break;
  case'burst':e.burst=d.n;e.bt=0;break;
  case'shotgun':for(let i=-1;i<=1;i++)eb(ox,oy,a+i*.2,190,6,{life:.7});sfx('shotgun',80);fx('fx.muzzle',ox,oy,{s:.5,fps:30,top:1});break;
  case'rocket':eb(ox,oy,a,150,18,{spr:'proj.rocket_s',f:0,sc:.9,rad:30,acc:60,trail:1,life:3,r:3,home:.5});sfx('rocket',80);break;
  case'grenade':{const t=pTarget(),vx=clamp((t.x-ox)/.95,-200,200);eb(ox,oy,0,0,14,{vx,vy:-210,grav:520,spr:'proj.grenrow',spin:1,rot:false,rad:34,fuse:1,life:1,bounce:1,sc:1.3,r:4});break}
  case'snipe':eb(ox,oy,e.lockA,430,22,{life:2});sfx('rifle');fx('fx.muzzle',ox,oy,{s:.7,fps:30,flip:f<0,top:1});break;
  case'cmd':e.burst=3;e.bt=0;e.dash=.25;if(Math.random()<.35)setTimeout&&0;break;
  case'tank':{const t=pTarget();eb(ox+f*20,oy,Math.atan2(-.35,f),210,20,{spr:'proj.rocket_s',f:0,sc:1.2,rad:38,grav:70,r:4,life:3});shake(2);sfx('rocket');break}
  case'robot':e.burst=8;e.bt=0;if(Math.random()<.4)eb(ox,oy-6,a-.3,140,16,{spr:'proj.rocket_s',f:0,rad:28,acc:50,trail:1,home:.7,r:3});break;
  case'turret':e.burst=3;e.bt=0;break;
  case'drone':for(let i=-1;i<=1;i++)eb(e.x,e.y,Math.PI/2+i*.25+(e.face>0?-.3:.3),150,6,{life:2});sfx('eshoot',80);break;
  case'jeep':e.burst=5;e.bt=0;break;
 }
}
function burstFire(e){const d=e.d,f=e.face,ox=e.x+f*(d.turret?14:18),oy=e.y-(d.mech?36:d.veh?26:d.turret?20:22);let a=ang(e,ox,oy);
 if(d.veh==='jeep')a=Math.atan2(.02,f);else if(!d.turret)a=clamp(a,f>0?-.9:Math.PI-.9,f>0?.9:Math.PI+.9)||a;
 a+=rnd(-.07,.07);eb(ox,oy,a,d.atk==='burst'?210:190,d.atk==='robot'?6:5);sfx('eshoot',60);fx('fx.muzzle',ox+f*3,oy,{s:.4,fps:30,flip:f<0,top:1})}
function ai(e,dt){
 const d=e.d,t=pTarget(),dx=t.x-e.x,ad=Math.abs(dx),pd=G.player.dead;
 const vis=!pd&&ad<d.rng+80&&Math.abs(t.y-e.y)<(d.air?220:90);
 e.t+=dt;e.cd-=dt;e.hurtT-=dt;e.shootT-=dt;
 if(e.dead){e.dt+=dt;if(!d.veh&&!d.mech&&!d.turret){e.vx*=.93;e.x+=e.vx*dt;stepBody(e,dt)}return}
 if(e.x<cam.x-160||(e.x>cam.x+W+520)){e.gone=1;return}
 if(e.st!=='alert')e.face=dx>0?1:-1;
 if(e.pend){e.pt-=dt;if(e.pt<=0){const k=e.pend;e.pend=null;doAttack(e,k)}}
 if(e.burst>0){e.bt-=dt;if(e.bt<=0){burstFire(e);e.burst--;e.bt=(d.gap||.14)}}
 if(e.dash>0){e.dash-=dt;e.vx=e.face*140}
 if(d.air){ // drone
  const tx=t.x+Math.sin(e.t*.8)*130,ty=G.level.gy-95+Math.sin(e.t*1.7)*18;e.vx+=(clamp(tx-e.x,-80,80)-e.vx)*Math.min(1,dt*2);e.vy+=(ty-e.y-e.vy*.3)*dt*3;e.x+=e.vx*dt;e.y+=e.vy*dt;
  if(vis&&e.cd<=0&&ad<260){e.cd=d.rate*D().rate;doAttack(e,'drone');e.shootT=.2}return}
 if(d.veh==='jeep'){e.face=-1;e.vx=-d.spd;e.x+=e.vx*dt;e.y=G.level.gy;
  if(vis&&e.cd<=0&&e.burst<=0){e.cd=d.rate*D().rate;doAttack(e,'jeep')}
  e.ram-=dt;if(e.ram<=0&&!pd&&hit(box(e),box(t))){G.player.hit(16*D().dmg,-120);e.ram=.8}return}
 if(d.veh==='htank'){e.face=-1;const stop=ad<d.rng;e.vx=stop?0:-d.spd;e.x+=e.vx*dt;e.y=G.level.gy;
  if(ad<d.rng+60&&e.cd<=0){e.cd=d.rate*D().rate;e.shootT=.35;e.pend='tank';e.pt=.45}return}
 if(d.turret){e.face=dx>0?1:-1;if(vis&&e.cd<=0&&e.burst<=0){e.cd=d.rate*D().rate;e.pend='turret';e.pt=.3}return}
 switch(e.st){
  case'idle':if(e.stay){e.face=dx>0?1:-1}if(vis){e.st='alert';e.alertT=.35;sfx('alert',300)}break;
  case'patrol':if(Math.abs(e.x-e.x0)>80)e.face*=-1;e.vx=e.face*d.spd*.5;if(vis){e.st='alert';e.alertT=.35;sfx('alert',300)}break;
  case'alert':e.vx=0;e.face=dx>0?1:-1;e.alertT-=dt;if(e.alertT<=0)e.st='attack';break;
  case'attack':{if(!vis&&ad>d.rng+140){e.st='patrol';e.x0=e.x;break}
   if(!d.still&&!e.stay&&e.dash<=0){if(ad>d.rng*.75)e.vx=e.face*d.spd;else if(ad<d.rng*.35)e.vx=-e.face*d.spd*.8;else e.vx=0}
   if(e.cd<=0&&e.burst<=0&&!e.pend&&vis){e.cd=d.rate*D().rate*(.8+rnd(.4));
    if(d.atk==='snipe'){e.pend='snipe';e.pt=.9;e.lockA=ang(e,e.x+e.face*16,e.y-22);sfx('warn')}
    else if(d.atk==='cmd'){e.pend=Math.random()<.35?'grenade':'cmd';e.pt=.25;e.shootT=.35}
    else{e.pend=d.atk;e.pt=d.atk==='rocket'?.4:.28;e.shootT=.5}
    if(d.mech)e.shootT=.5}
   break}
 }
 if(!d.mech||true){stepBody(e,dt);if(!e.onGround&&e.air)e.vy=0}
}
export function update(dt){
 for(const e of G.enemies)ai(e,dt);
 G.enemies=G.enemies.filter(e=>!e.gone&&!(e.dead&&e.dt>(e.d.veh||e.d.mech||e.d.turret?3:1.6)));
 for(const p of G.props){p.hurtT-=dt;if(p.dead){p.dt+=dt}}
 if(G.props.length>60)G.props=G.props.filter(p=>p.x>cam.x-200);
}
export function draw(){
 const gy=G.level.gy;
 for(const e of G.enemies){const x=e.x-cam.x;if(x<-110||x>W+110)continue;const d=e.d,fl=e.face<0,a=e.hurtT>0?.55:undefined;
  if(d.turret){if(e.dead)spr('tiles.ruin6',0,x,e.y,{s:.7});else spr('tiles.sentry',0,x,e.y,{s:.9,a});continue}
  if(d.air){spr('veh.heli_a',e.t*16,x,e.y+14,{flip:fl,s:.75,a});continue}
  if(d.veh==='jeep'){const n=frames('veh.jeep_death');if(e.dead)spr('veh.jeep_death',Math.min(n-1,e.dt*6),x,e.y,{flip:fl});else spr(e.burst>0?'veh.jeep_fire':'veh.jeep_drive',e.t*10,x,e.y,{flip:fl,a});continue}
  if(d.veh==='htank'){const n=frames('veh.htank_death');if(e.dead)spr('veh.htank_death',Math.min(n-1,e.dt*5),x,e.y,{flip:fl});else spr(e.shootT>0?'veh.htank_fire':Math.abs(e.vx)>1?'veh.htank_move':'veh.htank_idle',e.t*8,x,e.y,{flip:fl,a});continue}
  if(d.mech){const n=frames('veh.mech_death');let nm='veh.mech_idle',f=e.t*3;if(e.dead){nm='veh.mech_death';f=Math.min(n-1,e.dt*5)}else if(e.shootT>0||e.burst>0){nm='veh.mech_fire';f=e.t*10}else if(Math.abs(e.vx)>3){nm='veh.mech_walk';f=e.t*8}
   spr(nm,f,x,e.y,{flip:fl,a});continue}
  const sp='enemy.'+d.sp;let nm,f=0;
  if(e.dead){const n=frames(sp+'_death');nm=sp+'_death';f=Math.min(n-1,e.dt*9)}
  else if(e.shootT>0||e.pend||e.burst>0){nm=sp+'_aim'}
  else if(Math.abs(e.vx)>4){nm=sp+'_walk';f=e.t*8}
  else nm=sp+'_idle';
  if(!frames(nm))nm=sp+'_idle';
  spr(nm,f,x,e.y,{flip:fl,a});
  if(e.pend==='snipe'){ctx.strokeStyle='rgba(255,40,40,.7)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+e.face*16,e.y-22);ctx.lineTo(x+e.face*16+Math.cos(e.lockA)*400,e.y-22+Math.sin(e.lockA)*400);ctx.stroke()}
  if(e.st==='alert'&&!e.dead)txt('!',x-2,e.y-e.h-12,{c:'#f33',z:10});
 }
}
// ---------- destructible props
const PD={
 barrel:{spr:'tiles.barrel_red',hp:3,w:12,h:22,s:.72,ex:[48,10,0],sc:50},
 radbarrel:{spr:'tiles.barrel_rad',hp:4,w:14,h:24,s:.65,ex:[64,14,1],sc:100},
 crate:{spr:'tiles.crate_wood',hp:3,w:20,h:22,s:.75,drop:1,sc:50},
 ammo:{spr:'tiles.crate_ammo',hp:4,w:26,h:21,s:.75,drop:2,sc:100},
 wall:{spr:'tiles.ruin1',hp:9,w:30,h:36,s:.95,secret:1,rub:'tiles.ruin5',sc:100},
 hut:{spr:'tiles.ruin2',hp:16,w:30,h:36,s:.95,spawn:'soldier',rub:'tiles.ruin6',sc:300,drop:1},
 bunker:{spr:'tiles.bunker',hp:30,w:60,h:34,s:.85,spawn:'mg',rub:'tiles.ruin4',sc:600,drop:2}
};
export function spawnProp(type,x,y){const d=PD[type],p={kind:'prop',type,d,x,y:y===undefined?G.level.gy:y,w:d.w,h:d.h,hp:d.hp,hurtT:0,dead:false,dt:0};
 p.hurt=(dm,hx,hy)=>{if(p.dead)return;p.hp-=dm;p.hurtT=.08;sparks(hx,hy,3,'#da6',60);
  if(p.hp<=0){p.dead=true;addScore(d.sc,p.x,p.y-p.h);sfx('hit');debris(p.x,p.y-p.h/2,10);fx('fx.dust',p.x,p.y,{s:.8,fps:12});
   if(d.ex)explode(p.x,p.y-8,d.ex[0],d.ex[1],'both',!!d.ex[2]);
   if(d.drop===1)dropRandom(p.x,p.y-10);if(d.drop===2){spawnPickup('weapon',p.x,p.y-10,{wid:1+Math.floor(Math.random()*7),fall:1,life:20})}
   if(d.secret){spawnPickup('secret',p.x,p.y-12,{fall:1});spawnPickup('gold',p.x+14,p.y-12,{fall:1});spawnPickup('gem',p.x-14,p.y-12,{fall:1})}
   if(d.spawn){spawnEnemy(d.spawn,p.x,p.y).st='attack'}}};
 G.props.push(p);return p}
export function drawProps(){
 for(const p of G.props){const x=p.x-cam.x;if(x<-80||x>W+80)continue;
  if(p.dead){if(p.d.rub)spr(p.d.rub,0,x,p.y,{s:p.d.s*.9});continue}
  spr(p.d.spr,0,x,p.y,{s:p.d.s,a:p.hurtT>0?.6:undefined});}
}
