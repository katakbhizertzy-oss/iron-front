import {G,rnd,D} from './engine.js';
import {spr,frames,ctx,rect} from './renderer.js';
import {cam,shake} from './camera.js';
import {sfx} from './audio.js';
import {pTarget} from './collision.js';
const FX=Array.from({length:220},()=>({on:false})),PR=Array.from({length:260},()=>({on:false}));
export function fx(name,x,y,o={}){for(const f of FX)if(!f.on){Object.assign(f,{on:true,name,x,y,t:-(o.delay||0),fps:o.fps||16,s:o.s||1,vx:o.vx||0,vy:o.vy||0,a:o.a,flip:o.flip,loop:o.loop||0,life:o.life||0,top:o.top||0});return f}}
export function sparks(x,y,n,c='#fc4',sp=120,g=300){for(let i=0;i<n;i++){const p=PR.find(p=>!p.on);if(!p)return;const a=rnd(6.28),v=rnd(.3,1)*sp;Object.assign(p,{on:true,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,life:rnd(.3,.8),c,sz:rnd(1,2.5),g})}}
export function debris(x,y,n,cols=['#6a5a3a','#4a3a22','#888']){for(let i=0;i<n;i++){const p=PR.find(p=>!p.on);if(!p)return;Object.assign(p,{on:true,x,y,vx:rnd(-110,110),vy:rnd(-220,-60),life:rnd(.6,1.2),c:cols[i%cols.length],sz:rnd(2,4),g:520})}}
export function smoke(x,y,s=1){fx('fx.smoke',x,y,{s:s*.6,fps:9,vy:-16,a:.8})}
export function update(dt){
 for(const f of FX)if(f.on){f.t+=dt;if(f.t<0)continue;f.x+=f.vx*dt;f.y+=f.vy*dt;const n=frames(f.name);if(f.life?f.t>f.life:(!f.loop&&f.t*f.fps>=n))f.on=false}
 const gy=G.level?G.level.gy:232;
 for(const p of PR)if(p.on){p.life-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>gy){p.y=gy;p.vy*=-.3;p.vx*=.6}if(p.life<=0)p.on=false}
}
export function draw(top){
 for(const f of FX)if(f.on&&f.t>=0&&!!f.top===top){const n=frames(f.name);spr(f.name,f.loop?f.t*f.fps%n:Math.min(n-1,f.t*f.fps|0),f.x-cam.x,f.y,{s:f.s,a:f.a,flip:f.flip})}
 if(top)for(const p of PR)if(p.on){rect(p.x-cam.x,p.y,p.sz,p.sz,p.c,Math.min(1,p.life*2))}
}
// area damage; team p => hurts hostile things, e => hurts player side. both => everything
export function explode(x,y,r,dmg,team='p',big=false){
 fx(big?'fx.ground':'fx.boomS',x,y-(big?8:2),{s:big?r/30:r/16,fps:big?14:18,top:1});
 for(let i=0;i<(big?5:2);i++)fx('fx.boomS',x+rnd(-r*.6,r*.6),y+rnd(-r*.5,r*.3),{s:r/26,fps:rnd(12,20),delay:rnd(.04,.3),top:1});
 smoke(x,y-10,r/30);sparks(x,y,big?18:8,'#fd5',160);debris(x,y,big?10:5);
 sfx(big?'big':'boom',60);shake(big?7:3.5);
 const rr=(o)=>{const cx=o.x,cy=o.y-o.h/2;const d=Math.hypot(cx-x,cy-y)-Math.max(o.w,o.h)*.35;return d<r?1-Math.max(0,d)/r:0};
 if(team==='p'||team==='both'){
  const hs=[...G.enemies,...G.props];if(G.boss&&G.boss.active)hs.push(G.boss);
  for(const o of hs){if(o.dead)continue;const k=rr(o);if(k>0){o.hurt(Math.max(1,dmg*(.45+.55*k)),o.x,o.y-o.h/2,Math.sign(o.x-x)*140*k)}}
 }
 if(team==='e'||team==='both'){
  const t=pTarget();const k=rr(t);if(k>0&&!G.player.dead)G.player.hit(dmg*(.5+.5*k)*D().dmg,Math.sign(t.x-x)*120);
 }
}
