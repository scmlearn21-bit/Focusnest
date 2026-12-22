/* Focusnest — layered ambient sound, one-shot effects and spoken announcements */
const AUD={L:{},
 ok(){return sndOn&&AC&&AC.state!=='closed'},
 layer(name,type,ftype,freq,gain,q=.7){if(!AC)return;try{const src=AC.createBufferSource();src.buffer=noiseBuf(type);src.loop=true;const f=AC.createBiquadFilter();f.type=ftype;f.frequency.value=freq;f.Q.value=q;const g=AC.createGain();g.gain.value=gain;src.connect(f).connect(g).connect(AC.destination);src.start(0,Math.random()*3);AUD.L[name]={src,f,g}}catch(e){}},
 set(name,gain,freq){const l=AUD.L[name];if(!l||!AC)return;l.g.gain.setTargetAtTime(Math.max(0,gain),AC.currentTime,.08);if(freq)l.f.frequency.setTargetAtTime(freq,AC.currentTime,.1)},
 burst(type,ftype,freq,dur,gain,att=.01,q=.7,delay=0){if(!AUD.ok())return;try{const t0=AC.currentTime+delay,src=AC.createBufferSource();src.buffer=noiseBuf(type);const f=AC.createBiquadFilter();f.type=ftype;f.frequency.value=freq;f.Q.value=q;const g=AC.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(gain,t0+att);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);src.connect(f).connect(g).connect(AC.destination);src.start(t0,Math.random()*2);src.stop(t0+dur+.1)}catch(e){}},
 tone(fq,dur,gain,type='sine',to=null,delay=0){if(!AUD.ok())return;try{const t0=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(fq,t0);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+dur*.9);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(gain,t0+.015);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+dur+.05)}catch(e){}},
 stop(){for(const k in AUD.L){try{AUD.L[k].src.stop()}catch(e){}}AUD.L={};try{speechSynthesis.cancel()}catch(e){}},
 gull(){const n=2+Math.floor(Math.random()*3),b=1500+Math.random()*400;for(let i=0;i<n;i++){AUD.tone(b,.26,.035,'triangle',b*.62,i*.3);AUD.tone(b*2.01,.2,.01,'sine',b*1.2,i*.3)}},
 thunder(delay=.5){AUD.burst('white','bandpass',1400,.5,.28,.005,.5,delay);AUD.burst('brown','lowpass',140,4.5,1.1,.12,.7,delay+.08);AUD.burst('brown','lowpass',90,3.5,.8,.4,.7,delay+.9)},
 clack(v){AUD.burst('white','lowpass',700,.07,.3*v,.003,.8);AUD.burst('white','lowpass',600,.07,.26*v,.003,.8,.11)},
 doorChime(){AUD.tone(932,.55,.12,'triangle');AUD.tone(740,.9,.12,'triangle',null,.42)},
 squeal(){AUD.tone(3100,1.8,.018,'sine',2700);AUD.tone(4650,1.4,.008,'sine',4100,.2)},
 clink(){AUD.tone(2600+Math.random()*400,.5,.035,'sine');AUD.tone(4100,.25,.012,'sine')}
};
function speak(text){if(!sndOn||!window.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(text);u.rate=1.02;u.pitch=.92;u.volume=.9;const vs=speechSynthesis.getVoices();const v=vs.find(v=>/en-US/i.test(v.lang)&&/Google US|David|Alex|Guy|Male/i.test(v.name))||vs.find(v=>/en-US/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
const sayName=s=>s.replace(/–/g,' ').replace(/\bSt\b/g,'Street').replace(/\bAv\b|\bAvs\b/g,'Avenue').replace(/\bSq\b/g,'Square').replace(/\bPkwy\b/g,'Parkway').replace(/\bHts\b/g,'Heights').replace(/\bBlvd\b/g,'Boulevard').replace(/\bJct\b/g,'Junction');
/* extra layers per place, started after the base layer */
function startLayers(mode,cfg){AUD.stop();if(!AUD.ok())return;
 if(mode==='subway'){AUD.layer('hiss','pink','bandpass',1700,0,.5);AUD.layer('whine','white','bandpass',420,0,8)}
 if(mode==='beach'){AUD.layer('surf','pink','lowpass',650,.14)}
 if(mode==='window'){const w=cfg.weather;if(w==='rainy'||w==='storm'){AUD.layer('rain','white','highpass',2200,w==='storm'?.16:.11);AUD.layer('body','brown','lowpass',600,w==='storm'?.35:.22)}if(w==='snowy'||w==='foggy')AUD.layer('wind','pink','bandpass',400,.06,.4)}
 if(mode==='cafe'){AUD.layer('room','brown','lowpass',300,.12)}
 if(mode==='hotel'){AUD.layer('city','brown','lowpass',200,.1)}
 if(mode==='flight'){AUD.layer('air','pink','highpass',3000,.035)}}
