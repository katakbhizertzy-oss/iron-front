import {G,W,H,DIFF} from './engine.js';
import {D,load,save,hiscore} from './save.js';
import {load as loadAssets,ctx,rect,has} from './renderer.js';
import {initInput,K,KP,clearEdges} from './input.js';
import {cam,update as camUpdate,reset as camReset} from './camera.js';
import * as P from './player.js';
import * as V from './vehicles.js';
import * as E from './enemies.js';
import * as B from './bosses.js';
import * as PR from './projectiles.js';
import * as PK from './pickups.js';
import * as FX from './explosions.js';
import * as L from './levels.js';
import * as UI from './ui.js';
import {unlock,apply,music,sfx,engine} from './audio.js';
const ARC=300;let session={mode:'campaign',mission:0,single:false};
function levelMode(m){return m==='survival'?'survival':m==='rush'?'rush':'mission'}
function begin(mode,mission,keep=false){
 session.mode=mode;session.mission=mission;G.mode=mode;G.mission=mission;G.diff=D.cfg.diff;
 L.startLevel(levelMode(mode),mission,keep);G.scene='play';UI.hideAll();document.body.classList.add('playing');
 try{const d=document.documentElement;if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen().catch(()=>{});screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}
}
function newGame(mode,mission=0){unlock();apply();G.score=0;G.lives=mode==='arcade'?3:mode==='campaign'?5:3;G.kills=0;session.single=false;begin(mode,mission)}
function over(why){if(G.scene==='over')return;G.scene='over';document.body.classList.remove('playing');engine(false);music(null);
 const key=G.mode==='campaign'?'campaign':G.mode==='arcade'?'arcade':G.mode==='survival'?'survival':'boss';const nh=hiscore(key,G.score);
 document.getElementById('over_txt').textContent=(why||'')+`\nSCORE ${G.score}${nh?'  NEW HIGH SCORE!':''}\nKILLS ${G.kills}${G.mode==='survival'?'  WAVE '+G.wave:''}`;UI.show('over');sfx('die')}
function clear(){if(G.scene==='clear')return;G.scene='clear';document.body.classList.remove('playing');engine(false);music(null);sfx('win');
 const m=session.mission,bonus=G.mode==='arcade'?Math.max(0,ARC-Math.floor(G.time))*100:Math.max(0,180-Math.floor(G.time))*50;G.score+=bonus;
 D.secrets=Math.max(D.secrets,G.secrets);
 if(G.mode==='campaign'||G.mode==='arcade'||G.mode==='missions'){D.unlocked=Math.max(D.unlocked,Math.min(5,m+2))}
 const key=G.mode==='arcade'?'arcade':G.mode==='rush'?'boss':'campaign';const nh=hiscore(key,G.score);save();
 const last=m>=4||G.mode==='rush';document.querySelector('[data-act=next]').style.display=(last||session.single)?'none':'';
 document.getElementById('clear_txt').textContent=`${G.mode==='rush'?'ALL BOSSES DOWN':L.MS[m].name}\nSCORE ${G.score}  (TIME BONUS ${bonus})${nh?'\nNEW HIGH SCORE!':''}\nKILLS ${G.kills}  SECRETS ${G.secrets}${last&&G.mode!=='rush'?'\n\nTHE WAR IS OVER. CONGRATULATIONS, COMMANDER!':''}`;UI.show('clear')}
G.hooks={over,clear};
UI.ACT.campaign=()=>newGame('campaign',0);
UI.ACT.arcade=()=>newGame('arcade',0);
UI.ACT.survival=()=>newGame('survival');
UI.ACT.rush=()=>newGame('rush');
UI.ACT.missions=()=>{UI.refreshMenu();UI.show('missions')};
UI.ACT.start=i=>{unlock();apply();G.score=0;G.lives=5;G.kills=0;session.single=true;begin('missions',i)};
UI.ACT.settings=()=>{UI.show('settings');settingsFrom=G.scene};
UI.ACT.help=()=>UI.show('help');
let settingsFrom='menu';
UI.ACT.back=()=>{if(settingsFrom==='pause'){UI.show('pause')}else UI.show('menu');settingsFrom='menu'};
UI.ACT.resume=()=>{G.scene='play';UI.hideAll();document.body.classList.add('playing')};
UI.ACT.restart=()=>{G.lives=Math.max(G.lives,3);begin(session.mode,session.mission)};
UI.ACT.quit=()=>{G.scene='menu';document.body.classList.remove('playing');engine(false);music(null);UI.refreshMenu();UI.show('menu')};
UI.ACT.retry=()=>{G.score=0;G.lives=G.mode==='arcade'?3:5;G.kills=0;begin(session.mode,session.mission)};
UI.ACT.next=()=>{const n=session.mission+1;G.lives=Math.max(G.lives,2);begin(session.mode,n,true)};
function pause(){if(G.scene==='play'){G.scene='pause';engine(false);document.body.classList.remove('playing');UI.show('pause');settingsFrom='pause'}else if(G.scene==='pause')UI.ACT.resume()}
function update(dt){
 if(KP.pause)pause();if(G.scene!=='play')return;
 G.t+=dt;P.update(dt);V.update(dt);E.update(dt);B.update(dt);PR.update(dt);PK.update(dt);FX.update(dt);L.update(dt);camUpdate(dt);
 G.cx=cam.x;for(const q of G.popups){q.t-=dt;q.y-=14*dt}G.popups=G.popups.filter(q=>q.t>0);
 if(G.mode==='arcade'&&G.time>=ARC&&!G.player.dead)over('TIME UP');
}
function draw(dt){
 ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);if(!G.level||G.scene==='menu')return;
 ctx.save();ctx.translate(Math.round(cam.ox),Math.round(cam.oy));
 L.drawBack();E.drawProps();PK.draw();V.draw();E.draw();B.draw();P.draw();PR.draw();FX.draw(false);FX.draw(true);L.drawFront(G.scene==='play'?dt:0);
 ctx.restore();UI.drawHUD();
}
let last=performance.now();
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;try{update(dt);draw(dt)}catch(e){console.error(e);window.__err=(window.__err||'')+e.stack+'\n'}clearEdges()}
async function boot(){
 load();G.diff=D.cfg.diff;initInput();
 await loadAssets(p=>{document.getElementById('ltxt').textContent='LOADING ASSETS '+Math.round(p*100)+'%'});
 UI.initUI();UI.setBanners();UI.refreshMenu();UI.show('menu');
 addEventListener('pointerdown',()=>{unlock()},{once:true});addEventListener('keydown',()=>unlock(),{once:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.scene==='play')pause()});
 window.__G=G;window.__begin=begin;window.__newGame=newGame;requestAnimationFrame(frame);
}
boot();
