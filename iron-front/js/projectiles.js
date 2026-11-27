import {G,W,rnd,D,box,hit} from './engine.js';
import {spr,frames,ctx,rect} from './renderer.js';
import {cam} from './camera.js';
import {fx,explode,sparks,smoke} from './explosions.js';
import {forHostile,pTarget} from './collision.js';
import {sfx} from './audio.js';
const P=Array.from({length:300},()=>({on:false,ht:[]}));
const DEF={team:'p',dmg:1,life:1,r:2,pierce:0,grav:0,bounce:0,rad:0,spr:'proj.bullets',f:0,fa:0,fps:0,sc:1,rot:true,trail:0,home:0,acc:0,fuse:0,big:0,weak:1,age:0,kind:'b',spin:0,imp:'spark'};
export function shot(o){const p=P.find(p=>!p.on);if(!p)return null;const ht=p.ht;ht.length=0;Object.assign(p,DEF,o,{on:true,ht,age:0});return p}
export function clear(team){for(const p of P)if(p.on&&(!team||p.team===team))p.on=false}
function impact(p,hitAt){
 if(p.rad){explode(p.x,p.y,p.rad,p.dmg*(p.team==='e'?1:1),p.team==='p'?'p':'e',p.big)}
 else{fx(p.imp==='cyan'?'fx.cyan':'fx.spark2',p.x,p.y,{s:p.imp==='cyan'?.7:.45,fps:22,top:1});if(p.team==='p')sfx('hit',50)}
}
export function update(dt){
 const gy=G.level.gy,pt=pTarget();
 for(const p of P){if(!p.on)continue;
  p.age+=dt;p.life-=dt;
  if(p.home&&G.player){const t=pt;const a=Math.atan2(t.y-t.h/2-p.y,t.x-p.x);let c=Math.atan2(p.vy,p.vx);let d=a-c;while(d>3.14)d-=6.28;while(d<-3.14)d+=6.28;c+=Math.max(-p.home*dt,Math.min(p.home*dt,d));const s=Math.hypot(p.vx,p.vy);p.vx=Math.cos(c)*s;p.vy=Math.sin(c)*s}
  if(p.acc){const s=Math.hypot(p.vx,p.vy)||1,n=s+p.acc*dt;p.vx*=n/s;p.vy*=n/s}
  if(p.grav)p.vy+=p.grav*dt;
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.trail&&Math.random()<dt*30)smoke(p.x-Math.sign(p.vx)*6,p.y,.4);
  if(p.life<=0){if(p.fuse||p.rad)impact(p);p.on=false;continue}
  if(p.x<cam.x-70||p.x>cam.x+W+70||p.y<-90){p.on=false;continue}
  if(p.y>=gy-1&&p.vy>0){
   if(p.bounce>0){p.y=gy-1;p.vy=-p.vy*.45;p.vx*=.65;p.bounce--;continue}
   if(p.kind==='flame'){p.y=gy-1;p.vy=0}else{impact(p);p.on=false;continue}}
  if(p.team==='p'){
   let dead=false;
   forHostile(o=>{
    if(p.ht.includes(o))return false;
    const b=box(o);if(!(p.x+p.r>b.x&&p.x-p.r<b.x+b.w&&p.y+p.r>b.y&&p.y-p.r<b.y+b.h))return false;
    if(o.solidOnly)return false;
    p.ht.push(o);let m=1;if(o.weakAt)m=o.weakAt(p.x,p.y);
    o.hurt(p.dmg*m,p.x,p.y,Math.sign(p.vx)*40);
    if(m>1)fx('fx.spark',p.x,p.y,{s:.8,fps:20,top:1});
    if(p.rad||p.pierce<=0){impact(p);p.on=false;dead=true;return true}
    p.pierce--;return false});
   if(dead)continue;
  }else{
   const t=pt;if(!G.player.dead&&hit({x:p.x-p.r,y:p.y-p.r,w:p.r*2,h:p.r*2},box(t))){
    if(!p.rad){G.player.hit(p.dmg*D().dmg,Math.sign(p.vx)*80)}
    impact(p);p.on=false;continue}
  }
 }
}
export function draw(){
 for(const p of P){if(!p.on)continue;const x=p.x-cam.x;
  if(p.kind==='flame'){const n=frames('proj.flame');spr('proj.flame',Math.min(n-1,p.age/.45*7|0),x,p.y,{s:p.sc,rot:Math.atan2(p.vy,p.vx)});continue}
  if(p.spin){spr(p.spr,(p.age*14|0)%4,x,p.y,{s:p.sc,rot:p.age*10});continue}
  const f=p.fps?p.age*p.fps:p.f;spr(p.spr,f,x,p.y,{s:p.sc,rot:p.rot?Math.atan2(p.vy,p.vx):0});
 }
}
