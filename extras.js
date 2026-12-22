/* Focusnest — interactive layers for the non-flight places + per-city live details */

/* ---------- live city details (billboards, Hollywood sign, LED facades, neon) ---------- */
function cityExtras(c,x,y,w,h,o,gyPx,n,t){const gy=y+gyPx,s=o.style,H=h;
 if(s==='nyc'||s==='hk'){const r=rng(s==='nyc'?5:6),cols=s==='nyc'?['#ff2d55','#00d4ff','#ffd60a','#34c759','#ff9f0a','#bf5af2']:['#ff3b9a','#2ee6ff','#ff5a36','#b45cff'];for(let i=0;i<(s==='nyc'?9:14);i++){const bx=x+w*(.05+r()*.9),by=gy-H*(.04+r()*.2),bw=w*(.018+r()*.03),bh=H*(.02+r()*.04),col=cols[i%cols.length],fl=.6+.4*Math.sin(t*(1+r()*3)+i);c.fillStyle=rgba(col,(.55+.45*n)*fl);c.fillRect(bx,by,bw,bh);if(n>.3)glow(c,bx+bw/2,by+bh/2,bw*1.5,col,.35*n*fl);if(s==='nyc'){c.fillStyle=`rgba(255,255,255,${.5*fl})`;c.fillRect(bx+bw*.1,by+bh*.4,bw*.8,bh*.12)}}}
 if(s==='dub'&&n>.3){const bx=x+w*.5,col=['#ff2d55','#0a84ff','#30d158','#ffd60a'][Math.floor(t/3)%4];c.save();c.globalCompositeOperation='lighter';for(let i=0;i<40;i++){const yy=gy-H*.62*1.02*(i/40)*.9;glow(c,bx,yy,H*.03*(1-i/45),col,.18*n)}c.restore()}
 if(s==='sha'&&n>.3){glow(c,x+w*.28,gy-H*.62*.6*.3,H*.08,'#ff4fa3',.5*n);glow(c,x+w*.28,gy-H*.62*.6*.68,H*.05,'#ff4fa3',.5*n)}
 if(s==='sin'){for(let i=0;i<6;i++){const tx=x+w*(.62+i*.05),th=H*(.08+(i%3)*.03);c.strokeStyle=mix('#5b6b5a','#120a20',n);c.lineWidth=Math.max(2,w*.004);c.beginPath();c.moveTo(tx,gy);c.lineTo(tx,gy-th);c.stroke();c.fillStyle=n>.4?`rgba(${180+60*Math.sin(t+i)|0},90,255,.85)`:mix('#5b7a4a','#120a20',n);c.beginPath();c.ellipse(tx,gy-th,w*.018,H*.012,0,0,TAU);c.fill();if(n>.4)glow(c,tx,gy-th,w*.03,'#b45cff',.4)}}
 if(s==='syd'&&n>.3){glow(c,x+w*.16,gy-H*.05,H*.12,'#ffe7b0',.35*n)}
 if(o.water!==false&&CITIES[s]&&CITIES[s].water){for(let i=0;i<3;i++){const bx=x+((t*(6+i*3)+i*w*.4)%(w*1.2))-w*.1,by=gy+H*(.03+i*.03);c.fillStyle=mix('#e9e6df','#20242c',n*.6);c.fillRect(bx,by,w*.03,H*.008);if(n>.3){c.fillStyle='#ffe6a0';for(let k=0;k<4;k++)c.fillRect(bx+k*w*.007,by+1,2,2)}}}
}

