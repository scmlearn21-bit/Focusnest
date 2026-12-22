/* Focusnest — hotel room, first person at the desk */
SC.hotel={draw(c,w,h,I,cfg){
 const U=I.ui||{},t=I.t,hour=19.2+I.p*4.6,n=night(hour),H=HOTELS[cfg.dest];
 U.yaw=ease(U.yaw??0,U.tyaw??0,.12);U.pitch=ease(U.pitch??0,U.tpitch??0,.12);U.cA=ease(U.cA??0,U.closed?1:0,.06);
 const dark=U.lampOff?.55:0,L=v=>mix(v,'#07070c',dark);
 c.fillStyle='#000';c.fillRect(0,0,w,h);c.save();c.translate(-U.yaw*w*.92,U.pitch*h*.55);
 /* ---- forward: window + desk ---- */
 const wy0=-h*.6,wy1=h*.52;let g=c.createLinearGradient(0,wy0,0,h);g.addColorStop(0,L('#3b2f28'));g.addColorStop(1,L('#241c17'));c.fillStyle=g;c.fillRect(-2,wy0-h*.1,w+4,h*1.8);
 c.save();c.beginPath();c.rect(w*.06,wy0,w*.88,wy1-wy0);c.clip();const ih=wy1-wy0;drawSky(c,w*.06,wy0,w*.88,ih*.75,hour,{t,haze:CITIES[cfg.dest].haze,mx:.7,my:.15});drawCity(c,w*.06,wy0+ih*.18,w*.88,ih*.84,{style:cfg.dest,hour,lit:.55+.3*Math.sin(I.p*2+1),t},'hotel'+(cfg._id||''));
 c.globalAlpha=.12;glow(c,w*.2,wy1-ih*.12,w*.25,'#ffd9a0',U.lampOff?0:.8);c.globalAlpha=.06;c.fillStyle='#ffe3bd';c.fillRect(w*.38,wy1-ih*.25,w*.24,ih*.25);c.globalAlpha=1;if(U.lampOff){c.fillStyle='rgba(0,0,0,.0)'}c.restore();
 c.fillStyle='#111';for(const fx of[.06,.36,.64,.94])c.fillRect(w*fx-3,wy0,6,ih);c.fillRect(w*.06,wy0+ih*.62,w*.88,4);
 for(const side of[0,1]){const cw=w*(.12+.34*U.cA);for(let i=0;i<14;i++){const fx=side?w*.98-cw+i*cw/14:w*.02+i*cw/14,gg=c.createLinearGradient(fx,0,fx+cw/14,0);gg.addColorStop(0,L('#2b201c'));gg.addColorStop(.5,L('#6a4e42'));gg.addColorStop(1,L('#2a1f1b'));c.fillStyle=gg;c.fillRect(fx,wy0-h*.05,cw/14+1,ih+h*.05)}hs(c,'curtain',side?w*.98-cw:w*.02,wy0,cw,ih)}
 c.fillStyle=L('#120d0b');c.fillRect(0,wy0-h*.06,w,h*.02);
 // desk (perspective)
 g=c.createLinearGradient(0,h*.52,0,h);g.addColorStop(0,L('#3f2a1c'));g.addColorStop(1,L('#6b4a32'));c.fillStyle=g;poly(c,[[w*.02,h*.52],[w*.98,h*.52],[w*1.1,h*1.02],[-w*.1,h*1.02]]);c.fill();
 c.save();c.globalAlpha=.25;c.globalCompositeOperation='multiply';plane(c,grayTex(225,512,256,2,48,3),-w*.1,h*.52,w*1.2,h*1.02,0,{near:1,far:.6,zk:3,rows:30});c.restore();
 c.fillStyle=L('#2a1c12');c.fillRect(-w*.1,h*.52,w*1.2,h*.012);
 if(!U.lampOff)glow(c,w*.16,h*.6,w*.45,'#ffcf8a',.4);
 // lamp
 const lx=w*.14;c.fillStyle=L('#c9a96a');c.fillRect(lx-w*.004,h*.38,w*.008,h*.22);c.fillStyle=L('#8a6a3a');c.beginPath();c.ellipse(lx,h*.6,w*.04,h*.012,0,0,TAU);c.fill();const sg=c.createLinearGradient(0,h*.26,0,h*.4);sg.addColorStop(0,U.lampOff?'#7a705f':'#fff4dc');sg.addColorStop(1,U.lampOff?'#5d5446':'#ffd69a');c.fillStyle=sg;poly(c,[[lx-w*.05,h*.4],[lx+w*.05,h*.4],[lx+w*.035,h*.27],[lx-w*.035,h*.27]]);c.fill();if(!U.lampOff)glow(c,lx,h*.42,w*.12,'#ffd9a0',.5);hs(c,'lamp',lx-w*.06,h*.25,w*.12,h*.37);
 // notebook + mug
 c.save();c.translate(w*.8,h*.8);c.rotate(.12);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(-w*.08+6,-h*.08+6,w*.16,h*.16);c.fillStyle=L('#fbf8f1');c.fillRect(-w*.08,-h*.08,w*.16,h*.16);c.strokeStyle='rgba(90,130,200,.35)';for(let i=1;i<8;i++){c.beginPath();c.moveTo(-w*.07,-h*.08+i*h*.02);c.lineTo(w*.07,-h*.08+i*h*.02);c.stroke()}c.fillStyle=L('#1f1f24');c.save();c.rotate(.6);c.fillRect(-w*.02,-h*.02,w*.1,h*.008);c.restore();c.restore();hs(c,'notebook',w*.71,h*.71,w*.18,h*.18);
 c.fillStyle=L('#f4f1ea');rr(c,w*.86,h*.6,w*.04,h*.07,6);c.fill();c.strokeStyle=L('#f4f1ea');c.lineWidth=w*.006;c.beginPath();c.arc(w*.9,h*.635,h*.018,-1.3,1.3);c.stroke();
 // room service tray
 if(U.food){const px=w*.24,py=h*.82;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(px+6,py+5,w*.09,h*.04,0,0,TAU);c.fill();c.fillStyle=L('#c0c4c8');c.beginPath();c.ellipse(px,py,w*.09,h*.04,0,0,TAU);c.fill();c.fillStyle=L('#fbfaf6');c.beginPath();c.ellipse(px,py-h*.004,w*.065,h*.028,0,0,TAU);c.fill();const col={'Club sandwich':['#e9c58a','#7cb342'],'Pad thai':['#e7b25a','#d84315'],'Margherita pizza':['#e85a3c','#f6e7c1'],'Fruit plate':['#ff6b6b','#ffd166']}[U.food];const left=1-(U.bites||0)/5;c.fillStyle=col[0];c.beginPath();c.ellipse(px,py-h*.008,w*.04*left+1,h*.016*left+1,0,0,TAU);c.fill();c.fillStyle=col[1];for(let i=0;i<Math.round(8*left);i++){c.beginPath();circ(c,px+Math.cos(i)*w*.022*left,py-h*.01+Math.sin(i*2)*h*.006,w*.005);c.fill()}hs(c,'food',px-w*.09,py-h*.05,w*.18,h*.09)}
 // laptop
 const lcx=w*.5,sT=h*.5,sB=h*.79,kB=h*1.0;g=c.createLinearGradient(0,sB,0,kB);g.addColorStop(0,L('#b9bec4'));g.addColorStop(1,L('#d9dde1'));c.fillStyle=g;poly(c,[[lcx-w*.2,sB],[lcx+w*.2,sB],[lcx+w*.25,kB],[lcx-w*.25,kB]]);c.fill();c.fillStyle=L('#2a2d31');for(let r=0;r<4;r++)for(let k=0;k<12;k++){const yy=lerp(sB+h*.02,kB-h*.07,r/4),ww2=lerp(w*.36,w*.44,r/4),kx=lcx-ww2/2+k*ww2/12;c.fillRect(kx+1,yy,ww2/12-2,h*.032)}c.fillStyle=L('#c7ccd1');rr(c,lcx-w*.06,kB-h*.06,w*.12,h*.045,4);c.fill();
 c.fillStyle='#1a1c1f';poly(c,[[lcx-w*.205,sB],[lcx+w*.205,sB],[lcx+w*.19,sT],[lcx-w*.19,sT]]);c.fill();
 const sx0=lcx-w*.18,sy0=sT+h*.015,sw0=w*.36,sh0=sB-sT-h*.03;laptopScreen(c,sx0,sy0,sw0,sh0,U,I,cfg,t);glow(c,lcx,sy0+sh0/2,w*.25,'#bcd6ff',.08);
 /* ---- left: bed ---- */
 const lx0=-w;g=c.createLinearGradient(lx0,0,lx0+w,0);g.addColorStop(0,L('#2c221c'));g.addColorStop(1,L('#3d3028'));c.fillStyle=g;c.fillRect(lx0,-h*.7,w,h*1.8);
 c.fillStyle=L('#c9b8a2');rr(c,lx0+w*.25,h*.02,w*.24,h*.18,4);c.fill();c.fillStyle=L('#8fa3a8');rr(c,lx0+w*.265,h*.035,w*.21,h*.15,2);c.fill();c.fillStyle=L('#e6d9c4');c.beginPath();circ(c,lx0+w*.32,h*.09,w*.03);c.fill();
 c.fillStyle=L('#4a3a33');rr(c,lx0+w*.12,h*.26,w*.7,h*.26,16);c.fill();for(let i=0;i<6;i++){c.fillStyle=L('#57463d');rr(c,lx0+w*(.14+i*.11),h*.28,w*.095,h*.22,8);c.fill()}
 g=c.createLinearGradient(0,h*.5,0,h);g.addColorStop(0,L('#f7f4ee'));g.addColorStop(1,L('#d6cfc4'));c.fillStyle=g;rr(c,lx0+w*.06,h*.48,w*.82,h*.6,24);c.fill();c.fillStyle=L('#ffffff');rr(c,lx0+w*.16,h*.42,w*.28,h*.12,24);c.fill();rr(c,lx0+w*.5,h*.42,w*.28,h*.12,24);c.fill();c.fillStyle=L('#7a2c39');c.fillRect(lx0+w*.06,h*.72,w*.82,h*.08);
 c.fillStyle=L('#3a2a20');rr(c,lx0+w*.86,h*.46,w*.12,h*.2,6);c.fill();c.fillStyle=L('#1d1f22');rr(c,lx0+w*.88,h*.42,w*.06,h*.04,6);c.fill();c.fillStyle=L('#c9a96a');c.fillRect(lx0+w*.9,h*.43,w*.02,h*.004);hs(c,'phone',lx0+w*.86,h*.4,w*.12,h*.1);
 c.fillStyle='#ffffff';c.font=`600 ${Math.max(11,h*.022)}px Schibsted Grotesk,sans-serif`;c.fillStyle=L('#e7c98c');c.fillText('Room phone',lx0+w*.855,h*.39);
 /* ---- right: door + tv ---- */
 const rx0=w;g=c.createLinearGradient(rx0,0,rx0+w,0);g.addColorStop(0,L('#3d3028'));g.addColorStop(1,L('#2c221c'));c.fillStyle=g;c.fillRect(rx0,-h*.7,w,h*1.8);
 c.fillStyle=L('#1b1512');c.fillRect(rx0+w*.08,h*.02,w*.32,h*.92);g=c.createLinearGradient(rx0+w*.1,0,rx0+w*.38,0);g.addColorStop(0,L('#5a4031'));g.addColorStop(1,L('#3e2c22'));c.fillStyle=g;c.fillRect(rx0+w*.1,h*.04,w*.28,h*.9);c.fillStyle=L('#c9a96a');c.beginPath();circ(c,rx0+w*.34,h*.52,w*.012);c.fill();c.fillStyle=L('#e0c89a');c.beginPath();circ(c,rx0+w*.24,h*.3,w*.006);c.fill();
 c.fillStyle=U.dnd===false?L('#2e7d32'):L('#b3261e');rr(c,rx0+w*.32,h*.46,w*.04,h*.12,4);c.fill();c.fillStyle='#fff';c.font=`700 ${Math.max(8,h*.014)}px Schibsted Grotesk,sans-serif`;c.save();c.translate(rx0+w*.345,h*.565);c.rotate(-Math.PI/2);c.fillText(U.dnd===false?'MAKE UP ROOM':'DO NOT DISTURB',0,0);c.restore();hs(c,'dnd',rx0+w*.3,h*.44,w*.08,h*.16);
 c.fillStyle=L('#2a1d15');c.fillRect(rx0+w*.5,h*.6,w*.44,h*.1);c.fillStyle=L('#1d140f');c.fillRect(rx0+w*.5,h*.7,w*.44,h*.3);
 c.fillStyle='#08090b';rr(c,rx0+w*.52,h*.22,w*.4,h*.32,6);c.fill();if(U.tv){const tg=c.createLinearGradient(rx0+w*.53,h*.23,rx0+w*.91,h*.53);const ch=[['#1e3c72','#2a5298'],['#134e5e','#71b280'],['#614385','#516395']][(U.tv-1)%3];tg.addColorStop(0,ch[0]);tg.addColorStop(1,ch[1]);c.fillStyle=tg;c.fillRect(rx0+w*.53,h*.23,w*.38,h*.3);c.fillStyle='rgba(255,255,255,.85)';c.font=`600 ${Math.max(10,h*.025)}px Schibsted Grotesk,sans-serif`;c.fillText(['Nest News','Nature channel','Late show'][(U.tv-1)%3],rx0+w*.55,h*.5);glow(c,rx0+w*.72,h*.38,w*.3,ch[1],.15)}hs(c,'tv',rx0+w*.52,h*.22,w*.4,h*.32);
 c.fillStyle=L('#e9e2d4');c.fillRect(rx0+w*.56,h*.56,w*.06,h*.04);c.fillStyle=L('#1d3157');c.fillRect(rx0+w*.7,h*.555,w*.04,h*.045);
 c.restore();
 const v=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.4,w/2,h/2,Math.max(w,h)*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');c.fillStyle=v;c.fillRect(0,0,w,h)}};
function laptopScreen(c,x,y,w,h,U,I,cfg,t){const st=U.lt||'notes';c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const f=Math.max(9,h*.06);
 if(st==='notes'){c.fillStyle='#fbfbfa';c.fillRect(x,y,w,h);c.fillStyle='#14232b';c.font=`400 ${f*1.6}px 'Instrument Serif',Georgia,serif`;c.fillText('Study notes',x+w*.06,y+h*.3);c.fillStyle='#cfd4d8';for(let i=0;i<7;i++)c.fillRect(x+w*.06,y+h*(.4+i*.08),w*(.5+((i*37)%40)/100),h*.025);if((t%1)<.5){c.fillStyle='#4a3bd0';c.fillRect(x+w*.06+w*.6,y+h*.86,2,h*.05)}}
 else if(st==='music'){c.fillStyle='#0f1d22';c.fillRect(x,y,w,h);GENRES.forEach((G,i)=>{const yy=y+h*(.22+i*.12),on=MUS.cur===G[0];c.fillStyle=on?'rgba(32,201,151,.4)':'rgba(255,255,255,.07)';rr(c,x+w*.05,yy,w*.9,h*.1,4);c.fill();c.fillStyle='#fff';c.font=`600 ${f*.8}px Schibsted Grotesk,sans-serif`;c.fillText((on?'■ ':'▶ ')+G[1],x+w*.08,yy+h*.068);hs(c,'mu'+i,x+w*.05,yy,w*.9,h*.1)})}
 else{c.fillStyle='#1c1a2b';c.fillRect(x,y,w,h);const T=(typeof S!=='undefined'&&S&&S.cfg===cfg)?where(S.el).left:0;c.fillStyle='#fff';c.textAlign='center';c.font=`400 ${f*3.2}px 'Instrument Serif',Georgia,serif`;c.fillText(fmt(T),x+w/2,y+h*.62);c.font=`600 ${f*.8}px Schibsted Grotesk,sans-serif`;c.fillStyle='#b7adff';c.fillText('focusnest',x+w/2,y+h*.3);c.textAlign='left'}
 const tabs=[['notes','Notes'],['music','Music'],['timer','Timer']];tabs.forEach(([k,lab],i)=>{const tx=x+w*(.05+i*.16),ty=y+h*.04;c.fillStyle=st===k?'#4a3bd0':'rgba(120,120,140,.35)';rr(c,tx,ty,w*.14,h*.1,4);c.fill();c.fillStyle='#fff';c.font=`600 ${f*.7}px Schibsted Grotesk,sans-serif`;c.fillText(lab,tx+w*.02,ty+h*.07);hs(c,'lt:'+k,tx,ty,w*.14,h*.1)});c.restore()}
SC.hotel.click=(id,S)=>{const U=S.ui;
 if(id==='lamp')U.lampOff=!U.lampOff;else if(id==='curtain')U.closed=!U.closed;else if(id.startsWith('lt:'))U.lt=id.slice(3);else if(id.startsWith('mu')){const g=GENRES[+id.slice(2)][0];if(MUS.cur===g)MUS.stop();else MUS.play(g)}
 else if(id==='notebook')say('Notebook','Your handwritten notes. Two more pages and this chapter is done.');else if(id==='phone')ask('Room service','Good evening! What can we bring up?',ROOMSVC,v=>{U.food=v;U.bites=0;say('Room service',`One ${v.toLowerCase()}, on its way. It's on your desk.`)});
 else if(id==='food'){U.bites=(U.bites||0)+1;if(U.bites>=5){U.food=null;say('Room service','All done. Housekeeping will clear the tray.')}}
 else if(id==='dnd'){U.dnd=U.dnd===false?true:false;say('Door hanger',U.dnd?'Do not disturb is on.':'Housekeeping is welcome.')}else if(id==='tv')U.tv=((U.tv||0)+1)%4};
SC.hotel.drag=(dx,dy,w,h,S)=>{const U=S.ui;U.tyaw=clamp((U.tyaw??0)-dx/(w*.8),-1,1);U.tpitch=clamp((U.tpitch??0)+dy/(h*.5),0,1)};
SC.hotel.look=(v,S)=>{const U=S.ui;if(v==='up'){U.tpitch=U.tpitch>.5?0:1;U.tyaw=0;return}U.tpitch=0;U.tyaw=+v};
SC.hotel.onSeg=(W,p,S)=>{if(W.s&&/Room service/.test(W.s.name)){S.ui.tyaw=0;ask('Room service','Good evening! What can we bring up for you?',ROOMSVC,v=>{S.ui.food=v;S.ui.bites=0;say('Room service',`One ${v.toLowerCase()}, on your desk. Enjoy!`)})}};
