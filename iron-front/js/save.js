const KEY='ironfront.v1';
export const D={hi:{campaign:0,survival:0,boss:0,arcade:0},unlocked:1,secrets:0,cfg:{sfx:.7,music:.4,mute:false,hud:1,diff:1,touch:'auto'}};
export function load(){try{const j=JSON.parse(localStorage.getItem(KEY)||'{}');if(j.hi)Object.assign(D.hi,j.hi);if(j.cfg)Object.assign(D.cfg,j.cfg);if(j.unlocked)D.unlocked=j.unlocked;if(j.secrets)D.secrets=j.secrets}catch(e){}}
export function save(){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}}
export function hiscore(mode,v){if(v>(D.hi[mode]||0)){D.hi[mode]=v;save();return true}return false}
