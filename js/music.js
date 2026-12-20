/* Focusnest — generative music (no audio files needed). MUS.play('lofi'), MUS.stop() */
const GENRES=[['lofi','Lo-fi','Mellow beats to study to'],['classical','Classical','Strings and piano'],['jazz','Jazz','Late-night trio'],['ambient','Ambient','Slow pads and bells'],['piano','Piano','Solo piano'],['acoustic','Acoustic','Fingerpicked guitar']];
const mtof=m=>440*Math.pow(2,(m-69)/12);
const MUS={cur:null,timer:0,next:0,step:0,bus:null,
 out(){if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(!MUS.bus){MUS.bus=AC.createGain();MUS.bus.gain.value=.22;const comp=AC.createDynamicsCompressor();MUS.bus.connect(comp).connect(AC.destination)}return MUS.bus},
 env(t,a,d,peak,node){node.gain.setValueAtTime(0,t);node.gain.linearRampToValueAtTime(peak,t+a);node.gain.exponentialRampToValueAtTime(.0001,t+a+d)},
 osc(type,f,t,dur,peak,a=.01,filt=null,detune=0){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;o.detune.value=detune;let n=o;if(filt){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=filt;o.connect(fl);n=fl}n.connect(g).connect(MUS.out());MUS.env(t,a,dur,peak,g);o.start(t);o.stop(t+a+dur+.05)},
 keys(m,t,d,v=.5){const f=mtof(m);MUS.osc('triangle',f,t,d,v*.16,.01,2400,-6);MUS.osc('sine',f,t,d*1.2,v*.12,.005,null,5);MUS.osc('sine',f*2,t,d*.4,v*.03)},
 piano(m,t,d,v=.5){const f=mtof(m);MUS.osc('triangle',f,t,d,v*.18,.004,3200);MUS.osc('sine',f*2,t,d*.5,v*.05,.003);MUS.osc('sine',f*3,t,d*.25,v*.02,.003)},
 pad(ms,t,d,v=.5){ms.forEach(m=>{MUS.osc('sawtooth',mtof(m),t,d,v*.03,d*.35,900,-8);MUS.osc('sawtooth',mtof(m),t,d,v*.03,d*.35,900,8)})},
 strings(ms,t,d,v=.5){ms.forEach(m=>{MUS.osc('sawtooth',mtof(m),t,d,v*.035,.25,1400,-5);MUS.osc('triangle',mtof(m),t,d,v*.03,.3,null,6)})},
 bass(m,t,d,v=.6){MUS.osc('sine',mtof(m),t,d,v*.35,.01);MUS.osc('triangle',mtof(m),t,d*.6,v*.12,.01,500)},
 pluck(m,t,v=.5){const f=mtof(m);MUS.osc('triangle',f,t,1.1,v*.2,.002,2600);MUS.osc('square',f,t,.15,v*.03,.002,1800);MUS.osc('sine',f*2,t,.6,v*.05,.002)},
 bell(m,t,v=.4){const f=mtof(m);MUS.osc('sine',f,t,2.5,v*.08,.005);MUS.osc('sine',f*2.76,t,1.2,v*.025,.005)},
 noise(t,dur,peak,ftype,freq){const s=AC.createBufferSource();s.buffer=noiseBuf('white');const f=AC.createBiquadFilter();f.type=ftype;f.frequency.value=freq;const g=AC.createGain();s.connect(f).connect(g).connect(MUS.out());MUS.env(t,.002,dur,peak,g);s.start(t,Math.random());s.stop(t+dur+.05)},
 kick(t,v=1){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);o.connect(g).connect(MUS.out());MUS.env(t,.002,.32,.55*v,g);o.start(t);o.stop(t+.4)},
 snare(t,v=1){MUS.noise(t,.16,.16*v,'bandpass',1900);MUS.osc('triangle',190,t,.1,.06*v)},
 hat(t,v=1){MUS.noise(t,.05,.05*v,'highpass',7500)},
 G:{
  lofi:{bpm:74,swing:.12,ch:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],root:[41,40,38,36],
   f(s,t,b){const bar=Math.floor(s/8)%4,st=s%8,C=this.ch[bar];if(st===0){C.forEach((m,i)=>MUS.keys(m+12,t+i*.012,b*3.2,.5));MUS.bass(this.root[bar],t,b*1.6)}if(st===3)C.slice(1).forEach(m=>MUS.keys(m+12,t,b*1.2,.3));if(st===5)MUS.bass(this.root[bar]+7,t,b*.8,.4);if(st===0||st===5)MUS.kick(t);if(st===2||st===6)MUS.snare(t,.8);MUS.hat(t,st%2?.6:1);if(Math.random()<.3)MUS.noise(t,.01,.02,'highpass',3000)}},
  jazz:{bpm:118,swing:.18,ch:[[50,53,57,60,64],[43,53,59,62,64],[48,52,55,59,62],[45,49,52,55,58]],walk:[[38,41,45,43],[31,35,38,41],[36,40,43,45],[33,37,40,44]],
   f(s,t,b){const bar=Math.floor(s/8)%4,st=s%8,C=this.ch[bar];if(st%2===0)MUS.bass(this.walk[bar][st/2],t,b*1.7,.55);if(st===1||st===4||(st===7&&Math.random()<.5))C.slice(1).forEach(m=>MUS.keys(m+12,t,b*.9,.4));if(st%2===0)MUS.noise(t,.25,.03,'highpass',6000);if(st===3||st===7)MUS.hat(t,.8);if(Math.random()<.12)MUS.keys(C[2]+24+[0,2,4][Math.floor(Math.random()*3)],t,b*.8,.35)}},
  classical:{bpm:84,swing:0,ch:[[62,66,69],[57,61,64],[59,62,66],[54,57,61],[55,59,62],[50,54,57],[55,59,62],[57,61,64]],bs:[38,33,35,30,31,26,31,33],
   f(s,t,b){const bar=Math.floor(s/8)%8,st=s%8,C=this.ch[bar];if(st===0){MUS.strings(C.map(m=>m-12),t,b*7.5,.6);MUS.bass(this.bs[bar],t,b*7,.5)}MUS.piano([C[0],C[2],C[1],C[2]][st%4]+12,t,b*1.4,.42);if(st===0&&Math.random()<.5)MUS.piano(C[2]+24,t,b*3,.3)}},
  ambient:{bpm:52,swing:0,ch:[[48,55,59,64],[45,52,55,60,64],[41,48,55,57,64],[43,50,55,59,64]],
   f(s,t,b){const bar=Math.floor(s/16)%4,st=s%16,C=this.ch[bar];if(st===0)MUS.pad(C,t,b*17,.7);if(Math.random()<.18)MUS.bell(C[Math.floor(Math.random()*C.length)]+24,t,.35);if(st===8&&Math.random()<.5)MUS.bell(C[0]+36,t,.25)}},
  piano:{bpm:92,swing:0,ch:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],
   f(s,t,b){const bar=Math.floor(s/8)%4,st=s%8,C=this.ch[bar];if(st===0)MUS.piano(C[0]-12,t,b*6,.5);MUS.piano([C[0],C[1],C[2],C[1]+12,C[2],C[1],C[0]+12,C[2]][st],t,b*2.2,.38);if(st===4&&Math.random()<.4)MUS.piano(C[2]+12,t,b*3,.3)}},
  acoustic:{bpm:96,swing:.05,ch:[[43,50,55,59,62],[38,50,54,57,62],[40,52,55,59,64],[36,48,52,55,60]],
   f(s,t,b){const bar=Math.floor(s/8)%4,st=s%8,C=this.ch[bar],pat=[0,3,2,4,1,3,2,4];MUS.pluck(C[pat[st]],t,st===0?.7:.45);if(st===0)MUS.bass(C[0]-12,t,b*3,.35)}}
 },
 play(id){MUS.stop();if(!id||!sndOn)return;MUS.out();AC.resume&&AC.resume();MUS.cur=id;const G=MUS.G[id];MUS.step=0;MUS.next=AC.currentTime+.1;
  MUS.timer=setInterval(()=>{const b=60/G.bpm/2;while(MUS.next<AC.currentTime+.35){const sw=MUS.step%2?G.swing*b:0;try{G.f.call(G,MUS.step,MUS.next+sw,b)}catch(e){}MUS.next+=b;MUS.step++}},90);const sel=document.getElementById('musSel');if(sel)sel.value=id},
 stop(){clearInterval(MUS.timer);MUS.timer=0;MUS.cur=null;const sel=document.getElementById('musSel');if(sel)sel.value=''}
};
