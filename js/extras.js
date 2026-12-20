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
{const base=SC.hotel.draw;SC.hotel.draw=function(c,w,h,I,cfg){const U=I.ui||{};base.call(this,c,w,h,I,cfg);
 const wx=w*.13,wy=h*.06,ww=w*.74,wh=h*.66,dx=w*.6,dy=h*.7;U.cA=ease(U.cA??0,U.closed?1:0,.06);
 if(U.cA>.01){for(const side of[0,1]){const cw=ww*.5*U.cA+w*.04;for(let i=0;i<14;i++){const fx=side?wx+ww-cw+i*cw/14:wx-w*.02+i*cw/14,g=c.createLinearGradient(fx,0,fx+cw/14,0);g.addColorStop(0,'#2b201c');g.addColorStop(.5,'#6a4e42');g.addColorStop(1,'#2a1f1b');c.fillStyle=g;c.fillRect(fx,wy-h*.04,cw/14+1,h*.84)}}}
 if(U.lampOff){c.fillStyle='rgba(5,5,12,.45)';c.fillRect(0,0,w,h)}
 if(U.food){const px=dx+w*.08,py=dy-h*.004;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(px+4,py+3,w*.05,h*.012,0,0,TAU);c.fill();c.fillStyle='#f8f6f1';c.beginPath();c.ellipse(px,py,w*.05,h*.012,0,0,TAU);c.fill();const col={'Club sandwich':['#e9c58a','#7cb342'],'Pad thai':['#e7b25a','#d84315'],'Margherita pizza':['#e85a3c','#f6e7c1'],'Fruit plate':['#ff6b6b','#ffd166']}[U.food];c.fillStyle=col[0];c.beginPath();c.ellipse(px,py-h*.006,w*.03,h*.012,0,0,TAU);c.fill();c.fillStyle=col[1];for(let i=0;i<6;i++){c.beginPath();circ(c,px+Math.cos(i)*w*.015,py-h*.008+Math.sin(i*2)*h*.003,w*.004);c.fill()}}
 hs(c,'lamp',dx+w*.25,dy-h*.18,w*.11,h*.18);hs(c,'curtL',wx-w*.1,wy,w*.14,wh);hs(c,'curtR',wx+ww-w*.04,wy,w*.14,wh);hs(c,'laptop',dx+w*.05,dy-h*.1,w*.16,h*.1)}}
SC.hotel.click=(id,S)=>{const U=S.ui;if(id==='lamp')U.lampOff=!U.lampOff;else if(id.startsWith('curt'))U.closed=!U.closed;else if(id==='laptop')say('Laptop','Your notes are open. Focusnest is keeping time in the corner.')};
SC.hotel.onSeg=(W,p,S)=>{if(W.s&&/Room service/.test(W.s.name))ask('Room service','Good evening! What can we bring up for you?',ROOMSVC,v=>{S.ui.food=v;say('Room service',`One ${v.toLowerCase()}, on your desk. Enjoy!`)})};

