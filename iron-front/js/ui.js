import {G,W,H} from './engine.js';
import {D,save} from './save.js';
import {tl,size,spr,txt,rect,ctx,url,has} from './renderer.js';
import {WP} from './weapons.js';
import {MS} from './levels.js';
import {apply} from './audio.js';
const $=id=>document.getElementById(id);
export const ACT={};
export function show(id){document.querySelectorAll('.scr').forEach(e=>e.classList.toggle('show',e.id===id))}
export function hideAll(){document.querySelectorAll('.scr').forEach(e=>e.classList.remove('show'))}
export function initUI(){
 document.querySelectorAll('[data-act]').forEach(b=>b.addEventListener('click',()=>{ACT[b.dataset.act]&&ACT[b.dataset.act]()}));
 const names={left:'left',right:'right',down:'crouch',jump:'jump',shoot:'shoot',grenade:'grenade',aim:'aim',switch:'switch',special:'special',pause:'pause'};
 for(const k in names){const el=document.querySelector(`#touch [data-k=${k}]`);const i=new Image();i.src=url('hud.btn_'+names[k]);i.draggable=false;el.appendChild(i)}
 const c=D.cfg,set=(id,k,f=v=>v)=>{const e=$(id);if(e.type==='checkbox')e.checked=c[k];else e.value=c[k];e.addEventListener('input',()=>{c[k]=f(e.type==='checkbox'?e.checked:e.value);apply();applyHud();save()})};
 set('s_sfx','sfx',parseFloat);set('s_mus','music',parseFloat);set('s_mute','mute');set('s_hud','hud',parseFloat);set('s_touch','touch');set('s_diff','diff',v=>parseInt(v));
 applyHud();
}
export function applyHud(){const c=D.cfg,t=document.body;t.style.setProperty('--hs',c.hud);const touch=c.touch==='on'||(c.touch==='auto'&&('ontouchstart' in window||navigator.maxTouchPoints>0));t.classList.toggle('touch',touch)}
export function refreshMenu(){
 $('hi').textContent=`HI  CAMPAIGN ${D.hi.campaign}  SURVIVAL ${D.hi.survival}  BOSS RUSH ${D.hi.boss}  ARCADE ${D.hi.arcade}   SECRETS ${D.secrets}`;
 const g=$('mgrid');g.innerHTML='';MS.forEach((m,i)=>{const d=document.createElement('div');d.className='card'+(i<D.unlocked?'':' lock');d.innerHTML=`<img src="assets/backgrounds/s${i+1}_near.jpg"><div>${i+1}. ${m.name}</div>`;d.onclick=()=>ACT.start&&ACT.start(i);g.appendChild(d)});
}
export function setBanners(){$('over_img').src=url('ui.game_over');$('clear_img').src=url('ui.mission_complete')}
const pad=(n,l)=>String(n).padStart(l,'0');
function bar(name,x,y,r,tx0,tx1,ty0,ty1){tl(name,0,x,y);const [w,h]=size(name);const a=x+w*tx0,b=x+w*tx1;rect(a+(b-a)*Math.max(0,Math.min(1,r)),y+h*ty0,(b-a)*(1-Math.max(0,Math.min(1,r))),h*(ty1-ty0),'#10141a')}
export function drawHUD(){
 const p=G.player,v=G.vehicles.find(v=>v.driven);if(!p)return;
 bar('hud.hp_bar',4,4,v?v.hp/v.maxhp:p.hp/p.maxHp,.25,.96,.3,.7);if(v)txt(v.d.name,50,26,{z:7,c:'#fd8'});
 tl('hud.helmet',0,6,40);txt('x'+Math.max(0,G.lives),30,46,{z:10});
 txt('GRN '+p.gren+'  AIR '+p.spec,6,62,{z:7,c:'#cde'});
 const sw=size('hud.score')[0];tl('hud.score',0,(W-sw)/2,2);txt(pad(G.score,8),W/2,17,{z:8,al:'center',c:'#fd5'});
 const t=Math.floor(G.time);txt((G.mode==='arcade'?'TIME '+Math.max(0,300-t):pad(Math.floor(t/60),2)+':'+pad(t%60,2))+'  K'+G.kills,W/2,38,{z:7,al:'center',c:'#cde'});
 if(G.level.kind==='survival')txt('WAVE '+G.wave,W/2,48,{z:8,al:'center',c:'#f84'});
 const fw=size('hud.wpn_frame')[0];tl('hud.wpn_frame',0,W-fw-4,2);spr(WP[p.wep].icon,0,W-fw/2-4,2+size('hud.wpn_frame')[1]/2,{s:.9});
 const aw=size('hud.ammo')[0];tl('hud.ammo',0,W-fw-aw-8,2);const am=p.ammo[p.wep];txt(am===Infinity?'INF':String(am),W-fw-aw-8+aw*.66,2+size('hud.ammo')[1]*.52,{z:8,al:'center',c:'#8fd'});
 const B=G.boss;if(B&&!B.dead&&(B.active||B.st==='enter')){const bw=size('hud.boss_bar')[0];bar('hud.boss_bar',(W-bw)/2,52,B.hp/B.maxhp,.22,.86,.31,.69);txt(B.name,W/2,76,{z:7,al:'center',c:'#f66'})}
 if(G.bossWarn>0&&((G.bossWarn*4)|0)%2)txt('WARNING!',W/2,100,{z:22,al:'center',c:'#f22'});
 const L=G.level;if(L.banner>0)txt(L.name,W/2,110,{z:16,al:'center',c:'#fd5'});
 if(p.victory)txt('MISSION COMPLETE',W/2,100,{z:16,al:'center',c:'#fd5'});
 for(const q of G.popups)txt(q.s,q.x-G.cx,q.y,{z:7,c:'#ff8',al:'center'});
}
