import {G,rnd,addScore} from './engine.js';
import {cam} from './camera.js';
import {spr,ctx,rect} from './renderer.js';
import {WP} from './weapons.js';
import {giveWeapon} from './player.js';
import {sfx} from './audio.js';
import {pTarget} from './collision.js';
import {fx} from './explosions.js';
export function spawnPickup(type,x,y,o={}){G.pickups.push({type,x,y,vy:o.fall?0:-100,t:0,wid:o.wid||0,life:o.life||0,fall:!!o.fall,base:o.fall?null:y})}
export function dropRandom(x,y){const r=Math.random();
 if(r<.3)spawnPickup('ammo',x,y,{life:14,fall:1});else if(r<.5)spawnPickup('health',x,y,{life:14,fall:1});else if(r<.65)spawnPickup('grenade',x,y,{life:14,fall:1});
 else if(r<.8)spawnPickup('weapon',x,y,{wid:1+Math.floor(Math.random()*7),life:16,fall:1});else spawnPickup('gem',x,y,{life:12,fall:1})}
export function update(dt){
 const t=pTarget(),p=G.player,gy=G.level.gy;
 for(const k of G.pickups){k.t+=dt;if(k.fall||k.vy<0){k.vy+=500*dt;k.y+=k.vy*dt;if(k.y>=gy-2){k.y=gy-2;k.vy=0;k.fall=false}}
  if(k.life&&k.t>k.life)k.dead=1;
  if(!p.dead&&Math.abs(k.x-t.x)<16+t.w/3&&k.y>t.y-t.h-12&&k.y<t.y+14&&!k.dead){collect(k,p);k.dead=1}}
 G.pickups=G.pickups.filter(k=>!k.dead);
}
function pop(k,s){G.popups.push({x:k.x,y:k.y-14,t:1,s})}
function collect(k,p){sfx('pickup');
 switch(k.type){
  case'ammo':{const w=p.wep;if(w>0)p.ammo[w]+=Math.ceil(WP[w].ammo*.6);else for(let i=1;i<8;i++)if(p.own[i])p.ammo[i]+=Math.ceil(WP[i].ammo*.4);p.gren=Math.min(30,p.gren+3);pop(k,'AMMO');break}
  case'health':{p.hp=Math.min(p.maxHp,p.hp+40);const v=G.vehicles.find(v=>v.driven);if(v)v.hp=Math.min(v.maxhp,v.hp+35);pop(k,'+HP');break}
  case'weapon':giveWeapon(k.wid);pop(k,WP[k.wid].n);break;
  case'grenade':p.gren=Math.min(30,p.gren+4);pop(k,'+GRENADES');break;
  case'special':p.spec++;pop(k,'+AIRSTRIKE');break;
  case'life':G.lives++;pop(k,'1UP');break;
  case'gem':addScore(500,k.x,k.y-10);break;
  case'gold':addScore(1000,k.x,k.y-10);break;
  case'secret':addScore(5000,k.x,k.y-10);G.secrets++;pop(k,'SECRET FOUND!');break;
 }
 fx('fx.spark',k.x,k.y,{s:.8,fps:20,top:1});
}
export function draw(){
 for(const k of G.pickups){if(k.life&&k.life-k.t<3&&((k.t*10)|0)%2)continue;const x=k.x-cam.x,b=Math.sin(k.t*5)*2,y=k.y+b;if(x<-30||x>510)continue;
  switch(k.type){
   case'ammo':spr('tiles.crate_ammo',0,x,y+2,{s:.55});break;
   case'health':rect(x-7,y-14+b,14,14,'#eee');rect(x-1,y-12+b,2,10,'#d22');rect(x-5,y-8+b,10,2,'#d22');break;
   case'weapon':rect(x-9,y-18+b,18,18,'#112',.6);spr(WP[k.wid].icon,0,x,y-9,{s:.5});break;
   case'grenade':spr('proj.grenrow',0,x,y-7,{s:1.6,rot:Math.sin(k.t*3)*.3});break;
   case'special':rect(x-6,y-14+b,12,12,'#a3f');rect(x-3,y-11+b,6,6,'#fff');break;
   case'life':rect(x-7,y-14+b,14,14,'#2a2');rect(x-4,y-11+b,8,8,'#fff');break;
   case'gem':case'secret':{const c=k.type==='gem'?'#4ef':'#fd3',s=k.type==='gem'?6:9;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-s*2+b);ctx.lineTo(x+s,y-s+b);ctx.lineTo(x,y+b);ctx.lineTo(x-s,y-s+b);ctx.fill();ctx.fillStyle='#fff8';ctx.fillRect(x-1,y-s*1.6+b,2,3);break}
   case'gold':rect(x-8,y-7+b,16,7,'#ec3');rect(x-8,y-7+b,16,2,'#fe8');rect(x-8,y-2+b,16,2,'#a82');break;
  }}
}
