import {W,H,G} from './engine.js';
export let ctx,cv;let AN={};const IMG={},BG={},GS=[],urlc={};
const loadImg=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(i);i.src=s});
export async function load(cb){
 cv=document.getElementById('cv');ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
 const man=await (await fetch('assets/manifest.json')).json();AN=man.anims;
 const cats=Object.keys(man.atlas);let n=0,tot=cats.length+10;
 for(const c of cats){IMG[c]=await loadImg(man.atlas[c]);cb&&cb(++n/tot)}
 for(let i=1;i<=5;i++){const f=await loadImg(`assets/backgrounds/s${i}_far.jpg`);const w=f.width,h=f.height;
  const c=document.createElement('canvas');c.width=w*2;c.height=h;const x=c.getContext('2d');x.drawImage(f,0,0);x.translate(w*2,0);x.scale(-1,1);x.drawImage(f,0,0);BG[i-1]=c;
  BG['n'+(i-1)]=await loadImg(`assets/backgrounds/s${i}_near.jpg`);cb&&cb(++n/tot)}
 for(let t=0;t<5;t++){const c=document.createElement('canvas');c.width=32*17;c.height=70;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const top=AN['tiles.g'+t+'_top'][0],fl=AN['tiles.g'+t+'_fill'][0],im=IMG.tiles;
  for(let i=0;i<17;i++){x.drawImage(im,top[0],top[1],top[2],top[3],i*32,0,32,32);for(let j=0;j<3;j++)x.drawImage(im,fl[0],fl[1],fl[2],fl[3],i*32,32+j*16,32,16)}
  x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,32,c.width,40);GS[t]=c}
}
export const frames=n=>AN[n]?AN[n].length:0;
export const has=n=>!!AN[n];
export function spr(name,i,x,y,o){
 const a=AN[name];if(!a||!a.length)return;const f=a[((i|0)%a.length+a.length)%a.length];const img=IMG[name.slice(0,name.indexOf('.'))];const s=(o&&o.s)||1;
 if(!o||(!o.flip&&!o.rot&&o.a===undefined)){ctx.drawImage(img,f[0],f[1],f[2],f[3],Math.round(x-f[4]*s),Math.round(y-f[5]*s),f[2]*s,f[3]*s);return}
 ctx.save();ctx.translate(Math.round(x),Math.round(y));if(o.a!==undefined)ctx.globalAlpha=o.a;if(o.rot)ctx.rotate(o.rot);if(o.flip)ctx.scale(-1,1);
 ctx.drawImage(img,f[0],f[1],f[2],f[3],-f[4]*s,-f[5]*s,f[2]*s,f[3]*s);ctx.restore();
}
export function size(name,i=0){const f=AN[name]&&AN[name][i];return f?[f[2],f[3]]:[0,0]}
export function tl(name,i,x,y,s=1){const a=AN[name];if(!a||!a.length)return;const f=a[i||0];ctx.drawImage(IMG[name.slice(0,name.indexOf('.'))],f[0],f[1],f[2],f[3],Math.round(x),Math.round(y),f[2]*s,f[3]*s)}
export function url(name){if(urlc[name])return urlc[name];const f=AN[name][0],c=document.createElement('canvas');c.width=f[2];c.height=f[3];c.getContext('2d').drawImage(IMG[name.slice(0,name.indexOf('.'))],f[0],f[1],f[2],f[3],0,0,f[2],f[3]);return urlc[name]=c.toDataURL()}
export function bgDraw(th,camx){
 const c=BG[th];if(!c)return;const w=c.width;const off=Math.floor((camx*.28)%w);
 ctx.drawImage(c,-off,0);if(w-off<W)ctx.drawImage(c,w-off,0);
}
export function groundDraw(th,camx,gy){const g=GS[th];ctx.drawImage(g,-Math.floor(camx%32),gy)}
export function platDraw(th,x,y,w){const f=AN['tiles.g'+th+'_plat'][0],im=IMG.tiles;for(let i=0;i<w;i+=32){const cw=Math.min(32,w-i);ctx.drawImage(im,f[0],f[1],cw,f[3],Math.round(x+i),Math.round(y),cw,16)}}
export function txt(s,x,y,o={}){ctx.font=`bold ${o.z||8}px monospace`;ctx.textAlign=o.al||'left';ctx.textBaseline='top';
 ctx.fillStyle='#000';for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])ctx.fillText(s,x+dx,y+dy);ctx.fillStyle=o.c||'#fff';ctx.fillText(s,x,y)}
export function rect(x,y,w,h,c,a){if(a!==undefined)ctx.globalAlpha=a;ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);if(a!==undefined)ctx.globalAlpha=1}
export const anim=(t,fps,n,loop=true)=>{const i=Math.floor(t*fps);return loop?i%n:Math.min(i,n-1)};
