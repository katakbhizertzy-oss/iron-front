import {G,rnd,D} from './engine.js';
import {shot} from './projectiles.js';
import {fx,sparks} from './explosions.js';
import {shake} from './camera.js';
import {sfx} from './audio.js';
export const WP=[
 {id:'rifle',n:'RIFLE',rate:.13,ammo:Infinity,icon:'wpn.i_rifle',snd:'rifle'},
 {id:'hmg',n:'HEAVY MG',rate:.06,ammo:150,icon:'wpn.i_hmg',snd:'hmg'},
 {id:'shotgun',n:'SHOTGUN',rate:.5,ammo:24,icon:'wpn.i_shotgun',snd:'shotgun'},
 {id:'rocket',n:'ROCKET',rate:.55,ammo:14,icon:'wpn.i_rocket',snd:'rocket'},
 {id:'flame',n:'FLAMER',rate:.05,ammo:160,icon:'wpn.i_flame',snd:'flame'},
 {id:'laser',n:'LASER',rate:.22,ammo:60,icon:'wpn.i_laser',snd:'laser'},
 {id:'gl',n:'GRENADE L.',rate:.6,ammo:16,icon:'wpn.i_gl',snd:'gl'},
 {id:'energy',n:'ENERGY',rate:.7,ammo:12,icon:'wpn.i_special',snd:'energy'}];
// fire weapon w from muzzle (x,y) in angle a. returns true if fired
export function fireWeapon(w,x,y,a,vx0=0){
 const c=Math.cos(a),s=Math.sin(a);
 fx('fx.muzzle',x+c*4,y+s*4,{s:w===0?.5:.7,fps:30,top:1});
 switch(WP[w].id){
  case'rifle':shot({x,y,vx:c*440+vx0,vy:s*440,dmg:1,life:.7,sc:1.1});break;
  case'hmg':{const b=rnd(-.07,.07);shot({x,y,vx:Math.cos(a+b)*460+vx0,vy:Math.sin(a+b)*460,dmg:1,life:.7,sc:1.1,spr:'proj.streaks',f:0});sparks(x,y+4,1,'#fd6',50);break}
  case'shotgun':for(let i=0;i<6;i++){const b=(i-2.5)*.1+rnd(-.03,.03);shot({x,y,vx:Math.cos(a+b)*380,vy:Math.sin(a+b)*380,dmg:1.3,life:.22,sc:.9,f:i%2})}break;
  case'rocket':shot({x,y,vx:c*180,vy:s*180,dmg:7,rad:42,life:2,acc:260,spr:'proj.rocket_s',sc:1,trail:1,r:3});break;
  case'flame':{const b=rnd(-.12,.12);shot({x,y,vx:Math.cos(a+b)*210+vx0*.5,vy:Math.sin(a+b)*210,dmg:.7,life:.45,kind:'flame',pierce:99,sc:.9,r:5,grav:-30});break}
  case'laser':shot({x,y,vx:c*720,vy:s*720,dmg:3,life:.5,pierce:99,spr:'proj.laser',f:2,sc:1,r:3,imp:'cyan'});break;
  case'gl':shot({x,y,vx:c*210+vx0*.3,vy:s*210-60,dmg:6,rad:46,life:1.1,grav:520,bounce:1,spr:'proj.grenrow',spin:1,sc:1.3,kind:'g',rot:false});break;
  case'energy':shot({x,y,vx:c*250,vy:s*250,dmg:9,rad:30,life:1.6,pierce:3,spr:'proj.orb',fps:14,sc:1.3,r:6,imp:'cyan'});break;
 }
 sfx(WP[w].snd,WP[w].rate>.1?40:55);
}
export function grenade(x,y,dir,up,vx0=0){
 shot({x,y,vx:up?dir*40+vx0*.3:dir*150+vx0*.3,vy:up?-230:-150,dmg:7,rad:44,life:.95,grav:520,bounce:3,spr:'proj.grenrow',spin:1,sc:1.3,rot:false,kind:'g',fuse:1});
}
