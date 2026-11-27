export const K={},KP={};
const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',KeyJ:'shoot',KeyK:'grenade',KeyS:'down',ArrowDown:'down',KeyQ:'switch',Escape:'pause',KeyW:'aim',ArrowUp:'aim',KeyL:'special',KeyZ:'shoot',KeyX:'grenade'};
function set(k,v){if(v&&!K[k])KP[k]=true;K[k]=v}
export function clearEdges(){for(const k in KP)KP[k]=false}
export function initInput(){
 addEventListener('keydown',e=>{const k=KEYS[e.code];if(k){set(k,true);e.preventDefault()}});
 addEventListener('keyup',e=>{const k=KEYS[e.code];if(k){set(k,false);e.preventDefault()}});
 addEventListener('blur',()=>{for(const k in K)K[k]=false});
 const ptr=new Map();
 const bind=el=>{const k=el.dataset.k;
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);ptr.set(e.pointerId,k);set(k,true);el.classList.add('on')});
  const up=e=>{if(ptr.get(e.pointerId)===k){ptr.delete(e.pointerId);set(k,false);el.classList.remove('on')}};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);
  el.addEventListener('contextmenu',e=>e.preventDefault())};
 document.querySelectorAll('#touch [data-k]').forEach(bind);
 document.addEventListener('touchmove',e=>{if(e.target.closest('#stage,#touch'))e.preventDefault()},{passive:false});
}
