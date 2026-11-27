import {G} from './engine.js';
export const GRAV=950;
export function stepBody(b,dt){
 b.vy+=GRAV*dt*(b.gs===undefined?1:b.gs);b.x+=b.vx*dt;const py=b.y;b.y+=b.vy*dt;b.onGround=false;b.plat=null;
 const L=G.level,gy=L.gy;
 if(b.y>=gy){b.y=gy;b.vy=0;b.onGround=true}
 if(b.vy>=0&&!(b.drop>0)&&!b.air)for(const pl of L.plats){if(b.x+b.w/2>pl.x&&b.x-b.w/2<pl.x+pl.w&&py<=pl.y+2&&b.y>=pl.y){b.y=pl.y;b.vy=0;b.onGround=true;b.plat=pl;b.x+=pl.dx||0}}
 if(b.drop>0)b.drop-=dt;
}
