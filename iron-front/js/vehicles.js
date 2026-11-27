import {G,W,rnd,clamp,box,hit,addScore} from './engine.js';
import {K,KP} from './input.js';
import {stepBody} from './physics.js';
import {cam,shake} from './camera.js';
import {spr,frames,rect,ctx} from './renderer.js';
import {shot} from './projectiles.js';
import {grenade} from './weapons.js';
import {fx,explode,sparks,smoke} from './explosions.js';
import {sfx,engine} from './audio.js';
const VD={
 tank:{pre:'tank_',hp:70,w:62,h:40,spd:55,name:'TANK'},
 htank:{pre:'htank_',hp:125,w:80,h:40,spd:45,name:'HEAVY TANK'},
 jeep:{pre:'jeep_',hp:55,w:54,h:32,spd:135,name:'JEEP'},
 heli:{pre:'heli_',hp:60,w:84,h:44,spd:115,air:1,name:'HELICOPTER'},
 mech:{pre:'mech_',hp:95,w:30,h:54,spd:78,name:'WALKER MECH'}};
export function spawnVehicle(type,x,y){const d=VD[type],gy=G.level.gy;
 const v={kind:'veh',type,d,x,y:y===undefined?gy:y,vx:0,vy:0,w:d.w,h:d.h,hp:d.hp,maxhp:d.hp,face:1,driven:false,fcd:0,fcd2:0,fire:0,flash:0,inv:0,t:0,dead:false,dt:0,air:!!d.air,gs:d.air?0:1,hostile:false};
 v.hurt=(dm,hx,hy,kx)=>{if(v.dead||!v.driven||v.inv>0)return;v.hp-=dm;v.inv=.15;v.flash=.1;sfx('hit',40);sparks(hx||v.x,hy||v.y-20,4,'#fb4');shake(2);if(v.hp<v.maxhp*.4&&Math.random()<.5)smoke(v.x+rnd(-15,15),v.y-v.h,.7);if(v.hp<=0)destroy(v)};
 G.vehicles.push(v);return v}
function destroy(v){v.dead=true;v.dt=0;explode(v.x,v.y-v.h/2,56,10,'both',true);fx('fx.fire',v.x,v.y,{s:.9,fps:10,life:3});
 if(v.driven){const p=G.player;v.driven=false;p.x=v.x;p.y=Math.min(v.y,G.level.gy);p.vy=-260;p.vx=-v.face*60;p.inv=1.8;p.vehCd=1}engine(false)}
