import {G,box,hit} from './engine.js';
// player-side target (vehicle if driving)
export function pTarget(){const v=G.vehicles.find(v=>v.driven);return v||G.player}
export function damage(o,d,hx,hy,kx=0){if(o.dead||o.hp===undefined)return false;o.hurt(d,hx,hy,kx);return true}
export function forHostile(fn){ // call fn(o) for all things player shots can hit; stop if returns true
 for(const e of G.enemies)if(!e.dead&&fn(e))return;
 for(const p of G.props)if(!p.dead&&p.hp>0&&fn(p))return;
 for(const v of G.vehicles)if(v.hostile&&!v.dead&&fn(v))return;
 const b=G.boss;if(b&&!b.dead&&b.active&&fn(b))return;
}
export {box,hit};
