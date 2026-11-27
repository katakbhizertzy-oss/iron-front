import {W,G,clamp} from './engine.js';
export const cam={x:0,shake:0,ox:0,oy:0,lock:null,minX:0};
export function reset(x=0){cam.x=x;cam.minX=x;cam.shake=0;cam.lock=null}
export function shake(a){cam.shake=Math.max(cam.shake,a)}
export function update(dt){
 const p=G.player,t=G.vehicles.find(v=>v.driven);const f=t||p;
 if(cam.lock){cam.x+= (cam.lock.l-cam.x)*Math.min(1,dt*3);if(Math.abs(cam.lock.l-cam.x)<.5)cam.x=cam.lock.l}
 else{let tx=f.x-W*.42+(f.face||1)*20;tx=Math.max(tx,cam.minX);cam.x+=(tx-cam.x)*Math.min(1,dt*7);cam.x=clamp(cam.x,cam.minX,Math.max(cam.minX,G.level.len-W));cam.minX=Math.max(cam.minX,cam.x-0)}
 cam.shake=Math.max(0,cam.shake-dt*18);cam.ox=(Math.random()-.5)*cam.shake;cam.oy=(Math.random()-.5)*cam.shake;
}
