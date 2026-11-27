import {D} from './save.js';
let ac,mg,sg,gg,nb,engO,engG,musT=null,step=0,track=null;const last={};
export function unlock(){
 if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();mg=ac.createGain();mg.connect(ac.destination);sg=ac.createGain();sg.connect(mg);gg=ac.createGain();gg.connect(mg);
  nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;apply()}
 if(ac.state==='suspended')ac.resume();
}
export function apply(){if(!ac)return;mg.gain.value=D.cfg.mute?0:1;sg.gain.value=D.cfg.sfx;gg.gain.value=D.cfg.music*.6}
function tone(f,d,type='square',v=.2,sl=0,dl=0,dst){if(!ac)return;const t=ac.currentTime+dl,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(25,f+sl),t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dst||sg);o.start(t);o.stop(t+d+.02)}
function noise(d,v,f0,f1,type='lowpass',dl=0,dst){if(!ac)return;const t=ac.currentTime+dl,s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;fl.type=type;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(dst||sg);s.start(t);s.stop(t+d+.02)}
const SF={
 rifle:()=>{noise(.07,.25,4000,800,'bandpass');tone(220,.06,'square',.08,-120)},
 hmg:()=>{noise(.06,.28,3000,500,'bandpass');tone(140,.07,'sawtooth',.1,-60)},
 shotgun:()=>{noise(.22,.5,2500,200);tone(90,.15,'square',.15,-50)},
 rocket:()=>{noise(.35,.35,1200,150);tone(160,.3,'sawtooth',.12,-100)},
 flame:()=>{noise(.1,.18,1800,600,'bandpass')},
 laser:()=>{tone(1200,.14,'sawtooth',.14,-900)},
 energy:()=>{tone(300,.25,'sine',.25,700);tone(600,.25,'triangle',.12,-300)},
 gl:()=>{tone(110,.12,'square',.2,-60);noise(.12,.25,900,200)},
 boom:()=>{noise(.5,.6,1500,60);tone(70,.4,'sawtooth',.25,-40)},
 big:()=>{noise(1.1,.8,1200,40);tone(55,.9,'sawtooth',.3,-30);noise(.4,.4,3000,200,'lowpass',.1)},
 hit:()=>{noise(.05,.15,3500,1200,'bandpass')},hurt:()=>{tone(200,.25,'sawtooth',.25,-150);noise(.15,.2,800,200)},
 die:()=>{tone(300,.6,'sawtooth',.25,-250);noise(.4,.3,900,100)},edie:()=>{tone(260,.3,'square',.12,-200);noise(.2,.2,1000,150)},
 jump:()=>tone(260,.14,'square',.1,260),land:()=>noise(.06,.12,500,150),
 pickup:()=>{tone(660,.08,'square',.15);tone(990,.12,'square',.15,0,.07)},
 eshoot:()=>{noise(.06,.14,3000,900,'bandpass');tone(300,.05,'square',.05,-150)},
 alert:()=>{tone(880,.1,'square',.12);tone(660,.12,'square',.12,0,.1)},
 boss:()=>{for(let i=0;i<4;i++)tone(120-i*12,.4,'sawtooth',.25,-20,i*.35)},
 win:()=>{[523,659,784,1046,784,1046].forEach((f,i)=>tone(f,.18,'square',.18,0,i*.14))},
 enter:()=>{tone(150,.2,'square',.2,300)},warn:()=>tone(500,.1,'square',.1)
};
export function sfx(n,rate=0){if(!ac||D.cfg.mute)return;const t=performance.now();if(last[n]&&t-last[n]<(rate||35))return;last[n]=t;SF[n]&&SF[n]()}
export function engine(on,p=1){if(!ac)return;
 if(on&&!engO){engO=ac.createOscillator();engG=ac.createGain();engO.type='sawtooth';engG.gain.value=.05;engO.connect(engG);engG.connect(sg);engO.start()}
 if(engO){engO.frequency.setTargetAtTime(38*p,ac.currentTime,.1);engG.gain.setTargetAtTime(on?.05:0,ac.currentTime,.1);if(!on){const o=engO;setTimeout(()=>{try{o.stop()}catch(e){}},400);engO=null}}}
const TR=[[110,[0,3,5,7,5,3],140],[98,[0,2,3,7,3,2],132],[82,[0,0,3,5,7,5],150],[87,[0,1,5,3,7,8],138],[73,[0,3,7,6,5,3],160],[92,[0,3,5,7],150]];
export function music(id){if(musT){clearInterval(musT);musT=null}if(id===null||id===undefined)return;if(!ac)return;track=TR[id%TR.length];step=0;
 const stepT=60/track[2]/2;
 musT=setInterval(()=>{if(!ac||D.cfg.mute)return;const [root,pat]=track;const s=step++;const n=pat[(s>>1)%pat.length];
  if(s%2===0)tone(root*Math.pow(2,n/12),stepT*1.8,'triangle',.5,0,0,gg);
  if(s%4===0)noise(.08,.5,200,80,'lowpass',0,gg);if(s%2===1)noise(.03,.15,6000,6000,'highpass',0,gg);
  if((s%8)>=4)tone(root*4*Math.pow(2,pat[s%pat.length]/12),stepT*.8,'square',.12,0,0,gg)},stepT*1000)}