/* ---------- hotel ---------- */
const ROOMSVC=['Club sandwich','Pad thai','Margherita pizza','Fruit plate'];
/* ---------- window ---------- */
{const base=SC.window.draw;SC.window.draw=function(c,w,h,I,cfg){const U=I.ui||{};base.call(this,c,w,h,I,cfg);const W=Math.min(w*.62,(h*.7)/.82),H=W*.82,x=(w-W)/2,F=W*.04,y=Math.max(F*2,(h-H)/2-F*2);U.cA=ease(U.cA??0,U.closed?1:0,.06);
 if(U.cA>.01){for(const side of[0,1]){const cw=W*.52*U.cA;for(let i=0;i<12;i++){const fx=side?x+W+F-cw+i*cw/12:x-F+i*cw/12,g=c.createLinearGradient(fx,0,fx+cw/12,0);g.addColorStop(0,'#8a7a66');g.addColorStop(.5,'#c9b89f');g.addColorStop(1,'#857560');c.fillStyle=g;c.fillRect(fx,y-F*2,cw/12+1,H+F*3)}}}
 if(U.lamp){glow(c,w*.08,h*.5,w*.6,'#ffc070',.35)}
 hs(c,'glass',x,y,W,H);hs(c,'mug',x+W*.84-F*1.5,y+H+F-F*2.6,F*3,F*2.8);hs(c,'plant',x+W*.12-F*2,y+H+F-F*5,F*4,F*5)}}
SC.window.click=(id,S)=>{const U=S.ui;if(id==='glass')U.closed=!U.closed;else if(id==='mug')say('Tea','You top up your tea. Still warm.');else if(id==='plant')say('Plant','You water the plant. It looks happier already.')};
SC.window.onSeg=(W,p,S)=>{if(W.s&&W.s.name==='Tea break')ask('Tea break','What are you making?',['Green tea','Hot chocolate','Chai','Just water'],v=>say('Tea break',`${v} it is. Back in a few.`))};

/* ---------- beach ---------- */
const COOLER=['Watermelon slices','Turkey sandwich','Lemonade','Ice pop'];
{const base=SC.beach.draw;SC.beach.draw=function(c,w,h,I,cfg){const U=I.ui||{};base.call(this,c,w,h,I,cfg);
 if(U.snack){const px=w*.44,py=h*.87;if(U.snack==='Watermelon slices'){for(let i=0;i<3;i++){c.fillStyle='#2e7d32';c.beginPath();c.arc(px+i*w*.025,py,w*.012,0,Math.PI);c.fill();c.fillStyle='#ef5350';c.beginPath();c.arc(px+i*w*.025,py,w*.01,0,Math.PI);c.fill()}}else if(U.snack==='Turkey sandwich'){c.fillStyle='#e8c27a';poly(c,[[px,py],[px+w*.05,py],[px+w*.025,py-h*.03]]);c.fill();c.fillStyle='#7cb342';c.fillRect(px+w*.005,py-h*.004,w*.04,h*.004)}else if(U.snack==='Lemonade'){c.fillStyle='rgba(255,236,130,.9)';c.fillRect(px,py-h*.04,w*.018,h*.04);c.strokeStyle='#fff';c.strokeRect(px,py-h*.04,w*.018,h*.04)}else{c.fillStyle='#ff7aa8';rr(c,px,py-h*.045,w*.016,h*.035,4);c.fill();c.fillStyle='#d8b98a';c.fillRect(px+w*.006,py-h*.012,w*.004,h*.018)}}
 hs(c,'cooler',w*.52,h*.84,w*.065,h*.055);hs(c,'sea',0,h*.45,w,h*.18)}}
SC.beach.click=(id,S)=>{if(id==='cooler')ask('Cooler','What are you grabbing?',COOLER,v=>{S.ui.snack=v});else if(id==='sea')say('The water','Perfect temperature. Save the swim for your break.')};
SC.beach.onSeg=(W,p,S)=>{if(W.s&&/cooler/.test(W.s.name))ask('Snack break','What are you grabbing from the cooler?',COOLER,v=>{S.ui.snack=v})};