function exit(v){const p=G.player;v.driven=false;p.x=v.x;p.y=v.y;p.vy=-230;p.vx=-v.face*50;p.inv=Math.max(p.inv,.6);p.vehCd=.9;p.jumps=0;v.vx=0}
export function update(dt){
 const p=G.player,drv=G.vehicles.find(v=>v.driven);
 for(const v of G.vehicles){v.t+=dt;v.fcd-=dt;v.fcd2-=dt;v.fire-=dt;v.flash-=dt;v.inv-=dt;
  if(v.dead){v.dt+=dt;continue}
  if(!v.driven){ // parked
   if(v.air){v.y+=((G.level.gy)-v.y)*dt*2}else{v.vx*=.9;stepBody(v,dt)}
   if(!drv&&!p.dead&&p.vehCd<=0&&hit(box(p),{x:v.x-v.w/2-4,y:v.y-v.h-6,w:v.w+8,h:v.h+10})){v.driven=true;p.vehCd=.4;p.inv=Math.max(p.inv,.4);sfx('enter');fx('fx.dust',v.x,v.y,{s:.6})}
   continue}
  drive(v,dt);p.x=v.x;p.y=v.y;
 }
 const d2=G.vehicles.find(v=>v.driven);engine(!!d2,d2?1+Math.abs(d2.vx)/110+(d2.type==='heli'?1.2:0):1);
 G.vehicles=G.vehicles.filter(v=>!(v.dead&&v.dt>3));
}
function drive(v,dt){
 const d=v.d,dir=(K.right?1:0)-(K.left?1:0),up=K.aim,gy=G.level.gy,sh=K.shoot,sec=K.grenade;
 if(dir)v.face=dir;
 if(KP.special&&!v.air||KP.special&&v.y>=gy-3){exit(v);return}
 if(KP.special&&v.air){exit(v);return}
 const f=v.face,fy=v.y-v.h*.55;
 switch(v.type){
  case'tank':case'htank':{
   v.vx=dir*d.spd;
   if(sh&&v.fcd<=0){v.fcd=v.type==='tank'?.5:.62;v.fire=.15;const big=v.type==='htank';
    shot({x:v.x+f*(big?44:36),y:fy-4,vx:f*(up?130:280),vy:up?-260:-6,dmg:big?9:6,rad:big?42:34,grav:up?420:60,life:2.2,spr:'proj.rocket_s',sc:1,r:3,trail:1});
    if(big)shot({x:v.x+f*44,y:fy+2,vx:f*(up?110:250),vy:up?-230:-30,dmg:6,rad:30,grav:up?420:80,life:2.2,spr:'proj.rocket_s',sc:.8,r:3});
    sfx('rocket',60);shake(2);v.vx-=f*12;fx('fx.muzzle',v.x+f*(big?50:42),fy,{s:.9,fps:30,flip:f<0,top:1})}
   if(sec&&v.fcd2<=0){if(v.type==='tank'){v.fcd2=.08;shot({x:v.x+f*38,y:fy+6,vx:f*(up?220:420),vy:up?-300:rnd(-8,8),dmg:1.1,life:.8,sc:1.1});sfx('hmg',60)}
    else{v.fcd2=.05;shot({x:v.x+f*46,y:fy+6,vx:f*230,vy:rnd(-20,20),dmg:.8,life:.4,kind:'flame',pierce:99,r:5});sfx('flame',60)}}
   break}
  case'jeep':{
   v.vx+=dir*420*dt;if(!dir)v.vx*=.96;v.vx=clamp(v.vx,-d.spd,d.spd);
   if(KP.jump&&v.onGround){v.vy=-290;sfx('jump')}
   if(sh&&v.fcd<=0){v.fcd=.07;shot({x:v.x+f*30,y:v.y-26,vx:f*(up?100:440)+v.vx*.3,vy:up?-420:rnd(-12,12),dmg:1.2,life:.7,sc:1.1});v.fire=.1;sfx('hmg',50);fx('fx.muzzle',v.x+f*34,v.y-26,{s:.4,fps:30,flip:f<0,top:1})}
   if(sec&&v.fcd2<=0){v.fcd2=.6;grenade(v.x+f*20,v.y-34,f,up,v.vx)}
   if(Math.abs(v.vx)>70)for(const e of G.enemies)if(!e.dead&&!(e.d.veh||e.d.turret)&&hit(box(v),box(e))&&!(e.rt>0)){e.hurt(5,e.x,e.y-16,Math.sign(v.vx)*200);e.rt=.4}
   break}
  case'heli':{
   v.vx+=((dir*d.spd)-v.vx)*Math.min(1,dt*3.5);const vy=K.jump?-95:K.down?95:0;v.vy+=(vy-v.vy)*Math.min(1,dt*5);v.y+=v.vy*dt;v.y=clamp(v.y,70,gy);
   if(sh&&v.fcd<=0){v.fcd=.07;shot({x:v.x+f*48,y:v.y-12,vx:f*430,vy:f*0+(up?-200:60),dmg:1.2,life:.8,sc:1.1});v.fire=.1;sfx('hmg',50)}
   if(sec&&v.fcd2<=0){v.fcd2=.5;shot({x:v.x+f*30,y:v.y-6,vx:f*150,vy:70,dmg:8,rad:40,acc:230,spr:'proj.rocket_s',sc:.9,trail:1,life:2,r:3});sfx('rocket',60)}
   break}
  case'mech':{
   v.vx=dir*d.spd;if(KP.jump&&v.onGround){v.vy=-310;sfx('jump')}
   const wasAir=!v.onGround,pv=v.vy;
   if(sh&&v.fcd<=0){v.fcd=.05;const a=up?-Math.PI/2:(f>0?0:Math.PI)+rnd(-.05,.05);shot({x:v.x+f*26,y:v.y-38,vx:Math.cos(a)*470,vy:Math.sin(a)*470,dmg:1.1,life:.7,sc:1.1,spr:'proj.streaks'});v.fire=.08;sfx('hmg',45);fx('fx.muzzle',v.x+f*30,v.y-38,{s:.5,fps:30,flip:f<0,top:1})}
   if(sec&&v.fcd2<=0){v.fcd2=.55;shot({x:v.x+f*10,y:v.y-52,vx:f*190,vy:up?-190:-60,dmg:8,rad:38,acc:150,spr:'proj.rocket_s',sc:.9,trail:1,life:2,grav:up?200:0,r:3});sfx('rocket',60)}
   v.pv=pv;break}
 }
 if(v.type!=='heli'){const was=v.onGround,pvy=v.vy;stepBody(v,dt);if(v.type==='mech'&&v.onGround&&!was&&pvy>220){explode(v.x,v.y-4,34,5,'p',false);fx('fx.dust',v.x,v.y,{s:.8})}}
 else v.x+=v.vx*dt;
 v.x=clamp(v.x,cam.minX+20,G.level.len-20);if(cam.lock)v.x=clamp(v.x,cam.x+25,cam.x+W-25);
 for(const e of G.enemies)if(e.rt>0)e.rt-=dt;
}
export function draw(){
 for(const v of G.vehicles){const x=v.x-cam.x;if(x<-120||x>W+120)continue;const pre='veh.'+v.d.pre,fl=v.face<0,a=v.flash>0?.55:undefined;
  if(v.dead){const n=frames(pre+'death');if(n)spr(pre+'death',Math.min(n-1,v.dt*5),x,v.y,{flip:fl});continue}
  let nm,f=0;
  switch(v.type){
   case'tank':case'htank':nm=v.fire>0?pre+'fire':Math.abs(v.vx)>5?pre+'move':pre+'idle';f=v.fire>0?1:v.t*10;break;
   case'jeep':nm=v.fire>0?pre+'fire':Math.abs(v.vx)>8?pre+'drive':pre+'idle';f=v.fire>0?v.t*20:v.t*12;break;
   case'heli':nm=v.fire>0?pre+'fire':pre+'a';f=v.t*16;break;
   case'mech':nm=v.fire>0?pre+'fire':Math.abs(v.vx)>5?pre+'walk':pre+'idle';f=v.t*(v.fire>0?16:Math.abs(v.vx)>5?9:3);break}
  const bob=v.type==='heli'?Math.sin(v.t*5)*1.5:0;
  spr(nm,f,x,v.y+bob,{flip:fl,a});
  if(!v.driven){const by=v.y-v.h-10+Math.sin(v.t*5)*2;ctx.fillStyle='#fd3';ctx.beginPath();ctx.moveTo(x-5,by-6);ctx.lineTo(x+5,by-6);ctx.lineTo(x,by);ctx.fill()}
 }
}
