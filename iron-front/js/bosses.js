import {G,W,rnd,clamp,D,addScore,box,hit} from './engine.js';
import {spr,frames,rect,ctx,txt} from './renderer.js';
import {cam,shake} from './camera.js';
import {shot,clear} from './projectiles.js';
import {fx,explode,sparks,smoke,debris} from './explosions.js';
import {pTarget} from './collision.js';
import {sfx} from './audio.js';
import {stepBody} from './physics.js';
const SPEC={tank:{w:110,h:58,hp:300,name:'IRON BEHEMOTH'},heli:{w:120,h:50,hp:340,name:'HELLHAWK GUNSHIP'},mech:{w:56,h:104,hp:460,name:'COLOSSUS WALKER'}};
export function spawnBoss(type,x,lvl=1){
 const s=SPEC[type],gy=G.level.gy;
 const B={kind:'boss',type,name:s.name,x,y:type==='heli'?gy-110:gy,vx:0,vy:0,w:s.w,h:s.h,hp:s.hp*D().hp*(1+.35*(lvl-1)),active:false,st:'enter',t:0,life:0,phase:1,face:-1,dead:false,dt:0,hurtT:0,cd:1.5,tele:0,burst:0,bt:0,lvl,last:'',ex:0,contact:0,gs:1,ax:0};
 B.maxhp=B.hp;B.hurt=(d,hx,hy,kx)=>bhurt(B,d,hx,hy);B.weakAt=(x,y)=>weak(B,x,y);G.boss=B;sfx('boss');return B}
function weak(B,x,y){
 if(B.type==='tank')return y<B.y-B.h*.55?1.5:1;
 if(B.type==='heli')return Math.abs(x-(B.x+B.face*40))<30?1.5:1;
 return (B.st==='laser'&&B.t<B.tt+1.3)||B.core?2:(y<B.y-B.h*.65?1.3:1)}