/* ---------- subway ---------- */
{const base=SC.subway.draw;SC.subway.draw=function(c,w,h,I,cfg){base.call(this,c,w,h,I,cfg);hs(c,'ad0',w*.03,h*.075,w*.24,h*.13);hs(c,'ad1',w*.73,h*.075,w*.24,h*.13);hs(c,'map',w*.37,h*.09,w*.26,h*.06)}}
SC.subway.click=(id,S)=>{const U=S.ui;if(id.startsWith('ad'))U.ad=(U.ad||0)+1;else if(id==='map'){const P=subPos(S.cfg,where(S.el).fe);say('Strip map',`${S.cfg.st.length-1-P.k} stops to ${S.cfg.st.at(-1)}.`)}};

/* ===== Destination skylines seen on approach + landing ===== */
const LM2={
 eiffel(c,x,g,H,col,n){const w=H*.26;c.fillStyle=col;c.beginPath();c.moveTo(x-w,g);c.quadraticCurveTo(x-w*.28,g-H*.3,x-w*.08,g-H*.72);c.lineTo(x-w*.03,g-H*.93);c.lineTo(x+w*.03,g-H*.93);c.lineTo(x+w*.08,g-H*.72);c.quadraticCurveTo(x+w*.28,g-H*.3,x+w,g);c.lineTo(x+w*.62,g);c.quadraticCurveTo(x,g-H*.26,x-w*.62,g);c.fill();c.fillRect(x-w*.42,g-H*.3,w*.84,H*.025);c.fillRect(x-w*.16,g-H*.6,w*.32,H*.018);c.fillRect(x-1,g-H,2,H*.08);
  if(n>.3){c.save();c.globalAlpha=n;c.globalCompositeOperation='lighter';const gg=c.createLinearGradient(0,g-H,0,g);gg.addColorStop(0,'rgba(255,190,90,.9)');gg.addColorStop(1,'rgba(255,170,60,.6)');c.fillStyle=gg;c.beginPath();c.moveTo(x-w*.8,g);c.quadraticCurveTo(x-w*.26,g-H*.3,x-w*.06,g-H*.72);c.lineTo(x,g-H*.95);c.lineTo(x+w*.06,g-H*.72);c.quadraticCurveTo(x+w*.26,g-H*.3,x+w*.8,g);c.lineTo(x+w*.55,g);c.quadraticCurveTo(x,g-H*.3,x-w*.55,g);c.fill();
   if((performance.now()/1000)%60<10){const r=rng(Math.floor(performance.now()/120));for(let k=0;k<30;k++){const yf=r(),sp=w*(1-yf)*.7;c.fillStyle='#fff';c.fillRect(x+(r()-.5)*sp*2,g-yf*H*.93,1.5,1.5)}}c.restore()}return[x,g-H]},
 bigben(c,x,g,H,col,n){const w=H*.07;c.fillStyle=col;c.fillRect(x-w,g-H*.72,w*2,H*.72);c.fillRect(x-w*1.15,g-H*.82,w*2.3,H*.1);poly(c,[[x-w,g-H*.82],[x+w,g-H*.82],[x,g-H]]);c.fill();c.fillStyle=n>.3?'rgba(255,230,160,.95)':'rgba(240,235,220,.7)';c.beginPath();c.arc(x,g-H*.77,w*.65,0,TAU);c.fill();c.fillStyle=col;c.fillRect(x-w*3.6,g-H*.22,w*2.8,H*.22);c.fillRect(x+w,g-H*.18,w*5,H*.18);return[x,g-H]},
 shard(c,x,g,H,col){const w=H*.12;c.fillStyle=col;poly(c,[[x-w,g],[x+w,g],[x+w*.08,g-H],[x-w*.15,g-H*.96]]);c.fill();c.fillStyle='rgba(255,255,255,.1)';poly(c,[[x,g],[x+w,g],[x+w*.08,g-H]]);c.fill();return[x,g-H]},
 eye(c,x,g,H,col){c.strokeStyle=col;c.lineWidth=Math.max(1.2,H*.012);c.beginPath();c.arc(x,g-H*.5,H*.45,0,TAU);c.stroke();c.lineWidth=.8;for(let k=0;k<16;k++){const a=k/16*TAU;c.beginPath();c.moveTo(x,g-H*.5);c.lineTo(x+Math.cos(a)*H*.45,g-H*.5+Math.sin(a)*H*.45);c.stroke()}c.lineWidth=Math.max(1.5,H*.02);c.beginPath();c.moveTo(x-H*.15,g);c.lineTo(x,g-H*.5);c.lineTo(x+H*.15,g);c.stroke();return[x,g-H*.95]},
 cntower(c,x,g,H,col){c.fillStyle=col;poly(c,[[x-H*.035,g],[x+H*.035,g],[x+H*.012,g-H*.65],[x-H*.012,g-H*.65]]);c.fill();c.beginPath();c.ellipse(x,g-H*.64,H*.05,H*.03,0,0,TAU);c.fill();c.fillRect(x-H*.03,g-H*.7,H*.06,H*.04);c.fillRect(x-H*.008,g-H*.78,H*.016,H*.08);c.fillRect(x-1,g-H,2,H*.22);return[x,g-H]},
 needle(c,x,g,H,col){c.strokeStyle=col;c.lineWidth=Math.max(1.5,H*.02);c.beginPath();c.moveTo(x-H*.08,g);c.quadraticCurveTo(x-H*.005,g-H*.4,x-H*.03,g-H*.72);c.moveTo(x+H*.08,g);c.quadraticCurveTo(x+H*.005,g-H*.4,x+H*.03,g-H*.72);c.stroke();c.fillStyle=col;c.beginPath();c.ellipse(x,g-H*.74,H*.12,H*.035,0,0,TAU);c.fill();c.beginPath();c.moveTo(x-H*.1,g-H*.73);c.lineTo(x,g-H*.84);c.lineTo(x+H*.1,g-H*.73);c.fill();c.fillRect(x-1,g-H,2,H*.18);return[x,g-H]},
 transam(c,x,g,H,col){const w=H*.12;c.fillStyle=col;poly(c,[[x-w,g],[x+w,g],[x,g-H]]);c.fill();c.fillRect(x-w*.9,g-H*.5,w*.3,H*.06);c.fillRect(x+w*.6,g-H*.5,w*.3,H*.06);return[x,g-H]},
 ggbridge(c,x,g,H,col){const red='#b5432c';c.strokeStyle=red;c.fillStyle=red;c.lineWidth=Math.max(1.5,H*.02);for(const tx of[x-H*.8,x+H*.8]){c.fillRect(tx-H*.03,g-H,H*.06,H);c.fillRect(tx-H*.05,g-H*.7,H*.1,H*.02);c.fillRect(tx-H*.05,g-H*.4,H*.1,H*.02)}c.beginPath();c.moveTo(x-H*2,g-H*.3);c.quadraticCurveTo(x-H*1.4,g-H*.7,x-H*.8,g-H*.98);c.quadraticCurveTo(x,g-H*.15,x+H*.8,g-H*.98);c.quadraticCurveTo(x+H*1.4,g-H*.7,x+H*2,g-H*.3);c.stroke();c.fillRect(x-H*2,g-H*.3,H*4,H*.04);return[x,g-H]},
 sagrada(c,x,g,H,col){c.fillStyle=col;c.fillRect(x-H*.35,g-H*.35,H*.7,H*.35);for(const[dx,hh]of[[-.3,.72],[-.18,.82],[-.04,1],[.1,.82],[.22,.72],[.32,.6]]){const tx=x+dx*H,w=H*.035;c.beginPath();c.moveTo(tx-w,g-H*.3);c.lineTo(tx-w*.6,g-H*hh*.9);c.quadraticCurveTo(tx,g-H*hh*1.02,tx+w*.6,g-H*hh*.9);c.lineTo(tx+w,g-H*.3);c.fill()}return[x,g-H]},
 dome(c,x,g,H,col){c.fillStyle=col;c.fillRect(x-H*.6,g-H*.35,H*1.2,H*.35);c.fillRect(x-H*.22,g-H*.55,H*.44,H*.2);c.beginPath();c.ellipse(x,g-H*.55,H*.22,H*.32,0,Math.PI,0);c.fill();c.fillRect(x-H*.03,g-H*.95,H*.06,H*.1);c.fillRect(x-1,g-H,2,H*.06);return[x,g-H]},
 wmon(c,x,g,H,col){c.fillStyle=col;poly(c,[[x-H*.045,g],[x+H*.045,g],[x+H*.03,g-H*.93],[x,g-H],[x-H*.03,g-H*.93]]);c.fill();return[x,g-H]},
 capitol(c,x,g,H,col){c.fillStyle=col;c.fillRect(x-H*.9,g-H*.3,H*1.8,H*.3);c.fillRect(x-H*.24,g-H*.5,H*.48,H*.2);c.beginPath();c.ellipse(x,g-H*.5,H*.22,H*.36,0,Math.PI,0);c.fill();c.fillRect(x-H*.04,g-H*.96,H*.08,H*.1);return[x,g-H]},
 lotte(c,x,g,H,col){const w=H*.08;c.fillStyle=col;c.beginPath();c.moveTo(x-w,g);c.quadraticCurveTo(x-w*.8,g-H*.7,x-w*.08,g-H);c.lineTo(x+w*.08,g-H);c.quadraticCurveTo(x+w*.8,g-H*.7,x+w,g);c.fill();return[x,g-H]},
 namsan(c,x,g,H,col){c.fillStyle=col;c.beginPath();c.ellipse(x,g,H*.9,H*.35,0,Math.PI,0);c.fill();c.fillRect(x-H*.015,g-H*.85,H*.03,H*.55);c.fillRect(x-H*.04,g-H*.78,H*.08,H*.06);c.fillRect(x-1,g-H,2,H*.16);return[x,g-H]},
 qutub(c,x,g,H,col){c.fillStyle='#a2583c';poly(c,[[x-H*.06,g],[x+H*.06,g],[x+H*.025,g-H],[x-H*.025,g-H]]);c.fill();c.fillStyle=col;for(let k=1;k<5;k++)c.fillRect(x-H*(.06-k*.008),g-H*k*.2,H*(.12-k*.016),H*.015);return[x,g-H]},
 gateway(c,x,g,H,col){c.fillStyle=col;c.fillRect(x-H*.5,g-H*.7,H,H*.7);c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.moveTo(x-H*.18,g);c.lineTo(x-H*.18,g-H*.38);c.quadraticCurveTo(x,g-H*.58,x+H*.18,g-H*.38);c.lineTo(x+H*.18,g);c.fill();c.fillStyle=col;for(const dx of[-.45,-.25,.25,.45])c.fillRect(x+dx*H-H*.03,g-H*.85,H*.06,H*.15);return[x,g-H*.85]},
 petronas(c,x,g,H,col){const tw=(tx)=>{const w=H*.07;c.fillStyle=col;let y=g;for(let i=0;i<7;i++){const k=1-i*.11,hh=H*(.2-i*.018);c.fillRect(tx-w*k,y-hh,w*k*2,hh);y-=hh}c.fillRect(tx-1.2,g-H,2.4,g-H<y?y-(g-H):0)};tw(x-H*.12);tw(x+H*.12);c.fillStyle=col;c.fillRect(x-H*.12,g-H*.46,H*.24,H*.025);return[x,g-H]},
 pyramids(c,x,g,H,col){const sand='#c7a46c';for(const[dx,s]of[[-.6,.75],[0,1],[.55,.55]]){const px=x+dx*H*1.4,ph=H*s*.6;c.fillStyle=sand;poly(c,[[px-ph*1.1,g],[px+ph*1.1,g],[px,g-ph]]);c.fill();c.fillStyle='rgba(0,0,0,.18)';poly(c,[[px,g],[px+ph*1.1,g],[px,g-ph]]);c.fill()}return[x,g-H*.6]},
 mosque(c,x,g,H,col){c.fillStyle=col;c.fillRect(x-H*.5,g-H*.25,H,H*.25);c.beginPath();c.ellipse(x,g-H*.25,H*.25,H*.22,0,Math.PI,0);c.fill();for(const dx of[-.3,.3]){c.beginPath();c.ellipse(x+dx*H,g-H*.25,H*.1,H*.09,0,Math.PI,0);c.fill()}for(const dx of[-.62,-.52,.52,.62]){c.fillRect(x+dx*H-H*.012,g-H*.85,H*.024,H*.85);poly(c,[[x+dx*H-H*.015,g-H*.85],[x+dx*H+H*.015,g-H*.85],[x+dx*H,g-H*.98]]);c.fill()}return[x,g-H*.98]},
 acropolis(c,x,g,H,col){c.fillStyle=col;c.beginPath();c.moveTo(x-H*1.2,g);c.quadraticCurveTo(x-H*.8,g-H*.55,x-H*.4,g-H*.6);c.lineTo(x+H*.5,g-H*.6);c.quadraticCurveTo(x+H*.9,g-H*.5,x+H*1.2,g);c.fill();c.fillStyle='#e7dcc4';c.fillRect(x-H*.32,g-H*.66,H*.64,H*.04);for(let k=0;k<8;k++)c.fillRect(x-H*.3+k*H*.083,g-H*.86,H*.03,H*.2);poly(c,[[x-H*.34,g-H*.86],[x+H*.34,g-H*.86],[x,g-H*.96]]);c.fill();return[x,g-H*.96]},
 rio(c,x,g,H,col,n){/* Corcovado + Christ the Redeemer, Sugarloaf */const mt=mix(col,'#2f4a32',.35);c.fillStyle=mt;c.beginPath();c.moveTo(x-H*1.3,g);c.quadraticCurveTo(x-H*.5,g-H*.5,x-H*.08,g-H*.82);c.lineTo(x+H*.08,g-H*.82);c.quadraticCurveTo(x+H*.35,g-H*.6,x+H*.9,g);c.fill();
  const sx=x+H*1.5;c.beginPath();c.moveTo(sx-H*.35,g);c.bezierCurveTo(sx-H*.32,g-H*.55,sx+H*.12,g-H*.6,sx+H*.3,g);c.fill();c.beginPath();c.moveTo(sx-H*.8,g);c.bezierCurveTo(sx-H*.7,g-H*.25,sx-H*.45,g-H*.25,sx-H*.35,g);c.fill();
  const sc=H*.16,cy=g-H*.82,stc=n>.3?'#f6edd2':'#ebe9e2';c.fillStyle=stc;c.fillRect(x-sc*.07,cy-sc*.18,sc*.14,sc*.18);poly(c,[[x-sc*.1,cy-sc*.18],[x+sc*.1,cy-sc*.18],[x+sc*.06,cy-sc*.72],[x-sc*.06,cy-sc*.72]]);c.fill();c.fillRect(x-sc*.62,cy-sc*.72,sc*1.24,sc*.09);c.beginPath();c.arc(x,cy-sc*.8,sc*.075,0,TAU);c.fill();
  if(n>.3){c.save();c.globalAlpha=n*.8;glow(c,x,cy-sc*.5,H*.35,'#fff0c4',.5);c.restore()}return[x,cy-sc*.9]}
};
const DSKY={EWR:[['empire',.35,.62],['chrysler',.47,.52],['owtc',.72,.78]],JFK:[['empire',.4,.62],['chrysler',.5,.52],['owtc',.68,.78]],LGA:[['empire',.38,.62],['chrysler',.5,.52],['owtc',.7,.78]],
 ORD:[['willis',.4,.82],['hancock',.64,.68]],LAX:[['usbank',.5,.6]],SFO:[['transam',.42,.5],['ggbridge',.75,.35]],SEA:[['needle',.45,.62]],YYZ:[['cntower',.5,1]],
 DCA:[['wmon',.4,.55],['capitol',.65,.3]],LHR:[['bigben',.3,.45],['eye',.5,.4],['shard',.72,.7]],CDG:[['eiffel',.45,.8]],BCN:[['sagrada',.5,.55]],FCO:[['dome',.5,.4]],
 DXB:[['burj',.5,1.05]],DEL:[['qutub',.5,.45]],BOM:[['gateway',.35,.25]],BLR:[['ubcity',.5,.5]],SIN:[['mbs',.35,.45]],HKG:[['ifc',.38,.75],['boc',.58,.66]],
 PVG:[['pearl',.3,.6],['jinmao',.46,.7],['shtower',.56,.92],['swfc',.68,.82]],ICN:[['namsan',.32,.4],['lotte',.62,.85]],HND:[['tokyotower',.32,.45],['skytree',.72,.92]],
 SYD:[['opera',.18,.13],['sydtower',.48,.6],['bridge',.72,.3]],GIG:[['rio',.38,.85]],CAI:[['pyramids',.5,.6]],IST:[['mosque',.5,.5]],ATH:[['acropolis',.5,.4]],KUL:[['petronas',.5,.85]],
 BOS:[],PHL:[],ATL:[],MIA:[],DFW:[],DEN:[],MEX:[],AMS:[],MCO:[],HNL:[]};
