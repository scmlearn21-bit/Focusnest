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
