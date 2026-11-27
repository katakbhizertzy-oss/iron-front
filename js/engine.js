// Shared state + helpers
export const W=480,H=270;
export const G={scene:'menu',mode:'campaign',mission:0,diff:1,t:0,time:0,score:0,kills:0,lives:3,secrets:0,
 player:null,enemies:[],props:[],pickups:[],vehicles:[],boss:null,level:null,popups:[],ehit:[],flash:0,bossDead:0,wave:0};
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const box=o=>({x:o.x-o.w/2,y:o.y-o.h,w:o.w,h:o.h});
export const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export const DIFF=[{n:'EASY',hp:.7,dmg:.6,rate:1.25},{n:'NORMAL',hp:1,dmg:1,rate:1},{n:'HARD',hp:1.4,dmg:1.4,rate:.8}];
export const D=()=>DIFF[G.diff];
export function addScore(n,x,y){G.score+=n;if(x!==undefined)G.popups.push({x,y,t:.8,s:'+'+n})}