const SKYH={AMS:.25,MCO:.25,HNL:.2,FCO:.3,CAI:.25,ATH:.3,BCN:.35,CDG:.35,GIG:.3,IST:.35};
function approachSkyline(c,x,y,w,h,hy,t,F,cfg,n,info){
 const L=F.la&&F.la.L;if(!L||!DSKY[L.t]||F.left==null)return;
 let vis=0;if(F.ph==='descent')vis=1-ss(.3,.62,F.a);else if(F.ph==='land')vis=1;if(vis<=0)return;
 const dist=F.ph==='land'?0:F.a/.6,H=h*lerp(.3,.1,dist),sd=cfg.side==='R'?-1:1;
 const cx=x+w*(.5+sd*Math.max(0,F.left/240)*.55),SW=w*1.8,base=hy+h*.004;
 const r=rng(hash(L.t)),col=mix(mix('#4e5666',info.bot||'#9aa7b8',.22),'#090c14',n*.92);
 c.save();c.globalAlpha=vis;
 const tall=SKYH[L.t]??.55;for(let k=0;k<70;k++){const bx=cx-SW/2+r()*SW,bw=w*(.02+r()*.05),bh=H*tall*(.15+r()**2*.85)*(1-Math.abs(bx-cx)/SW);c.fillStyle=col;c.fillRect(bx,base-bh,bw,bh);c.fillStyle='rgba(0,0,0,'+(r()*.18).toFixed(2)+')';c.fillRect(bx,base-bh,bw,bh);
  if(n>.3){c.fillStyle=k%3?'rgba(255,214,140,.85)':'rgba(220,235,255,.8)';for(let j=0;j<bh*bw/60;j++)if(r()<.5)c.fillRect(bx+r()*bw,base-r()*bh,1.2,1.2)}}
 for(const[nm,fx,fh]of DSKY[L.t]){const f=LM2[nm]||LM[nm];if(!f)continue;const top=f(c,cx-SW/2+fx*SW,base,H*fh*1.4,col,n);if(top&&n>.4&&!['eiffel','rio','pyramids','acropolis','opera','bridge','ggbridge'].includes(nm)&&Math.sin(t*3+fx*9)>0){glow(c,top[0],top[1],w*.025,'#ff3030',n)}}
 const hz=c.createLinearGradient(0,base-H*1.5,0,base);hz.addColorStop(0,rgba(info.haze||'#cfd8e3',0));hz.addColorStop(1,rgba(info.haze||'#cfd8e3',(.18+dist*.35)*(1-n*.6)));c.fillStyle=hz;c.fillRect(x,base-H*1.5,w,H*1.5);
 c.restore()}