function bhurt(B,d,hx,hy){
 if(B.dead||!B.active)return;B.hp-=d;B.hurtT=.07;sparks(hx,hy,2,'#ffa',70);
 const r=B.hp/B.maxhp;B.phase=r<.3?3:r<.65?2:1;
 if(B.hp<=0){B.dead=true;B.dt=0;B.hp=0;G.kills++;addScore(5000*B.lvl,B.x,B.y-B.h);clear('e');sfx('big');shake(10);B.vx=0}
}
const go=(B,s,t=0)=>{B.st=s;B.t=0;B.tt=t};
function bullet(x,y,a,sp,dm,o={}){shot(Object.assign({team:'e',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg:dm,life:3,spr:'proj.bullets',f:6,sc:1.2,r:2.5},o))}
function pick(B,list){let k;do{k=list[Math.floor(Math.random()*list.length)]}while(k===B.last&&list.length>1);B.last=k;return k}
function aimA(x,y){const t=pTarget();return Math.atan2(t.y-Math.min(18,t.h*.5)-y,t.x-x)}
const rate=B=>D().rate*(1-.08*(B.lvl-1))*(B.phase===3?.75:1);
function contactHit(B,dm){if(B.contact>0)return;const t=pTarget();if(!G.player.dead&&hit(box(B),box(t))){G.player.hit(dm*D().dmg,Math.sign(t.x-B.x)*160);B.contact=.9}}
function arena(){return cam.lock?cam.lock.l:cam.x}
// ---- TANK
function tankU(B,dt){
 const L=arena(),pl=pTarget();B.face=pl.x>B.x?1:-1;B.contact-=dt;
 switch(B.st){
  case'move':{B.vx=Math.sign(B.tx-B.x)*45;B.x+=B.vx*dt;if(B.t>1.2||Math.abs(B.tx-B.x)<4){B.vx=0;const k=pick(B,B.phase===1?['cannon','mg']:B.phase===2?['cannon','mg','missile']:['cannon','missile','charge','mg']);go(B,'tele',k==='charge'?.9:k==='mg'?.4:.75);B.next=k;sfx('warn')}break}
  case'tele':if(B.t>=B.tt){const k=B.next;
    if(k==='cannon'){const a=aimA(B.x+B.face*60,B.y-40);bullet(B.x+B.face*62,B.y-40,a*.8-.12*(B.face>0?1:-1)*0,230,22,{spr:'proj.rocket_s',f:0,sc:1.5,rad:42,grav:90,life:3,r:4});shake(4);sfx('rocket');go(B,'fire',.6);B.frm='bt_fire'}
    else if(k==='mg'){B.burst=10;B.bt=0;go(B,'fire',1.2);B.frm='bt_fire_s'}
    else if(k==='missile'){for(let i=0;i<4;i++)shot({team:'e',x:B.x-B.face*10,y:B.y-60,vx:rnd(-60,60)+B.face*30,vy:-210-i*18,dmg:14,rad:28,home:2.4,acc:55,spr:'proj.missile',sc:1,trail:1,life:3.6,r:3});sfx('rocket');go(B,'fire',1.1);B.frm='bt_msl'}
    else{go(B,'charge',1.5);B.dir=B.face;sfx('boss')}}break;
  case'fire':if(B.burst>0){B.bt-=dt;if(B.bt<=0){bullet(B.x+B.face*60,B.y-30,aimA(B.x,B.y-30)+rnd(-.08,.08),230,6);sfx('eshoot',50);B.burst--;B.bt=.08}}
   if(B.t>=B.tt){go(B,'move');B.tx=clamp(L+W*.45+rnd(0,W*.45),L+190,L+W-70)}break;
  case'charge':B.x+=B.dir*135*dt;contactHit(B,24);if(Math.random()<dt*20)fx('fx.dust',B.x-B.dir*50,B.y,{s:.6});if(B.t>=B.tt||B.x<L+90||B.x>L+W-60){go(B,'move');B.tx=L+W-110}break;
  default:go(B,'move');B.tx=L+W-110;
 }
 B.x=clamp(B.x,L+70,L+W-55);B.y=G.level.gy;
 if(B.phase>=2&&Math.random()<dt*6)smoke(B.x+rnd(-20,20),B.y-B.h,.6);
}
// ---- HELI
function heliU(B,dt){
 const L=arena(),pl=pTarget();B.face=pl.x>B.x?1:-1;B.contact-=dt;const gy=G.level.gy;
 switch(B.st){
  case'move':{const hy=gy-115+Math.sin(B.life*1.5)*14;B.x+=clamp(B.tx-B.x,-70,70)*dt*1.6;B.y+=(hy-B.y)*dt*3;
   if(B.t>1.3){const k=pick(B,B.phase===1?['strafe','missile']:['strafe','missile','dive']);B.next=k;go(B,'tele',k==='dive'?.9:.5);sfx('warn')}break}
  case'tele':B.y+=(gy-125-B.y)*dt*2;if(B.t>=B.tt){const k=B.next;
    if(k==='strafe'){B.burst=14;B.bt=0;go(B,'fire',1.8);B.frm='bh_fire'}
    else if(k==='missile'){B.mc=B.phase>1?5:3;B.bt=0;go(B,'fire',2);B.frm='bh_msl'}
    else{go(B,'dive',1.8);B.dir=pl.x>B.x?1:-1;sfx('boss')}}break;
  case'fire':
   if(B.burst>0){B.bt-=dt;if(B.bt<=0){const a=aimA(B.x+B.face*55,B.y-15);for(let i=-1;i<=1;i++)bullet(B.x+B.face*55,B.y-15,a+i*.14,200,6);sfx('eshoot',50);B.burst--;B.bt=.11}}
   if(B.mc>0){B.bt-=dt;if(B.bt<=0){shot({team:'e',x:B.x+B.face*30,y:B.y-10,vx:B.face*100,vy:-40,dmg:12,rad:26,home:1.9,acc:45,spr:'proj.missile',sc:1,trail:1,life:3.4,r:3});sfx('rocket',50);B.mc--;B.bt=.4}}
   B.x+=clamp(B.tx-B.x,-30,30)*dt;
   if(B.t>=B.tt){go(B,'move');B.tx=clamp(L+W*.5+rnd(0,W*.4),L+200,L+W-60)}break;
  case'dive':{const down=B.t<.5;B.y+=((down?gy-42:gy-115)-B.y)*dt*5;B.x+=B.dir*(B.t>.4?210:0)*dt;contactHit(B,24);
   if(B.t>=B.tt||B.x<L+50||B.x>L+W-40){go(B,'move');B.tx=L+W-110;}break}
  default:go(B,'move');B.tx=L+W-120;
 }
 B.x=clamp(B.x,L+60,L+W-50);
 if(B.phase>=2&&Math.random()<dt*8)smoke(B.x-B.face*30,B.y-20,.6);
}
// ---- MECH
function mechU(B,dt){
 const L=arena(),pl=pTarget(),dx=pl.x-B.x;B.face=dx>0?1:-1;B.contact-=dt;B.core=false;
 switch(B.st){
  case'move':{const ad=Math.abs(dx);B.vx=ad>180?B.face*38:ad<110?-B.face*34:0;B.x+=B.vx*dt;
   if(B.t>1.1&&B.cd<=0){const k=pick(B,B.phase===1?['burst']:B.phase===2?['burst','slam']:['burst','slam','laser','missile']);B.cd=1.1*rate(B);B.next=k;go(B,'tele',k==='laser'?1.3:k==='slam'?.8:.5);sfx('warn')}break}
  case'tele':B.core=B.next==='laser';if(B.t>=B.tt){const k=B.next;
   if(k==='burst'){B.burst=16;B.bt=0;go(B,'fire',1.9);B.frm=4}
   else if(k==='missile'){for(let i=0;i<3;i++)shot({team:'e',x:B.x,y:B.y-95,vx:rnd(-50,50),vy:-200-i*25,dmg:14,rad:28,home:2.2,acc:55,spr:'proj.missile',sc:1,trail:1,life:3.4,r:3});sfx('rocket');go(B,'fire',1.1);B.frm=2}
   else if(k==='slam'){go(B,'jump');B.vy=-430;B.vx=clamp(dx*.9,-130,130);B.gs=1;B.air=false}
   else{go(B,'laser',.01)}}break;
  case'fire':if(B.burst>0){B.bt-=dt;if(B.bt<=0){bullet(B.x+B.face*40,B.y-62,aimA(B.x,B.y-62)+rnd(-.1,.1),230,6);sfx('eshoot',50);fx('fx.muzzle',B.x+B.face*46,B.y-62,{s:.5,fps:30,flip:B.face<0,top:1});B.burst--;B.bt=.1}}
   if(B.t>=B.tt)go(B,'move');break;
  case'jump':B.x+=B.vx*dt;stepBody(B,dt);if(B.t>.2&&B.onGround){explode(B.x,B.y,36,10,'e',false);shake(8);for(const s of[-1,1])shot({team:'e',x:B.x+s*30,y:B.y-6,vx:s*165,vy:0,dmg:14,spr:'proj.orb',fps:14,sc:1.3,r:6,life:2.6,rot:false});go(B,'move');B.vx=0}break;
  case'laser':B.core=B.t<B.tt+1.3;
   if(B.t>=B.tt&&B.t<B.tt+1.2){const x0=B.face>0?B.x+34:B.x-34-330,r={x:x0,y:G.level.gy-38,w:330,h:15};const t=pTarget();if(!G.player.dead&&hit(r,box(t))&&B.contact<=0){G.player.hit(18*D().dmg,B.face*60);B.contact=.35}if(Math.random()<.5)sparks(x0+(B.face>0?rnd(330):rnd(330)),G.level.gy-30,1,'#8ff',80)}
   if(B.t>=B.tt+1.5)go(B,'move');break;
  default:go(B,'move');
 }
 B.y=Math.min(B.y,G.level.gy);if(B.st!=='jump'){B.y=G.level.gy}
 B.x=clamp(B.x,L+50,L+W-40);
}
const UPD={tank:tankU,heli:heliU,mech:mechU};
export function update(dt){
 const B=G.boss;if(!B)return;B.t+=dt;B.life+=dt;B.hurtT-=dt;B.cd-=dt;
 if(B.dead){B.dt+=dt;B.ex-=dt;if(B.ex<=0&&B.dt<2.6){B.ex=.11;const px=B.x+rnd(-B.w/2,B.w/2),py=B.y-rnd(0,B.h);explode(px,py,rnd(18,30),0,'p');sfx('boom',90)}
  if(B.type==='heli'&&!B.landed){B.vy+=380*dt;B.y+=B.vy*dt;B.x+=B.face*-30*dt;if(B.y>=G.level.gy){B.y=G.level.gy;B.landed=true;explode(B.x,B.y-10,60,0,'p',true)}}
  if(B.dt>2.7&&!B.fin){B.fin=1;explode(B.x,B.y-B.h/2,70,0,'p',true);fx('fx.fire',B.x,B.y,{s:1.2,fps:10,life:6});G.bossDead=1}return}
 if(!B.active){B.x+=(arena()+W-110-B.x)*Math.min(1,dt*1.5)+(B.x>arena()+W-100?-30*dt:0);if(B.x<=arena()+W-100||B.t>4){B.active=true;go(B,'move');B.tx=arena()+W-110;B.cd=.5}return}
 UPD[B.type](B,dt);
}
export function draw(){
 const B=G.boss;if(!B)return;const x=B.x-cam.x,fl=B.face<0,y=B.y;
 if(x<-200||x>W+200)return;
 if(B.type==='tank'){
  if(B.dead){const n=B.dt;if(n<2.7){spr('boss.bt_idle',0,x+rnd(-1,1),y,{flip:fl,a:Math.random()<.7?1:.6})}else{spr('boss.bt_core'+(B.dt>3.4?3:Math.floor(B.dt*3)%3),0,x,y,{flip:fl})}return}
  let nm='bt_idle';if(B.st==='move')nm='bt_mv';else if(B.st==='fire')nm=B.frm||'bt_idle';else if(B.st==='charge')nm='bt_flame';else if(B.st==='tele')nm=B.t*8%2<1?'bt_idle':'bt_idle2';else nm=((B.life*3)|0)%2?'bt_idle':'bt_idle2';
  if(B.hurtT>0&&nm==='bt_idle')nm='bt_hit'+(B.phase-1);
  spr('boss.'+nm,0,x+(B.st==='tele'?rnd(-.8,.8):0),y,{flip:fl});
  if(B.st==='tele'){rect(x-B.face*0-20,y-B.h-10,40,3,'#f22',.4+.4*Math.sin(B.t*30))}
 }else if(B.type==='heli'){
  if(B.dead&&!B.landed){spr('boss.bh_fall',0,x,y,{flip:fl,rot:B.dt*3*B.face});return}
  if(B.dead){spr('boss.bh_wreck',0,x,y,{});return}
  let nm=['bh_a','bh_b','bh_c'][(B.life*16|0)%3];
  if(B.st==='fire')nm=B.frm||nm;if(B.hurtT>0)nm='bh_hit';else if(B.phase===3&&B.st!=='fire')nm='bh_dmg2';else if(B.phase===2&&B.st!=='fire'&&((B.life*5)|0)%3===0)nm='bh_dmg1';
  spr('boss.'+nm,0,x,y+Math.sin(B.life*5)*1.5,{flip:fl});
  if(B.st==='tele'&&B.next==='dive')txt('!',x-3,y-B.h-14,{c:'#f33',z:12});
 }else{
  if(B.dead){if(B.dt<2.7)spr('boss.bm_dmg',0,x+rnd(-1,1),y,{flip:fl});else spr(B.dt<3.3?'boss.bm_fall':'boss.bm_wreck',0,x,y,{flip:fl});return}
  let nm='boss.bm_a',f=0;const b=B.phase>=3?'boss.bm_b':'boss.bm_a';
  if(B.st==='fire'){nm='boss.bm_a';f=4+((B.life*18)|0)%2}else if(B.core){nm='boss.bm_core';f=0}else if(B.st==='jump'){nm='boss.bm_a';f=2}else if(Math.abs(B.vx)>5){nm=b;f=B.life*6}else{nm=b;f=0}
  if(B.hurtT>0&&B.st!=='fire')nm='boss.bm_hit';
  spr(nm,f,x+(B.st==='tele'?rnd(-.8,.8):0),y,{flip:fl});
  if(B.st==='laser'&&B.t>=B.tt&&B.t<B.tt+1.2){const w=330,x0=B.face>0?x+34:x-34-w,by=G.level.gy-38;ctx.fillStyle='rgba(120,255,255,.35)';ctx.fillRect(x0,by-4,w,23);ctx.fillStyle='#bff';ctx.fillRect(x0,by+2,w,11);ctx.fillStyle='#fff';ctx.fillRect(x0,by+6,w,3)}
  else if(B.st==='laser'){ctx.fillStyle='rgba(255,60,60,.5)';const w=330,x0=B.face>0?x+34:x-34-w;ctx.fillRect(x0,G.level.gy-32,w,2)}
 }
}