/* ---------- cafe ---------- */
const PASTRY=['Butter croissant','Blueberry muffin','Chocolate chip cookie'];
{const base=SC.cafe.draw;SC.cafe.draw=function(c,w,h,I,cfg){const U=I.ui||{};base.call(this,c,w,h,I,cfg);const mx=w*.68,my=h*.9,s=Math.min(w*.18,h*.32);
 if(U.pastry){const px=w*.49,py=h*.93;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(px+5,py+4,w*.07,h*.022,0,0,TAU);c.fill();c.fillStyle='#f6f2ea';c.beginPath();c.ellipse(px,py,w*.07,h*.022,0,0,TAU);c.fill();
  if(U.pastry==='Butter croissant'){const g=c.createLinearGradient(0,py-h*.05,0,py);g.addColorStop(0,'#e0a050');g.addColorStop(1,'#a8641f');c.fillStyle=g;c.beginPath();c.moveTo(px-w*.05,py-h*.008);c.quadraticCurveTo(px,py-h*.07,px+w*.05,py-h*.008);c.quadraticCurveTo(px,py-h*.02,px-w*.05,py-h*.008);c.fill();c.strokeStyle='rgba(90,50,10,.5)';for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(px+i*w*.012,py-h*.05+Math.abs(i)*h*.008);c.lineTo(px+i*w*.016,py-h*.012);c.stroke()}}
  else if(U.pastry==='Blueberry muffin'){c.fillStyle='#c9a46a';poly(c,[[px-w*.025,py-h*.005],[px+w*.025,py-h*.005],[px+w*.03,py-h*.04],[px-w*.03,py-h*.04]]);c.fill();c.fillStyle='#b07a3a';c.beginPath();c.ellipse(px,py-h*.045,w*.038,h*.025,0,Math.PI,0);c.fill();c.fillStyle='#3b3a7a';for(let i=0;i<7;i++){c.beginPath();circ(c,px+(i-3)*w*.008,py-h*(.05+(i%2)*.008),w*.003);c.fill()}}
  else{c.fillStyle='#c98b4a';c.beginPath();c.ellipse(px,py-h*.008,w*.04,h*.014,0,0,TAU);c.fill();c.fillStyle='#3b2214';for(let i=0;i<6;i++){c.beginPath();circ(c,px+(i-2.5)*w*.011,py-h*.009+(i%2)*h*.004,w*.003);c.fill()}}}
 hs(c,'cup',mx-s*.45,my-s*1.3,s*.9,s*1.3);hs(c,'notebook',w*.1,h*.74,w*.3,h*.18)}}
SC.cafe.click=(id,S)=>{const U=S.ui;if(id==='cup'){U.sip=(U.sip||0)+1;if(U.sip%5===0)say('Barista','Careful, that one is still hot.')}else if(id==='notebook')say('Notebook','Your notes from the last session. Keep going.')};
SC.cafe.onSeg=(W,p,S)=>{const U=S.ui;U.sip=0;if(!W.s||W.s.k!=='b')return;if(W.s.name==='Refill'){const cur=DRINKS.find(d=>d.id===S.cfg.drink),others=DRINKS.filter(d=>d.id!==S.cfg.drink).slice(0,3);ask('Barista',`Want another ${cur.name.toLowerCase()} or something new?`,['Same again',...others.map(d=>d.name)],v=>{if(v!=='Same again')S.cfg.drink=DRINKS.find(d=>d.name===v).id;say('Barista','Coming right up!')})}
 if(W.s.name==='Pastry run')ask('Barista','Fresh out of the oven. What are you having?',PASTRY,v=>{U.pastry=v;say('Barista','Enjoy!')})};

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

/* ---------- city ---------- */
{const base=SC.city.draw;SC.city.draw=function(c,w,h,I,cfg){const U=I.ui||{};base.call(this,c,w,h,I,cfg);
 for(const p of U.taps||[]){const age=clamp((I.t-p.t)/1.2),r=rng(p.s);c.save();for(let i=0;i<60*age;i++){const a=r()*TAU,d=r()*w*.06;const xx=p.x*w+Math.cos(a)*d,yy=p.y*h+Math.sin(a)*d*.8;c.fillStyle=['#ffd98a','#fff3d6','#ffcf7a'][i%3];c.fillRect(xx,yy,2,2.6)}c.restore()}}}
SC.city.tap=(x,y,S,w,h)=>{const U=S.ui;(U.taps=U.taps||[]).push({x:x/w,y:y/h,t:performance.now()/1000,s:Math.random()*1e9|0});if(U.taps.length===1)say('City lights','You lit up a few more windows. Tap anywhere on the skyline.')};

/* ---------- subway ---------- */
{const base=SC.subway.draw;SC.subway.draw=function(c,w,h,I,cfg){base.call(this,c,w,h,I,cfg);hs(c,'ad0',w*.03,h*.075,w*.24,h*.13);hs(c,'ad1',w*.73,h*.075,w*.24,h*.13);hs(c,'map',w*.37,h*.09,w*.26,h*.06)}}
SC.subway.click=(id,S)=>{const U=S.ui;if(id.startsWith('ad'))U.ad=(U.ad||0)+1;else if(id==='map'){const P=subPos(S.cfg,where(S.el).fe);say('Strip map',`${S.cfg.st.length-1-P.k} stops to ${S.cfg.st.at(-1)}.`)}};
