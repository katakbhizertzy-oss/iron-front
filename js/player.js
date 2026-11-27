import {G,W,H,rnd,clamp,D} from './engine.js';
import {K,KP} from './input.js';
import {stepBody} from './physics.js';
import {cam,shake} from './camera.js';
import {spr,ctx,anim} from './renderer.js';
import {WP,fireWeapon,grenade} from './weapons.js';
import {explode,fx,sparks,debris} from './explosions.js';
import {sfx} from './audio.js';
import {clear} from './projectiles.js';
let strikes=[];
export function newPlayer(x){
 const p={x,y:G.level.gy,vx:0,vy:0,w:14,h:34,face:1,hp:100,maxHp:100,onGround:true,jumps:0,crouch:false,roll:0,rollCd:0,inv:1.5,hurtT:0,dead:false,deadT:0,wep:0,own:[1,0,0,0,0,0,0,0],ammo:[Infinity,0,0,0,0,0,0,0],gren:10,spec:1,fcd:0,gT:0,gThrown:true,at:0,shootT:0,recoil:0,vehCd:0,victory:false,ckpt:x};
 p.hit=(d,kx)=>hurt(p,d,kx);p.hurt=p.hit;return p}
function hurt(p,d,kx=0){
 if(p.inv>0||p.dead||p.victory)return;const v=G.vehicles.find(v=>v.driven);if(v){v.hurt(d,v.x,v.y,kx);return}
 p.hp-=d;p.inv=1.3;p.hurtT=.25;p.vx=kx*1.2;p.vy=-130;p.roll=0;sfx('hurt');shake(4);sparks(p.x,p.y-20,6,'#e33');
 if(p.hp<=0){p.dead=true;p.deadT=0;p.vy=-200;sfx('die');G.lives--}
}
export function respawn(){
 const p=G.player,L=G.level;let x=L.ckx||40;if(cam.lock)x=cam.lock.l+60;
 p.x=x;p.y=L.gy;p.vx=p.vy=0;p.dead=false;p.deadT=0;p.hp=p.maxHp;p.inv=2.5;p.wep=0;p.own=[1,0,0,0,0,0,0,0];p.ammo=[Infinity,0,0,0,0,0,0,0];p.gren=Math.max(p.gren,6);p.roll=0;
 G.vehicles=G.vehicles.filter(v=>!v.driven);clear('e');
 if(!cam.lock){cam.x=Math.max(0,x-80);cam.minX=cam.x}
 G.enemies=G.enemies.filter(e=>e.x<cam.x-60||e.x>cam.x+W+20&&false);
}
export function giveWeapon(i){const p=G.player;p.own[i]=1;p.ammo[i]=(p.ammo[i]||0)+WP[i].ammo;p.wep=i}
function nextWeapon(){const p=G.player;for(let k=1;k<=8;k++){const i=(p.wep+k)%8;if(p.own[i]&&p.ammo[i]>0){p.wep=i;return}}}
export function update(dt){
 const p=G.player;if(!p)return;
 p.at+=dt;p.fcd-=dt;p.inv-=dt;p.hurtT-=dt;p.shootT-=dt;p.recoil-=dt;p.vehCd-=dt;p.rollCd-=dt;
 for(const s of strikes){s.t-=dt;if(s.t<=0&&!s.d){s.d=1;explode(s.x,G.level.gy-4,52,14,'p',true)}}strikes=strikes.filter(s=>!s.d);
 if(p.dead){p.deadT+=dt;p.vx*=.95;stepBody(p,dt);if(p.deadT>1.9){if(G.lives<0)G.hooks.over();else respawn()}return}
 if(p.victory){p.vx=0;stepBody(p,dt);return}
 if(G.vehicles.some(v=>v.driven)){return}
 const dir=(K.right?1:0)-(K.left?1:0),up=K.aim,was=p.onGround;
 if(p.roll>0){p.roll-=dt;p.vx=p.face*150}
 else{
  p.crouch=K.down&&p.onGround;
  if(KP.down&&p.onGround&&dir&&p.rollCd<=0){p.roll=.4;p.rollCd=.75;p.inv=Math.max(p.inv,.4);p.face=dir;p.vx=dir*150;p.crouch=false;sfx('jump')}
  else{const tv=p.crouch?0:dir*90,ice=G.level.ice&&p.onGround&&G.level.ice(p.x);p.vx+=(tv-p.vx)*Math.min(1,dt*(ice?2.2:p.onGround?18:9));if(!dir&&!ice&&Math.abs(p.vx)<5)p.vx=0;if(p.hurtT>0)p.vx*=.97}
 }
 if(dir&&p.roll<=0&&p.hurtT<=0)p.face=dir;
 if(KP.jump&&p.roll<=0){
  if(p.crouch&&p.plat){p.drop=.3;p.y+=2}
  else if(p.onGround){p.vy=-345;p.jumps=1;sfx('jump')}
  else if(p.jumps<2){p.vy=-300;p.jumps=2;sfx('jump');sparks(p.x,p.y,4,'#ccc',60)}
 }
 stepBody(p,dt);
 if(p.onGround){if(!was){sfx('land');fx('fx.dust',p.x,p.y,{s:.5,fps:14})}p.jumps=0}
 const L=G.level;let lo=cam.minX+8,hi=L.len-8;if(cam.lock){lo=cam.x+8;hi=cam.x+W-8}p.x=clamp(p.x,lo,hi);
 // shooting
 if(K.shoot&&p.roll<=0&&p.fcd<=0&&p.hurtT<=0){
  if(p.ammo[p.wep]<=0){p.wep=0;nextWeapon();if(p.ammo[p.wep]<=0)p.wep=0}
  const w=p.wep,a=up?-Math.PI/2:(p.face>0?0:Math.PI),mx=up?p.x+p.face*5:p.x+p.face*22,my=up?p.y-p.h-4:(p.crouch?p.y-14:p.y-23);
  fireWeapon(w,mx,my,a,p.vx);p.ammo[w]--;p.fcd=WP[w].rate*(w===0?1:1);p.shootT=.2;p.recoil=.06;shake(w===2||w===3?2.5:.6);
  if(p.ammo[w]<=0&&w>0){p.wep=0;nextWeapon()}
 }
 if(KP.grenade&&p.gren>0&&p.gT<=0&&p.roll<=0){p.gT=.38;p.gThrown=false}
 if(p.gT>0){p.gT-=dt;if(!p.gThrown&&p.gT<.24){grenade(p.x+p.face*10,p.y-26,p.face,up,p.vx);p.gren--;p.gThrown=true;sfx('jump')}}
 if(KP.switch)nextWeapon();
 if(KP.special&&p.spec>0){p.spec--;sfx('warn');for(let i=0;i<7;i++)strikes.push({t:i*.14,x:cam.x+30+i*70+rnd(-10,10)})}
}
export function draw(){
 const p=G.player;if(!p||G.vehicles.some(v=>v.driven))return;
 if(p.inv>0&&!p.dead&&((p.at*14)|0)%2)return;
 let n='idle',f=0,fl=p.face<0,sh=p.shootT>0,x=p.x-cam.x-(p.recoil>0?p.face*1.5:0);
 if(p.dead){n='death';f=Math.min(5,p.deadT*7)}
 else if(p.victory){n='victory';f=p.at*6}
 else if(p.hurtT>0)n='hurt';
 else if(p.roll>0){spr('player.roll',0,x,p.y,{flip:fl});return}
 else if(p.gT>0&&!p.gThrown||p.gT>0){n='grenade';f=(.38-p.gT)/.38*5.9}
 else if(!p.onGround){const up=K.aim;n=up?'jumpaimup':sh?'jumpshoot':'jump';f=n==='jump'?(p.vy<-120?1:p.vy<80?2:3):0}
 else if(p.crouch){n=sh?'crouchshoot':'crouch';f=1}
 else if(K.aim){n=sh?'aimupshoot':'aimup';f=p.at*14}
 else if(Math.abs(p.vx)>12){n=sh?'walk':'run';f=p.at*12}
 else if(sh){n='shoot';f=p.at*14}
 else{n='idle';f=p.at*6}
 spr('player.'+n,f,x,p.y,{flip:fl});
}
