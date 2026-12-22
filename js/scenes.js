/* Focusnest — scene renderers. Each draw(c,w,h,I,cfg) paints one frame. */
const SC={};

/* =================== FLIGHT =================== */
function legAt(cfg,el){for(let i=0;i<cfg.legs.length;i++){const L=cfg.legs[i];if(el<L.end)return{i,L,inLeg:el>=L.start}}const L=cfg.legs[cfg.legs.length-1];return{i:cfg.legs.length-1,L,inLeg:false,done:true}}
function fstate(cfg,el){const la=legAt(cfg,el),L=la.L;
 if(la.done)return{la,ph:'done',a:0,pitch:0,spd:0,gp:0,fog:0,sign:1};
 if(!la.inLeg)return{la,ph:'lay',a:0,pitch:0,spd:0,gp:0,fog:0,sign:0,lay:1};
 const s0=el-L.start,BD=36,s=s0-BD,e=L.end-el;let a=1,pitch=0,spd=0,gp=0,ph='cruise';
 if(s0<BD)return{la,ph:'board',a:0,pitch:0,spd:0,gp:0,fog:0,bank:0,chop:0,left:e,bs:s0,sign:1};
 const rollPos=x=>x<6?.08*x:.48+.92*Math.min(x-6,22)**2/44+Math.max(0,x-28)*.9;
 if(s<34){ph=s<6?'taxi':'roll';spd=s<6?.08:.08+.92*ss(6,26,s);gp=rollPos(s)*3;pitch=ss(25,32,s)*9;a=s>28?ss(28,34,s)*.04:0}
 else if(s<190){ph='climb';a=Math.max(.04,ss(28,190,s));pitch=lerp(9,1.5,ss(34,190,s));gp=rollPos(s)*3}
 if(e<240&&e>=40){ph='descent';a=Math.min(a,ss(40,240,e));pitch=-1.2*Math.sin(ss(40,240,e)*Math.PI)}
 if(e<40){ph='land';a=e>34?ss(34,40,e)*.04:0;spd=.05+.9*ss(0,32,e);pitch=ss(33,40,e)*3;gp=-(e*e)/14}
 const fog=(ph==='climb'||ph==='descent')?Math.max(0,1-Math.abs(a-.46)/.08):0;
 const dir=(hash(L.f+L.t)%2)?1:-1,bump=(u,v,x)=>x>u&&x<v?Math.sin((x-u)/(v-u)*Math.PI):0;
 let bank=0;
 if(ph==='climb')bank=dir*20*bump(60,170,s);
 else if(ph==='cruise'){const P=480,q=(el-L.start)%P;bank=(Math.floor((el-L.start)/P)%2?1:-1)*12*bump(300,400,q)}
 else if(ph==='descent')bank=-dir*22*bump(150,235,e)+dir*14*bump(60,120,e);
 const chop=(ph==='climb'?.35*bump(34,190,s):0)+fog*.6+(ph==='descent'?.3:0);
 return{la,ph,a,pitch,spd,gp,fog,bank,chop,left:e,bs:s0,sign:(ph==='cruise'?0:1)}}
function outsideFlight(c,x,y,w,h,t,hour,F,cfg){
 const bk=F.bank||0,bs=(cfg.side==='R'?1:-1);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 if(bk){c.translate(x+w/2,y+h/2+bk*bs*h*.018);c.rotate(-bk*bs*Math.PI/180*.45);const k=1+Math.abs(bk)*.03;c.scale(k,k);c.translate(-(x+w/2),-(y+h/2))}
 const info=drawSky(c,x,y,w,h,hour,{t,seed:7,sx0:.15,sx1:.85,sh:.75,hz:.35,mx:.6,my:.22});const n=info.n;
 const hy=y+h*(lerp(.5,.6,F.a)+F.pitch*.012);
 if(typeof approachSkyline==='function')approachSkyline(c,x,y,w,h,hy,t,F,cfg,n,info);
 if(F.lay||F.ph==='board'||F.a<.08){airport(c,x,y,w,h,hy,t,F,n,info);}
 else{
  // ground from altitude
  const ga=1-ss(.3,.62,F.a);
  if(ga>0){c.save();c.globalAlpha=ga;const fld=grayTex(41,256,256,6,6,5);const gc=q8(n>.5?'#0b0e12':mix('#6f8358',info.bot,.25));c.fillStyle=n>.5?'#07090d':mix('#7a8a62',info.bot,.35);c.fillRect(x,hy,w,y+h-hy);
   plane(c,tint(fld,gc),x,hy,w,y+h,F.gp*w*.02/(1+F.a*20)+t*w*.02,{near:1.2/(1+F.a*6),far:.04,zk:14});
   if(n>.3){c.globalAlpha=ga*n;c.globalCompositeOperation='lighter';plane(c,maskTex(51,256,256,16,16,.72,.82,4,[255,196,120]),x,hy,w,y+h,t*w*.02,{near:1/(1+F.a*5),far:.03,zk:12})}
   c.restore()}
  // cloud deck
  const ca=ss(.32,.6,F.a);if(ca>0){const tex=cloudTex(19,.42,512,256,4,4);const lit=q8(mix(mix('#ffffff',info.bot,.2+info.gd*.45),'#28324a',n*.88)),sh=q8(mix(mix('#a9b6c8',info.top,.3),'#121a2c',n*.85));
   c.save();c.globalAlpha=ca;const off=t*w*.012;plane(c,tint(tex,sh),x,hy+h*.004,w,y+h,off,{near:2.2,far:.12,zk:18,pow:1.4});plane(c,tint(tex,lit),x,hy,w,y+h,off,{near:2.2,far:.12,zk:18,pow:1.4});
   const hz=c.createLinearGradient(0,hy-h*.04,0,hy+h*.1);hz.addColorStop(0,rgba(info.haze,0));hz.addColorStop(.4,rgba(info.haze,.75*(1-n*.6)));hz.addColorStop(1,rgba(info.haze,0));c.fillStyle=hz;c.fillRect(x,hy-h*.04,w,h*.14);c.restore()}
  if(F.a>.5&&n<.6){c.save();c.globalAlpha=.5*(1-n);band(c,tint(cloudTex(23,.62,512,128,8,2),q8(mix('#ffffff',info.bot,.3))),x,y+h*.08,w,h*.16,t*w*.004,1,4);c.restore()}
 }
 c.restore();
 if(F.fog>0){c.fillStyle=rgba(mix('#e9edf2','#2a3140',n),F.fog*.92);c.fillRect(x,y,w,h)}
 if(cfg.wing)wing(c,x,y,w,h,cfg.side,n,t,info);
 return info}
function airport(c,x,y,w,h,hy,t,F,n,info){
 const g=c.createLinearGradient(0,hy,0,y+h);g.addColorStop(0,mix(mix('#7f8a70',info.bot,.35),'#0b0d10',n*.9));g.addColorStop(1,mix('#5d6a4c','#050608',n*.9));c.fillStyle=g;c.fillRect(x,hy,w,y+h-hy);
 const off=F.gp*w;
 // far terminal + hangars
 const r=rng(5);for(let i=0;i<14;i++){const bx=x+((i*w*.22-off*.04)%(w*3.1)+w*3.1)%(w*3.1)-w*.2,bw=w*(.1+r()*.15),bh=h*(.02+r()*.05);c.fillStyle=mix(i%3?'#b9bfc6':'#9aa3ad','#151a22',n*.85);c.fillRect(bx,hy-bh,bw,bh);if(i%3===0){c.fillStyle=mix('#6f8fae','#ffd38a',n);c.fillRect(bx+2,hy-bh*.7,bw-4,bh*.3)}if(i===4){c.fillStyle=mix('#a7b0ba','#1b2028',n*.85);c.fillRect(bx+bw*.4,hy-h*.16,bw*.08,h*.16);c.fillRect(bx+bw*.3,hy-h*.19,bw*.28,h*.035);if(n>.4){c.fillStyle='#8ff3ff';c.fillRect(bx+bw*.31,hy-h*.185,bw*.26,h*.015)}}}
 // grass texture
 c.save();c.globalAlpha=.5;plane(c,tint(grayTex(61,256,256,8,8,5),q8(n>.5?'#141813':'#6c7a52')),x,hy,w,y+h,off*.5,{near:1.4,far:.05,zk:12});c.restore();
 // runway
 const ry=hy+(y+h-hy)*.42,g2=c.createLinearGradient(0,ry,0,y+h);g2.addColorStop(0,mix('#7c7f84','#16181b',n*.9));g2.addColorStop(1,mix('#4a4d52','#0b0c0e',n*.9));c.fillStyle=g2;c.beginPath();c.moveTo(x,ry);c.lineTo(x+w,ry);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.fill();
 c.save();c.globalAlpha=.35;plane(c,grayTex(71,256,256,32,4,4),x,ry,w,y+h,off,{near:1,far:.3,zk:6});c.restore();
 const lane=(yy,sp,col,len,ww)=>{const per=w*sp;for(let k=-1;k<w/per+2;k++){const px=x+k*per-((off%per)+per)%per;c.fillStyle=col;c.fillRect(px,yy,len,ww)}};
 lane(lerp(ry,y+h,.55),.35,mix('#f1f1ea','#d9d9d0',n),w*.12+F.spd*w*.1,Math.max(2,h*.012));
 const L1=lerp(ry,y+h,.08),L2=y+h*.985;const per=w*.18;for(let k=-1;k<w/per+2;k++){const px=x+k*per-((off%per)+per)%per;for(const yy of[L1,L2]){if(n>.25){glow(c,px,yy,w*.05,'#fff3d6',.8*n);if(F.spd>.3){c.fillStyle=rgba('#fff3d6',.5*n);c.fillRect(px,yy-1,F.spd*w*.08,2)}}c.fillStyle=n>.25?'#fffbe8':'#d7d7d0';c.fillRect(px-1.5,yy-1.5,3,3)}}
 if(n>.3){for(let k=0;k<12;k++){const px=x+((k*w*.31-off*.2)%(w*3.7)+w*3.7)%(w*3.7)-w*.3;glow(c,px,lerp(hy,ry,.5),w*.03,'#4aa3ff',.9*n)}}
 if(F.lay){c.fillStyle=mix('#f4f4f4','#2b2f36',n*.8);poly(c,[[x+w*.28,hy+h*.01],[x+w*.36,hy-h*.15],[x+w*.44,hy-h*.15],[x+w*.42,hy+h*.01]]);c.fill();c.fillStyle='#0b2a5b';poly(c,[[x+w*.34,hy-h*.085],[x+w*.37,hy-h*.15],[x+w*.44,hy-h*.15],[x+w*.43,hy-h*.085]]);c.fill()}}
function wing(c,x,y,w,h,side,n,t,info){
 const P=(px,py)=>[side==='L'?x+px*w:x+w-px*w,y+py*h];
 const pts=[P(1.25,.64),P(.08,.53),P(.1,.57),P(1.25,.86)];
 const g=c.createLinearGradient(0,y+h*.53,0,y+h*.86);g.addColorStop(0,mix(mix('#eef1f5',info.bot,.15),'#3b4350',n));g.addColorStop(.35,mix('#c3c9d2','#262c36',n));g.addColorStop(1,mix('#7d8593','#12161c',n));
 c.fillStyle=g;poly(c,pts);c.fill();
 c.save();poly(c,pts);c.clip();c.globalAlpha=.18;c.strokeStyle='#000';c.lineWidth=1;for(let k=1;k<7;k++){const a=P(1.25,lerp(.64,.86,k/7)),b=P(.4,lerp(.58,.66,k/7));c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
 if(n<.6){c.globalAlpha=.35*(1-n);const sg=c.createLinearGradient(...P(.9,.6),...P(.3,.58));sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.9)');sg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=sg;c.fillRect(x-w,y,w*3,h)}c.restore();
 c.strokeStyle=rgba('#ffffff',.55*(1-n)+.06);c.lineWidth=2;c.beginPath();c.moveTo(...pts[0]);c.lineTo(...pts[1]);c.stroke();
 const wl=[P(.08,.53),P(.095,.41),P(.13,.41),P(.14,.535)];c.fillStyle=mix('#0b2a5b','#081733',n*.6);poly(c,wl);c.fill();c.fillStyle='#e8423b';poly(c,[P(.096,.45),P(.118,.45),P(.128,.49),P(.104,.49)]);c.fill();
 const e=P(.9,.9),eg=c.createLinearGradient(e[0],e[1]-h*.07,e[0],e[1]+h*.07);eg.addColorStop(0,mix('#f2f4f7','#2b313b',n));eg.addColorStop(1,mix('#7f8794','#0e1116',n));c.fillStyle=eg;c.beginPath();c.ellipse(e[0],e[1],w*.17,h*.06,0,0,TAU);c.fill();c.fillStyle=rgba('#000000',.4);c.beginPath();c.ellipse(side==='L'?e[0]-w*.15:e[0]+w*.15,e[1],w*.03,h*.045,0,0,TAU);c.fill();
 const tp=P(.09,.53),nl=side==='L'?'#ff2e2e':'#22ff66';glow(c,tp[0],tp[1],w*.06,nl,.9);c.fillStyle=nl;c.beginPath();circ(c,tp[0],tp[1],2.2);c.fill();
 if(t%1.3<.07){glow(c,tp[0],tp[1],w*.18,'#ffffff',.95)}}
/* projected cabin */
function cabinP(w,h){const N=[w*.345,-.03*h,w*1.1,1.03*h],FR=[w*.6,h*.27,w*.735,h*.5],fz=z=>(1-1/(1+5*z))/(5/6);return(z,u,v)=>{const f=fz(z);return[lerp(lerp(N[0],FR[0],f),lerp(N[2],FR[2],f),u),lerp(lerp(N[1],FR[1],f),lerp(N[3],FR[3],f),v)]}}
const quad=(c,P,a,b,col)=>{c.fillStyle=col;poly(c,[P(...a[0]),P(...a[1]),P(...b[1]),P(...b[0])]);c.fill()};
let OV=null;
SC.flight={draw(c,w,h,I,cfg){
 const t=I.t,F=fstate(cfg,I.el),hour=cfg.depH+I.el/3600+(cfg.tzD-cfg.tzO)*I.p,n=night(hour),dim=Math.max(n*.82,F.ph==='taxi'||F.ph==='roll'||F.ph==='land'?n*.9:0);
 const turb=I.seg&&I.seg.kind==='turb',cart=I.seg&&I.seg.kind==='cart';
 if(SND&&typeof S!=='undefined'&&S&&S.cfg===cfg){const r=(F.ph==='roll'||F.ph==='land')?F.spd:F.ph==='climb'?.5:0;SND.g.gain.value=SND.base*(1+r*1.1+(turb?.4:0))}
 c.fillStyle='#000';c.fillRect(0,0,w,h);c.save();
 let sx=0,sy=0,rot=0;if(turb){const k=.6+.4*Math.sin(t*.9);[sx,sy]=shake(t,9*k,1.5);rot=Math.sin(t*1.7)*.008*k}if(F.ph==='roll'||F.ph==='land'||F.ph==='taxi'){const[a,b]=shake(t,1.6*F.spd+.3,4);sx+=a;sy+=b}
 c.translate(w/2+sx,h/2+sy);c.rotate(-F.pitch*Math.PI/180*.45+rot);c.scale(1.05,1.05);c.translate(-w/2,-h/2);
 const P=cabinP(w,h),L=v=>mix(v,'#0a0b10',dim);
 const mood=n>.5?(hour%24>4&&hour%24<8?'#ff9a6a':'#6f5cff'):null;
 // outside view buffer
 const ow=Math.max(40,w*.3),oh=Math.max(60,h*.62),d=DPR();if(!OV)OV=mkCanvas(1,1);if(OV.width!==Math.round(ow*d)||OV.height!==Math.round(oh*d)){OV.width=Math.round(ow*d);OV.height=Math.round(oh*d)}
 const oc=OV.getContext('2d');oc.setTransform(d,0,0,d,0,0);oc.clearRect(0,0,ow,oh);const info=outsideFlight(oc,0,0,ow,oh,t,hour,F,cfg);
 // ceiling + walls
 let g=c.createLinearGradient(0,0,0,h*.3);g.addColorStop(0,L('#f3f1ec'));g.addColorStop(1,L('#dedad2'));c.fillStyle=g;c.fillRect(0,0,w,h);
 quad(c,P,[[0,.3,0],[1,.3,0]],[[0,.78,0],[1,.78,0]],L('#ecebe6'));
 for(let k=0;k<9;k++){const z=k/9;c.strokeStyle=rgba('#000000',.06);c.lineWidth=1;c.beginPath();c.moveTo(...P(z,.3,0));c.lineTo(...P(z,.78,0));c.stroke()}
 // galley end
 const gy=P(1,0,0),gz=P(1,1,1);g=c.createLinearGradient(0,gy[1],0,gz[1]);g.addColorStop(0,L('#cfd6de'));g.addColorStop(1,L('#8f9aa6'));c.fillStyle=g;c.fillRect(gy[0],gy[1],gz[0]-gy[0],gz[1]-gy[1]);c.fillStyle=L('#1d3157');c.fillRect(lerp(gy[0],gz[0],.18),lerp(gy[1],gz[1],.18),(gz[0]-gy[0])*.64,(gz[1]-gy[1])*.82);for(let k=0;k<8;k++){c.fillStyle=rgba('#000000',.12);c.fillRect(lerp(gy[0],gz[0],.18+k*.08),lerp(gy[1],gz[1],.18),(gz[0]-gy[0])*.015,(gz[1]-gy[1])*.82)}
 // side walls with windows
 for(const side of[0,1]){const u=side;quad(c,P,[[0,u,.2],[1,u,.2]],[[0,u,1],[1,u,1]],L(side?'#d9d5cc':'#e2ded6'));
  for(let k=1;k<9;k++){const z0=.03+k*.105,z1=z0+.045,pts=[P(z0,u,.3),P(z1,u,.3),P(z1,u,.5),P(z0,u,.5)];c.save();poly(c,pts);c.clip();const bx=Math.min(...pts.map(p=>p[0])),bw=Math.max(...pts.map(p=>p[0]))-bx,by=Math.min(...pts.map(p=>p[1])),bh=Math.max(...pts.map(p=>p[1]))-by;c.drawImage(OV,bx,by,bw,bh);if(hash(k+side*9)%4===0){c.fillStyle=L('#ece8e0');c.fillRect(bx,by,bw,bh*.7)}c.restore();c.strokeStyle=L('#bdb6aa');c.lineWidth=Math.max(1,bw*.15);poly(c,pts);c.stroke()}}
 // bins
 for(const[u0,u1]of[[0,.3],[.78,1]]){const inner=u0===0?u1:u0;quad(c,P,[[0,inner,0],[1,inner,0]],[[0,inner,.2],[1,inner,.2]],L('#f6f4ef'));quad(c,P,[[0,u0,.2],[1,u0,.2]],[[0,u1,.2],[1,u1,.2]],L('#d4d0c7'));
  c.strokeStyle=rgba('#000000',.14);c.lineWidth=1.2;for(let k=0;k<10;k++){const z=k/10;c.beginPath();c.moveTo(...P(z,inner,0));c.lineTo(...P(z,inner,.2));c.stroke();const p=P(z+.05,inner,.1);c.fillStyle=rgba('#000000',.22);c.fillRect(p[0]-2,p[1]-1,4,2)}
  if(mood){c.strokeStyle=rgba(mood,.45);c.lineWidth=2;c.beginPath();c.moveTo(...P(0,inner,.2));c.lineTo(...P(1,inner,.2));c.stroke();c.save();c.globalAlpha=.25;const a=P(0,inner,.2);glow(c,a[0],a[1],w*.3,mood,.5);c.restore()}
  for(let k=1;k<10;k++){const p=P(k/10,(u0+u1)/2,.2);c.fillStyle=L('#bcb7ad');c.fillRect(p[0]-3,p[1]-1,6,2)}}
 if(mood){const a=P(.2,.54,0);glow(c,a[0],a[1],w*.5,mood,.12)}
 // aisle floor
 g=c.createLinearGradient(0,P(1,.5,1)[1],0,h);g.addColorStop(0,L('#3b4660'));g.addColorStop(1,L('#26304a'));c.fillStyle=g;poly(c,[P(0,.52,1),P(0,.76,1),P(1,.76,1),P(1,.52,1)]);c.fill();
 c.strokeStyle=rgba('#ffffff',.06);for(let k=0;k<6;k++){const u=lerp(.52,.76,k/5);c.beginPath();c.moveTo(...P(0,u,1));c.lineTo(...P(1,u,1));c.stroke()}
 if(n>.4){c.fillStyle=rgba('#ffe6b0',.7);for(let k=0;k<16;k++){const p=P(k/16,.52,1),q=P(k/16,.76,1);c.fillRect(p[0],p[1]-1,2,2);c.fillRect(q[0]-2,q[1]-1,2,2)}}
 // seats rows far->near, cart between
 const zc=cart?(()=>{const q=I.into/I.seg.d;return q<.3?lerp(.97,.15,ss(0,.3,q)):q<.75?.15:lerp(.15,-.5,ss(.75,1,q))})():null;
 const rows=[];for(let r=9;r>=1;r--)rows.push(r*.1-.02);
 const seatCol=L('#344055'),seatHi=L('#4a5870'),cover=L('#f4f2ec');
 const drawRow=(z,u0,u1,nSeats,seed)=>{for(let s=0;s<nSeats;s++){const a=lerp(u0,u1,s/nSeats)+.004,b=lerp(u0,u1,(s+1)/nSeats)-.004,tl=P(z,a,.46),br=P(z,b,.78),sw=br[0]-tl[0],sh=br[1]-tl[1];const gg=c.createLinearGradient(tl[0],0,br[0],0);gg.addColorStop(0,seatHi);gg.addColorStop(.6,seatCol);gg.addColorStop(1,L('#232b3a'));c.fillStyle=gg;rr(c,tl[0],tl[1],sw,sh,sw*.18);c.fill();c.fillStyle=cover;rr(c,tl[0]+sw*.14,tl[1]+sh*.04,sw*.72,sh*.2,sw*.06);c.fill();
   const r=rng(seed+s*7)();if(r<.55&&z>.12){c.fillStyle=L(['#1b1410','#3a2a1e','#0d0d0f','#6b4a2a','#b48a5a'][Math.floor(r*9)%5]);c.beginPath();c.ellipse(tl[0]+sw/2,tl[1]-sh*.02,sw*.24,sh*.17,0,Math.PI,0);c.fill()}
   if(z<.15){c.fillStyle=L('#0c0f14');rr(c,tl[0]+sw*.17,tl[1]+sh*.3,sw*.66,sh*.32,sw*.04);c.fill();ife(c,tl[0]+sw*.2,tl[1]+sh*.33,sw*.6,sh*.26,s,F,cfg,I,dim);c.fillStyle=L('#2a3344');rr(c,tl[0]+sw*.12,tl[1]+sh*.68,sw*.76,sh*.3,sw*.05);c.fill();c.fillStyle=L('#9aa3ad');c.fillRect(tl[0]+sw*.46,tl[1]+sh*.68,sw*.08,sh*.03)}}};
 for(const z of rows){if(zc!==null&&zc>z&&zc<=z+.1)drawCart(c,P,zc,L,dim,t);drawRow(z,.78,1.02,3,z*100+50);drawRow(z,.03,.5,3,z*100)}
 if(zc!==null&&zc<=rows.at(-1)&&zc>-.45)drawCart(c,P,zc,L,dim,t);
 // near left panel with your window
 g=c.createLinearGradient(0,0,w*.35,0);g.addColorStop(0,L('#cfc9bf'));g.addColorStop(1,L('#ebe7df'));c.fillStyle=g;poly(c,[[0,-h*.05],[w*.35,0],[w*.35,h*1.05],[0,h*1.05]]);c.fill();
 c.fillStyle=L('#d9d4ca');poly(c,[[0,-h*.05],[w*.35,0],[w*.35,h*.13],[0,h*.15]]);c.fill();c.fillStyle=L('#c4beb2');c.fillRect(0,h*.15,w*.35,h*.01);
 const ps=[w*.1,h*.03];c.fillStyle=L('#f3f1ec');rr(c,ps[0],ps[1],w*.15,h*.07,6);c.fill();c.strokeStyle=L('#c9c3b8');c.stroke();
 const on=F.sign||turb;['belt','phone'].forEach((ic,i)=>{const bx=ps[0]+w*(.015+i*.07),by=ps[1]+h*.012,bw=w*.055,bh=h*.045;c.fillStyle=on&&i===0?'#ffb21e':L('#d5d0c6');rr(c,bx,by,bw,bh,4);c.fill();if(on&&i===0)glow(c,bx+bw/2,by+bh/2,w*.06,'#ffb21e',.6);c.fillStyle=on&&i===0?'#3a2400':L('#a49d90');c.font=`700 ${Math.max(8,bh*.32)}px Schibsted Grotesk,sans-serif`;c.textAlign='center';c.fillText(i?'CALL':'BELT',bx+bw/2,by+bh*.62)});c.textAlign='left';
 glow(c,ps[0]+w*.12,ps[1]+h*.09,w*.06,'#fff2d0',.35*n);
 const cx=w*.175,cy=h*.54,ww=Math.min(w*.25,h*.5),wh=ww*1.42,bw=ww*1.38,bh=wh*1.22;
 c.save();c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=20;g=c.createLinearGradient(cx-bw/2,cy-bh/2,cx+bw/2,cy+bh/2);g.addColorStop(0,L('#faf7f1'));g.addColorStop(1,L('#c6beb0'));c.fillStyle=g;rr(c,cx-bw/2,cy-bh/2,bw,bh,bw*.48);c.fill();c.restore();
 g=c.createLinearGradient(0,cy-wh*.55,0,cy+wh*.55);g.addColorStop(0,L('#a49b8c'));g.addColorStop(1,L('#e7e1d6'));c.fillStyle=g;rr(c,cx-ww*.56,cy-wh*.55,ww*1.12,wh*1.1,ww*.5);c.fill();
 c.save();rr(c,cx-ww/2,cy-wh/2,ww,wh,ww*.46);c.clip();c.drawImage(OV,cx-ww/2-ww*.15,cy-wh/2-wh*.05,ww*1.3,wh*1.1);
 g=c.createLinearGradient(cx-ww/2,cy-wh/2,cx+ww/2,cy+wh/2);g.addColorStop(0,'rgba(255,255,255,.14)');g.addColorStop(.4,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(cx-ww,cy-wh,ww*2,wh*2);
 const shd=wh*.12;g=c.createLinearGradient(0,cy-wh/2,0,cy-wh/2+shd);g.addColorStop(0,L('#f2eee6'));g.addColorStop(1,L('#d6cfc3'));c.fillStyle=g;c.fillRect(cx-ww,cy-wh/2-2,ww*2,shd);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(cx-ww,cy-wh/2+shd,ww*2,2);c.restore();
 c.lineWidth=Math.max(2,ww*.04);c.strokeStyle=L('#9b9283');rr(c,cx-ww/2,cy-wh/2,ww,wh,ww*.46);c.stroke();
 if(n<.7&&!F.lay){c.save();c.globalAlpha=.18*(1-n);c.fillStyle=mix('#fff4dc',info.bot,.3);poly(c,[[w*.2,h*.36],[w*.55,h*.55],[w*.55,h*.8],[w*.2,h*.6]]);c.fill();c.restore()}
 // armrest bottom-left
 g=c.createLinearGradient(0,h*.86,0,h);g.addColorStop(0,L('#5a6478'));g.addColorStop(1,L('#2b3240'));c.fillStyle=g;rr(c,-w*.02,h*.92,w*.34,h*.2,12);c.fill();
 c.restore();
 if(turb&&Math.sin(t*1.1)>.85){c.fillStyle='rgba(0,0,0,.08)';c.fillRect(0,0,w,h)}
}};
function drawCart(c,P,z,L,dim,t){if(z>1)return;const zz=Math.max(z,-.4);const z2=zz+.07;const bob=Math.sin(t*3)*.002;
 // attendant behind cart
 const zz3=z2+.05,sh0=P(zz3,.575,.3),sh1=P(zz3,.705,.3),hip=P(zz3,.595,.62),hip2=P(zz3,.685,.62),hl=P(zz3,.622,.2),hr2=P(zz3,.658,.2),hr=(hr2[0]-hl[0])/2,hx0=(hl[0]+hr2[0])/2,hy0=hl[1]+bob*400;
 c.fillStyle=L('#c98f6c');c.fillRect(hx0-hr*.38,hy0,hr*.76,sh0[1]-hy0+2);
 c.fillStyle=L('#152447');c.beginPath();c.moveTo(sh0[0],sh0[1]+hr*.3);c.quadraticCurveTo(sh0[0],sh0[1],sh0[0]+hr,sh0[1]);c.lineTo(sh1[0]-hr,sh1[1]);c.quadraticCurveTo(sh1[0],sh1[1],sh1[0],sh1[1]+hr*.3);c.lineTo(hip2[0],hip2[1]);c.lineTo(hip[0],hip[1]);c.closePath();c.fill();
 c.fillStyle=L('#f2efe8');poly(c,[[hx0-hr*.45,sh0[1]],[hx0+hr*.45,sh0[1]],[hx0,sh0[1]+hr*1.1]]);c.fill();c.fillStyle=L('#c8352f');poly(c,[[hx0-hr*.15,sh0[1]+hr*.1],[hx0+hr*.15,sh0[1]+hr*.1],[hx0,sh0[1]+hr*.9]]);c.fill();
 const sk=c.createRadialGradient(hx0-hr*.3,hy0-hr*.3,1,hx0,hy0,hr*1.2);sk.addColorStop(0,L('#e6b18e'));sk.addColorStop(1,L('#b9805f'));c.fillStyle=sk;c.beginPath();c.ellipse(hx0,hy0,hr*.85,hr*1.05,0,0,TAU);c.fill();
 c.fillStyle=L('#2a1a12');c.beginPath();c.ellipse(hx0,hy0-hr*.25,hr*.92,hr*.85,0,Math.PI*1.02,-.02);c.fill();c.beginPath();circ(c,hx0,hy0-hr*1.05,hr*.42);c.fill();
 // top face
 const a=P(zz,.545,.58),b=P(zz,.735,.58),cc=P(z2,.735,.58),dd=P(z2,.545,.58);let g=c.createLinearGradient(0,cc[1],0,a[1]);g.addColorStop(0,L('#b9c0c8'));g.addColorStop(1,L('#e6eaee'));c.fillStyle=g;poly(c,[a,b,cc,dd]);c.fill();
 // items on top
 const r=rng(3);for(let i=0;i<7;i++){const u=lerp(.56,.72,r()),zz2=lerp(zz,z2,r()*.8),p=P(zz2,u,.58),q=P(zz2,u+.012,.58),sz=Math.abs(q[0]-p[0]);const bottle=i<3;c.fillStyle=L(bottle?['#2f7d32','#c63b2b','#f0e2c0'][i]:'#ffffff');c.fillRect(p[0]-sz/2,p[1]-sz*(bottle?3.2:1.6),sz,sz*(bottle?3.2:1.6));if(bottle){c.fillRect(p[0]-sz*.2,p[1]-sz*4,sz*.4,sz*.9)}}
 // front face
 const f0=P(zz,.545,.58),f1=P(zz,.735,1);g=c.createLinearGradient(f0[0],0,f1[0],0);g.addColorStop(0,L('#a7aeb6'));g.addColorStop(.45,L('#dfe3e7'));g.addColorStop(1,L('#8f969e'));c.fillStyle=g;c.fillRect(f0[0],f0[1],f1[0]-f0[0],f1[1]-f0[1]);
 const fw=f1[0]-f0[0],fh=f1[1]-f0[1];c.strokeStyle=rgba('#000000',.25);c.lineWidth=Math.max(1,fw*.008);for(let k=1;k<5;k++){c.beginPath();c.moveTo(f0[0]+fw*.04,f0[1]+fh*k/5);c.lineTo(f0[0]+fw*.96,f0[1]+fh*k/5);c.stroke()}
 c.fillStyle=L('#c8352f');c.fillRect(f0[0]+fw*.44,f0[1]+fh*.06,fw*.12,fh*.06);c.fillStyle=L('#2a2f36');c.fillRect(f0[0],f0[1],fw,fh*.03);c.fillRect(f0[0]+fw*.02,f1[1]-fh*.04,fw*.1,fh*.04);c.fillRect(f1[0]-fw*.12,f1[1]-fh*.04,fw*.1,fh*.04);
 c.fillStyle=L('#0b2a5b');c.font=`700 ${Math.max(7,fw*.07)}px Schibsted Grotesk,sans-serif`;c.textAlign='center';c.fillText('nestair',f0[0]+fw/2,f0[1]+fh*.32);c.textAlign='left'}
function ife(c,x,y,w,h,s,F,cfg,I,dim){c.fillStyle='#07111f';c.fillRect(x,y,w,h);if(s===0){const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#0e2a4d');g.addColorStop(1,'#071629');c.fillStyle=g;c.fillRect(x,y,w,h);c.strokeStyle='rgba(120,170,230,.25)';c.lineWidth=.5;for(let k=1;k<6;k++){c.beginPath();c.moveTo(x+w*k/6,y);c.lineTo(x+w*k/6,y+h);c.stroke()}
  const p=I.p,ax=x+w*.15,ay=y+h*.7,bx=x+w*.85,by=y+h*.62;c.strokeStyle='rgba(255,255,255,.6)';c.setLineDash([3,3]);c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo((ax+bx)/2,y+h*.15,bx,by);c.stroke();c.setLineDash([]);const tt=p,qx=(1-tt)**2*ax+2*(1-tt)*tt*(ax+bx)/2+tt*tt*bx,qy=(1-tt)**2*ay+2*(1-tt)*tt*(y+h*.15)+tt*tt*by;c.fillStyle='#ffd34d';c.beginPath();circ(c,qx,qy,Math.max(2,w*.03));c.fill();
  if(F.sign){c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x,y+h*.78,w,h*.22);c.fillStyle='#ffb21e';c.font=`600 ${Math.max(6,h*.13)}px Schibsted Grotesk,sans-serif`;c.fillText('Fasten seatbelt',x+w*.06,y+h*.94)}}
 else{const r=rng(s*31+Math.floor(I.t/7));const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,['#3a6ea5','#a5533a','#2f6b4f'][s%3]);g.addColorStop(1,['#0d1b33','#2a1209','#0b1f17'][s%3]);c.fillStyle=g;c.fillRect(x,y,w,h);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(x+w*r()*.6,y+h*(.3+r()*.4),w*.3,h*.3)}
 c.fillStyle=`rgba(0,0,0,${dim*.3})`;c.fillRect(x,y,w,h)}

/* =================== SKYLINES =================== */
const CITIES={
 nyc:{name:'New York',water:1,hf:1,pal:['#5b6576','#3d4656'],lm:[['empire',.3,.66],['chrysler',.42,.56],['owtc',.72,.78]]},
 chi:{name:'Chicago',water:1,hf:.95,pal:['#575d66','#3a3f48'],lm:[['willis',.38,.8],['hancock',.66,.66]]},
 tok:{name:'Tokyo',water:1,hf:.72,pal:['#6a7484','#454d5c'],lm:[['tokyotower',.3,.42],['skytree',.74,.92]],fuji:1},
 dub:{name:'Dubai',water:1,hf:.9,pal:['#8a7c68','#5e5446'],lm:[['burj',.5,1.02]],haze:'#f2d7a8'},
 hk:{name:'Hong Kong',water:1,hf:1.05,pal:['#5c6670','#3b444f'],lm:[['ifc',.36,.74],['boc',.56,.66]],peak:1},
 sha:{name:'Shanghai',water:1,hf:.95,pal:['#5f6772','#3d444f'],lm:[['pearl',.28,.6],['shtower',.56,.92],['swfc',.68,.82],['jinmao',.46,.7]]},
 sin:{name:'Singapore',water:1,hf:.85,pal:['#5f6a74','#3e4751'],lm:[['mbs',.24,.42]]},
 syd:{name:'Sydney',water:1,hf:.7,pal:['#5d6672','#3c4450'],lm:[['opera',.16,.13],['sydtower',.48,.62],['bridge',.72,.3]]},
 la:{name:'Los Angeles',water:0,hf:.62,pal:['#6b6f70','#45494c'],lm:[['usbank',.5,.62]],hills:1,palms:1,haze:'#f3cfa6'},
 blr:{name:'Bengaluru',water:0,hf:.5,pal:['#7c7366','#524b42'],lm:[['ubcity',.46,.5]],trees:1,haze:'#f1d2a8'}
};
const LM={
 empire(c,x,g,H,col){const w=H*.09;c.fillStyle=col;c.fillRect(x-w,g-H*.5,w*2,H*.5);c.fillRect(x-w*.7,g-H*.66,w*1.4,H*.17);c.fillRect(x-w*.5,g-H*.78,w,H*.13);c.fillRect(x-w*.32,g-H*.86,w*.64,H*.09);c.fillRect(x-w*.16,g-H*.93,w*.32,H*.08);c.fillRect(x-w*.04,g-H,w*.08,H*.08);return[x,g-H]},
 chrysler(c,x,g,H,col){const w=H*.07;c.fillStyle=col;c.fillRect(x-w,g-H*.72,w*2,H*.72);for(let i=0;i<5;i++){const yy=g-H*.72-i*H*.04,ww=w*(1-i*.18);c.beginPath();c.ellipse(x,yy,ww,H*.05,0,Math.PI,0);c.fill()}c.beginPath();c.moveTo(x-w*.12,g-H*.9);c.lineTo(x,g-H);c.lineTo(x+w*.12,g-H*.9);c.fill();return[x,g-H]},
 owtc(c,x,g,H,col){const w=H*.075;c.fillStyle=col;poly(c,[[x-w,g],[x+w,g],[x+w*.7,g-H*.82],[x-w*.7,g-H*.82]]);c.fill();c.fillStyle='rgba(255,255,255,.08)';poly(c,[[x,g],[x+w,g],[x+w*.7,g-H*.82],[x,g-H*.82]]);c.fill();c.fillStyle=col;c.fillRect(x-1.2,g-H,2.4,H*.18);return[x,g-H]},
 willis(c,x,g,H,col){const w=H*.12;c.fillStyle=col;c.fillRect(x-w,g-H*.55,w*2,H*.55);c.fillRect(x-w*.66,g-H*.72,w*1.33,H*.2);c.fillRect(x-w*.66,g-H*.82,w*.66,H*.12);c.fillRect(x-w*.3,g-H*.88,w*.6,H*.06);c.fillRect(x-w*.25,g-H,2,H*.12);c.fillRect(x+w*.22,g-H*.98,2,H*.1);return[x-w*.25,g-H]},
 hancock(c,x,g,H,col){const w=H*.1;c.fillStyle=col;poly(c,[[x-w,g],[x+w,g],[x+w*.6,g-H*.84],[x-w*.6,g-H*.84]]);c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1;for(let i=0;i<5;i++){const y0=g-H*.84*i/5,y1=g-H*.84*(i+1)/5;c.beginPath();c.moveTo(x-w*(1-.4*i/5),y0);c.lineTo(x+w*(1-.4*(i+1)/5),y1);c.moveTo(x+w*(1-.4*i/5),y0);c.lineTo(x-w*(1-.4*(i+1)/5),y1);c.stroke()}c.fillStyle=col;c.fillRect(x-w*.35,g-H,2,H*.16);c.fillRect(x+w*.3,g-H,2,H*.16);return[x-w*.35,g-H]},
 tokyotower(c,x,g,H,col){c.strokeStyle='#d8472f';c.lineWidth=Math.max(1.5,H*.012);c.beginPath();c.moveTo(x-H*.16,g);c.quadraticCurveTo(x-H*.04,g-H*.4,x-H*.012,g-H*.85);c.moveTo(x+H*.16,g);c.quadraticCurveTo(x+H*.04,g-H*.4,x+H*.012,g-H*.85);c.stroke();c.lineWidth=Math.max(1,H*.006);for(let i=1;i<10;i++){const yy=g-H*.085*i,hw=H*.16*Math.pow(1-i/10,1.8)+H*.012;c.beginPath();c.moveTo(x-hw,yy);c.lineTo(x+hw,yy);c.stroke();c.strokeStyle=i%2?'#f2f2f2':'#d8472f'}c.fillStyle='#d8472f';c.fillRect(x-H*.05,g-H*.36,H*.1,H*.03);c.fillRect(x-H*.025,g-H*.62,H*.05,H*.02);c.fillRect(x-1,g-H,2,H*.15);return[x,g-H]},
 skytree(c,x,g,H,col){const w=H*.03;c.fillStyle=col;poly(c,[[x-w*1.6,g],[x+w*1.6,g],[x+w*.5,g-H*.88],[x-w*.5,g-H*.88]]);c.fill();c.fillRect(x-w*1.4,g-H*.52,w*2.8,H*.035);c.fillRect(x-w,g-H*.7,w*2,H*.025);c.fillRect(x-2,g-H,4,H*.14);return[x,g-H]},
 burj(c,x,g,H,col){const w=H*.075;c.fillStyle=col;const segs=[[1,.18],[.8,.14],[.64,.13],[.5,.12],[.38,.1],[.27,.09],[.18,.07],[.1,.06]];let y=g;segs.forEach(([k,hh])=>{c.fillRect(x-w*k,y-H*hh,w*k*2,H*hh);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(x-w*k,y-H*hh,w*k*.5,H*hh);c.fillStyle=col;y-=H*hh});poly(c,[[x-w*.06,y],[x+w*.06,y],[x,g-H]]);c.fill();return[x,g-H]},
 ifc(c,x,g,H,col){const w=H*.08;c.fillStyle=col;c.fillRect(x-w,g-H*.82,w*2,H*.82);for(let i=0;i<4;i++){const ww=w*(1-i*.2);c.fillRect(x-ww,g-H*.82-i*H*.035,ww*2,H*.035)}poly(c,[[x-w*.3,g-H*.96],[x-w*.1,g-H],[x+w*.1,g-H],[x+w*.3,g-H*.96]]);c.fill();return[x,g-H]},
 boc(c,x,g,H,col){const w=H*.085;c.fillStyle=col;poly(c,[[x-w,g],[x+w,g],[x+w,g-H*.55],[x+w*.2,g-H*.86],[x-w*.4,g-H*.7],[x-w,g-H*.4]]);c.fill();c.strokeStyle='rgba(220,230,255,.35)';c.lineWidth=1;for(let i=0;i<4;i++){const y0=g-H*.2*i,y1=g-H*.2*(i+1);c.beginPath();c.moveTo(x-w,y0);c.lineTo(x+w,Math.max(y1,g-H*.55));c.moveTo(x+w,y0);c.lineTo(x-w,Math.max(y1,g-H*.4));c.stroke()}c.fillStyle=col;c.fillRect(x+w*.05,g-H,2,H*.16);c.fillRect(x+w*.35,g-H*.96,2,H*.14);return[x+w*.05,g-H]},
 pearl(c,x,g,H,col){c.strokeStyle=col;c.lineWidth=Math.max(2,H*.018);c.beginPath();c.moveTo(x-H*.07,g);c.lineTo(x,g-H*.3);c.moveTo(x+H*.07,g);c.lineTo(x,g-H*.3);c.moveTo(x,g);c.lineTo(x,g-H*.85);c.stroke();const s=(yy,r)=>{const gg=c.createRadialGradient(x-r*.3,yy-r*.3,1,x,yy,r);gg.addColorStop(0,'#f6a6c8');gg.addColorStop(1,'#8a3a6a');c.fillStyle=gg;c.beginPath();circ(c,x,yy,r);c.fill()};s(g-H*.3,H*.06);s(g-H*.68,H*.045);s(g-H*.82,H*.02);c.fillStyle=col;c.fillRect(x-1,g-H,2,H*.16);return[x,g-H]},
 shtower(c,x,g,H,col){const w=H*.075;c.fillStyle=col;c.beginPath();c.moveTo(x-w,g);c.quadraticCurveTo(x-w*.9,g-H*.6,x-w*.35,g-H);c.lineTo(x+w*.2,g-H*.97);c.quadraticCurveTo(x+w*.9,g-H*.5,x+w,g);c.fill();c.fillStyle='rgba(255,255,255,.1)';c.beginPath();c.moveTo(x,g);c.quadraticCurveTo(x+w*.4,g-H*.5,x+w*.2,g-H*.97);c.lineTo(x+w*.6,g-H*.6);c.lineTo(x+w,g);c.fill();return[x-w*.1,g-H]},
 swfc(c,x,g,H,col){const w=H*.075;c.fillStyle=col;poly(c,[[x-w,g],[x+w,g],[x+w*.35,g-H],[x-w*.35,g-H]]);c.fill();c.globalCompositeOperation='destination-out';poly(c,[[x-w*.22,g-H*.9],[x+w*.22,g-H*.9],[x+w*.28,g-H*.97],[x-w*.28,g-H*.97]]);c.fill();c.globalCompositeOperation='source-over';return[x,g-H]},
 jinmao(c,x,g,H,col){const w=H*.07;c.fillStyle=col;let y=g;for(let i=0;i<9;i++){const k=1-i*.09,hh=H*(.16-i*.012);c.fillRect(x-w*k,y-hh,w*k*2,hh);y-=hh}c.fillRect(x-1,g-H,2,g-H-y<0?0:H*.06);poly(c,[[x-w*.18,y],[x+w*.18,y],[x,g-H]]);c.fill();return[x,g-H]},
 mbs(c,x,g,H,col){const w=H*.07;c.fillStyle=col;for(let i=0;i<3;i++){const tx=x+i*w*2.6;poly(c,[[tx-w,g],[tx+w*.3,g],[tx+w*.45,g-H*.9],[tx-w*.4,g-H*.9]]);c.fill()}c.fillRect(x-w*1.2,g-H,w*7.6,H*.07);poly(c,[[x+w*6.4,g-H],[x+w*7.6,g-H],[x+w*7.6,g-H*.95],[x+w*6.4,g-H*.93]]);c.fill();return[x+w*2.6,g-H]},
 opera(c,x,g,H,col){c.fillStyle='#e4ddcf';c.fillRect(x-H*.9,g-H*.18,H*2,H*.2);const sail=(sx,sw,sh,lean)=>{const gg=c.createLinearGradient(sx,g-sh,sx+sw,g);gg.addColorStop(0,'#fbf8f2');gg.addColorStop(1,'#bdb6a8');c.fillStyle=gg;c.beginPath();c.moveTo(sx,g-H*.18);c.quadraticCurveTo(sx+sw*lean,g-sh*1.3,sx+sw,g-H*.18);c.closePath();c.fill()};sail(x-H*.8,H*.5,H*.9,.25);sail(x-H*.45,H*.55,H*1.1,.28);sail(x-H*.05,H*.5,H*.95,.3);sail(x+H*.35,H*.45,H*.75,.3);sail(x+H*.7,H*.3,H*.5,.3);return null},
 bridge(c,x,g,H,col){c.strokeStyle=col;c.lineWidth=Math.max(2,H*.03);c.beginPath();c.moveTo(x-H*1.6,g-H*.35);c.quadraticCurveTo(x,g-H*1.35,x+H*1.6,g-H*.35);c.stroke();c.lineWidth=Math.max(1.5,H*.02);c.beginPath();c.moveTo(x-H*1.6,g-H*.38);c.lineTo(x+H*1.6,g-H*.38);c.stroke();c.lineWidth=1;for(let i=-14;i<=14;i++){const xx=x+i*H*.1,yy=g-H*.35-(1-(i/15)**2)*H*.58;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx,g-H*.38);c.stroke()}c.fillStyle=col;for(const s of[-1,1]){c.fillRect(x+s*H*1.65-H*.12,g-H*.7,H*.24,H*.7)}return[x,g-H*.95]},
 sydtower(c,x,g,H,col){c.fillStyle=col;c.fillRect(x-H*.012,g-H*.82,H*.024,H*.82);c.beginPath();c.ellipse(x,g-H*.8,H*.05,H*.05,0,0,TAU);c.fill();c.fillRect(x-H*.035,g-H*.86,H*.07,H*.05);c.fillRect(x-1,g-H,2,H*.14);return[x,g-H]},
 usbank(c,x,g,H,col){const w=H*.09;c.fillStyle=col;c.fillRect(x-w,g-H*.9,w*2,H*.9);for(let i=0;i<3;i++){c.fillRect(x-w*(1-i*.15),g-H*.9-i*H*.03,w*(1-i*.15)*2,H*.03)}c.fillStyle='rgba(255,255,255,.08)';c.fillRect(x-w,g-H*.9,w*.6,H*.9);return[x,g-H]},
 ubcity(c,x,g,H,col){const w=H*.09;c.fillStyle=col;c.fillRect(x-w,g-H*.82,w*2,H*.82);c.beginPath();c.moveTo(x-w*1.1,g-H*.82);c.quadraticCurveTo(x,g-H*1.02,x+w*1.1,g-H*.82);c.fill();return[x,g-H*.95]}
};
const CC={};
function cityLayer(id,W,H,o,n){
 const C=CITIES[o.style]||CITIES.nyc,key=[W,H,o.style,Math.round(o.lit*100),Math.round(n*24)].join('_');let e=CC[id];if(e&&e.key===key)return e;
 const cv=e?e.cv:mkCanvas(W,H);cv.width=W;cv.height=H;const c=cv.getContext('2d');c.clearRect(0,0,W,H);
 const r=rng(hash(o.style)),gy=H*(C.water?.72:.86),tops=[],hz=C.haze||'#c9d6e6';
 if(C.peak){c.fillStyle=mix('#4f6461','#0a0f12',n);c.beginPath();c.moveTo(0,gy);for(let i=0;i<=30;i++)c.lineTo(i/30*W,gy-H*(.38+.12*Math.sin(i*.9+1)+.05*Math.sin(i*2.7)));c.lineTo(W,gy);c.fill()}
 if(C.fuji){c.fillStyle=mix('#9eacc2','#141a28',n);poly(c,[[W*.48,gy],[W*.62,gy-H*.33],[W*.66,gy-H*.34],[W*.82,gy]]);c.fill();c.fillStyle=mix('#f4f6fb','#3b4458',n);poly(c,[[W*.585,gy-H*.28],[W*.62,gy-H*.33],[W*.66,gy-H*.34],[W*.7,gy-H*.28],[W*.665,gy-H*.3],[W*.64,gy-H*.27],[W*.615,gy-H*.3]]);c.fill()}
 if(C.hills){c.fillStyle=mix('#8a8466','#0f1110',n);c.beginPath();c.moveTo(0,gy);for(let i=0;i<=24;i++)c.lineTo(i/24*W,gy-H*(.2+.07*Math.sin(i*.7)+.03*Math.sin(i*2.1)));c.lineTo(W,gy);c.fill()}
 if(o.style==='la'){const sx=W*.08,sy=gy-H*.215,adv=H*.032;c.save();c.font=`800 ${Math.max(6,H*.034)}px Helvetica,Arial,sans-serif`;c.fillStyle=n>.5?'rgba(255,255,255,.9)':'#f6f3ec';[...'HOLLYWOOD'].forEach((ch,i)=>{c.save();c.translate(sx+i*adv,sy-i*H*.004);c.scale(.9,1.35);c.fillText(ch,0,0);c.restore()});c.restore()}
 const LY=[{c0:mix(C.pal[0],hz,.55),h0:.1,h1:.24,w0:.02,w1:.045,l:.02,ls:.4,ws:.55},{c0:mix(C.pal[0],hz,.2),h0:.14,h1:.34,w0:.025,w1:.055,l:.03,ls:.5,ws:.8},{c0:C.pal[1],h0:.08,h1:.42,w0:.03,w1:.07,l:.04,ls:.55,ws:1.05}];
 const lights=['#ffd98a','#ffe7b0','#fff3d6','#ffcf7a','#d7ecff','#ffe2a0'];
 const fillWin=(x,top,bw,bh,li,litL,rr2)=>{const sz=Math.max(1.3,H*.0042*LY[li].ws),gx=sz*2.1,gyy=sz*2.5,cols=Math.max(1,Math.floor(bw*.84/gx)),rows=Math.floor(bh*.93/gyy),x0=x+(bw-cols*gx)/2+gx*.25;
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const v=rr2(),cc=rr2();const px=x0+j*gx,py=top+bh*.04+i*gyy;if(v<litL&&n>.05){c.fillStyle=lights[(cc*lights.length)|0];c.globalAlpha=.15+.85*n;c.fillRect(px,py,sz,sz*1.25);c.globalAlpha=1}else if(n<.7){c.fillStyle=rgba(cc<.5?'#d5e3f2':'#93a8c4',.18*(1-n));c.fillRect(px,py,sz,sz*1.25)}}};
 LY.forEach((L,li)=>{let x=-r()*W*.03;const col=mix(L.c0,['#141a2a','#0f1420','#090c14'][li],n),litL=L.l+L.ls*o.lit;
  while(x<W){const bw=W*(L.w0+r()*(L.w1-L.w0)),bh=H*(L.h0+r()*(L.h1-L.h0))*C.hf,top=gy-bh,rv=r();const g=c.createLinearGradient(0,top,0,gy);g.addColorStop(0,mix(col,'#ffffff',.08*(1-n)));g.addColorStop(1,col);c.fillStyle=g;c.fillRect(x,top,bw,bh+2);
   c.fillStyle=col;if(rv<.15){c.fillRect(x+bw*.15,top-bh*.08,bw*.7,bh*.08+1);c.fillRect(x+bw*.3,top-bh*.14,bw*.4,bh*.06+1)}else if(rv<.3){c.fillRect(x+bw*.6,top-bh*.1,1.5,bh*.1)}else if(rv<.4){poly(c,[[x,top],[x+bw,top-bh*.07],[x+bw,top+1],[x,top+1]]);c.fill()}else{c.fillRect(x+bw*.2,top-H*.007,bw*.3,H*.007+1)}
   c.fillStyle=`rgba(0,0,0,${.14+.07*li})`;c.fillRect(x+bw*.66,top,bw*.34,bh);
   if(n<.6&&li>0){c.fillStyle=rgba('#000000',.06);for(let k=1;k<bw/5;k++)c.fillRect(x+k*5,top,1,bh)}
   fillWin(x,top,bw,bh,li,litL,rng(hash(o.style)+Math.round(x*7)+li*1000));x+=bw+W*.0015*r()}
  if(li===1){for(const[nm,fx,fh]of C.lm){const col2=mix(C.pal[1],'#070a12',n*.9);const top=LM[nm](c,W*fx,gy,H*fh*.75,col2);if(top)tops.push(top);if(n>.3&&nm!=='opera'&&nm!=='bridge'&&nm!=='tokyotower'&&nm!=='pearl'){const r3=rng(hash(nm));c.save();c.globalAlpha=n*.9;for(let k=0;k<160;k++){const yf=r3(),px=W*fx+(r3()-.5)*H*fh*.75*.14*(1-yf*.92),py=gy-yf*H*fh*.75*.85;c.fillStyle=lights[k%6];if(r3()<o.lit*.8+.1)c.fillRect(px,py,1.4,1.8)}c.restore()}
   if(nm==='opera'&&n>.3){c.save();c.globalAlpha=n*.5;glow(c,W*fx,gy-H*.05,H*.18,'#ffd9a0',.6);c.restore()}}}
 });
 if(C.palms||C.trees){for(let i=0;i<14;i++){const px=W*(i/14+r()*.04),ph=H*(.07+r()*.08);c.fillStyle=mix(C.trees?'#2f4a2a':'#2b3324','#05070a',n);if(C.trees){c.beginPath();c.ellipse(px,gy-ph*.5,W*.03,ph*.6,0,0,TAU);c.fill()}else{c.strokeStyle=c.fillStyle;c.lineWidth=Math.max(1.5,W*.003);c.beginPath();c.moveTo(px,gy);c.quadraticCurveTo(px+W*.006,gy-ph*.6,px+W*.003,gy-ph*1.6);c.stroke();for(let k=0;k<7;k++){const an=k/7*TAU;c.beginPath();c.ellipse(px+W*.003+Math.cos(an)*W*.012,gy-ph*1.6+Math.sin(an)*H*.008+H*.004,W*.016,H*.004,an,0,TAU);c.fill()}}}}
 return CC[id]={key,cv,tops,gy}}
function drawCity(c,x,y,w,h,o,id){
 const d=DPR(),n=night(o.hour),sk=sky(o.hour),C=CITIES[o.style]||CITIES.nyc,L=cityLayer(id,Math.max(2,Math.round(w*d)),Math.max(2,Math.round(h*d)),o,n),gy=L.gy/d;
 c.drawImage(L.cv,x,y,w,h);const wy=y+gy;
 if(C.water){let g=c.createLinearGradient(0,wy,0,y+h);g.addColorStop(0,mix(mix(sk[1],'#1a3248',.5),'#050912',n*.75));g.addColorStop(1,mix('#0e2234','#020409',n));c.fillStyle=g;c.fillRect(x,wy,w,y+h-wy);
  c.save();c.beginPath();c.rect(x,wy,w,y+h-wy);c.clip();c.globalAlpha=.4;c.translate(0,wy*2);c.scale(1,-1);c.drawImage(L.cv,0,0,L.cv.width,L.gy,x,y,w,gy);c.restore();
  c.save();c.globalAlpha=.35;plane(c,tint(grayTex(81,256,128,8,4,3,.3,.8),q8(mix('#20364c','#03060c',n))),x,wy,w,y+h,o.t*w*.01,{near:.6,far:.05,zk:5,rows:40});c.restore();
  if(n>.3){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.25*n;plane(c,maskTex(83,256,128,16,6,.74,.86,3,[255,200,130]),x,wy,w,y+h,o.t*w*.015,{near:.5,far:.04,zk:5,rows:40});c.restore()}}
 else{c.fillStyle=mix('#4a4a46','#07080a',n);c.fillRect(x,wy,w,y+h-wy);if(n>.3){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<60;i++){const px=x+((i*w*.07+o.t*30*(i%2?1:-1))%w+w)%w,py=wy+(i%5)*(y+h-wy)/6+3;c.fillStyle=i%2?'rgba(255,90,70,.8)':'rgba(255,240,200,.85)';c.fillRect(px,py,3,1.6)}c.restore()}}
 c.fillStyle=mix('#4b525c','#06080c',n);c.fillRect(x,wy-1.5,w,3);if(typeof cityExtras==='function')cityExtras(c,x,y,w,h,o,gy,n,o.t);
 if(o.lit>.25&&n>.2){const r=rng(9);for(let i=0;i<46;i++){const px=x+r()*w;glow(c,px,wy-2,5,'#ffcf7a',.8*ss(.25,.5,o.lit)*n)}}
 if(Math.sin(o.t*2.6)>.55&&n>.3)for(const p of L.tops)glow(c,x+p[0]/d,y+p[1]/d,8,'#ff2a2a',.95);
}
SC.city={draw(c,w,h,I,cfg){const hour=15.4+I.p*7.6,t=I.t,C=CITIES[cfg.city];
 const info=drawSky(c,0,0,w,h*.9,hour,{t,haze:C.haze||'#ffffff',hz:C.haze?.5:.3,sx0:.05,sx1:.35,sh:.8,mx:.82,my:.15});
 skyClouds(c,0,h*.02,w,h*.5,info,t,{seed:13,cover:.62,a:.75});
 if(info.n>.4){const px=((t*22)%(w+200))-100;c.fillStyle=(t%1.4<.1)?'#ffffff':'#ff4040';c.fillRect(px,h*.13,3,3)}
 drawCity(c,0,h*.1,w,h*.9,{style:cfg.city,hour,lit:ss(.05,.95,I.p),t},'city'+(cfg._id||''));
 const v=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.4,w/2,h/2,Math.max(w,h)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=v;c.fillRect(0,0,w,h)}};

/* =================== HOTEL =================== */
const HOTELS={nyc:{city:'New York',hotel:'The Nest Midtown',area:'Midtown Manhattan'},dub:{city:'Dubai',hotel:'The Nest Downtown',area:'Downtown Dubai'},hk:{city:'Hong Kong',hotel:'The Nest Harbour',area:'Kowloon waterfront'},sha:{city:'Shanghai',hotel:'The Nest Bund',area:'The Bund'},la:{city:'Los Angeles',hotel:'The Nest Hollywood Hills',area:'Hollywood Hills'},blr:{city:'Bengaluru',hotel:'The Nest MG Road',area:'MG Road'},sin:{city:'Singapore',hotel:'The Nest Marina',area:'Marina Bay'},syd:{city:'Sydney',hotel:'The Nest Circular Quay',area:'Circular Quay'}};
const ROOMS=[{id:'king',name:'Deluxe King',v:'City view',fl:28},{id:'jr',name:'Junior Suite',v:'Skyline view',fl:36},{id:'corner',name:'Corner Suite',v:'Panoramic view',fl:44}];
SC.hotel={draw(c,w,h,I,cfg){
 const hour=19.2+I.p*4.6,t=I.t,n=night(hour);
 const wx=w*.13,wy=h*.06,ww=w*.74,wh=h*.66;
 c.save();c.beginPath();c.rect(wx,wy,ww,wh);c.clip();const info=drawSky(c,wx,wy,ww,wh*.8,hour,{t,haze:CITIES[cfg.dest].haze,mx:.75,my:.18});
 drawCity(c,wx,wy+wh*.1,ww,wh*.95,{style:cfg.dest,hour,lit:.5+.3*Math.sin(I.p*2+1),t},'hotel'+(cfg._id||''));
 // glass reflection of the room
 c.globalAlpha=.16;const rg=c.createRadialGradient(wx+ww*.85,wy+wh*.8,5,wx+ww*.85,wy+wh*.8,ww*.35);rg.addColorStop(0,'#ffcf8a');rg.addColorStop(1,'rgba(255,207,138,0)');c.fillStyle=rg;c.fillRect(wx,wy,ww,wh);c.globalAlpha=.07;c.fillStyle='#ffe2b8';c.fillRect(wx+ww*.06,wy+wh*.7,ww*.25,wh*.3);c.restore();
 const p=new Path2D();p.rect(0,0,w,h);p.rect(wx,wy,ww,wh);
 const g=c.createRadialGradient(w*.84,h*.6,10,w*.84,h*.6,w*.9);g.addColorStop(0,'#b49272');g.addColorStop(.45,'#5f4b3d');g.addColorStop(1,'#1f1814');c.fillStyle=g;c.fill(p,'evenodd');
 c.save();c.globalAlpha=.06;band(c,grayTex(91,256,256,32,2,4),0,0,w,h,0,1,1);c.restore();
 c.fillStyle='#14110f';for(const fx of[.25,.5,.75])c.fillRect(wx+ww*fx-2,wy,4,wh);c.fillRect(wx,wy+wh-4,ww,4);c.strokeStyle='#14110f';c.lineWidth=6;c.strokeRect(wx,wy,ww,wh);
 // sheer + drapes
 c.save();c.globalAlpha=.18;for(let i=0;i<22;i++){const fx=wx+ww*.82+i*ww*.009;c.fillStyle=i%2?'#ffffff':'#e8e0d4';c.fillRect(fx,wy,ww*.009,wh)}c.restore();
 for(const[cx0,dir]of[[wx-w*.1,1],[wx+ww-w*.02,-1]]){const cw=w*.13;for(let i=0;i<12;i++){const fx=cx0+i*cw/12,gg=c.createLinearGradient(fx,0,fx+cw/12,0);gg.addColorStop(0,'#2b201c');gg.addColorStop(.5,'#5c4339');gg.addColorStop(1,'#2a1f1b');c.fillStyle=gg;c.fillRect(fx,wy-h*.04,cw/12+1,h*.84)}}
 c.fillStyle='#100c0a';c.fillRect(wx-w*.12,wy-h*.05,ww+w*.24,h*.014);
 let fg=c.createLinearGradient(0,h*.78,0,h);fg.addColorStop(0,'#3a2d26');fg.addColorStop(1,'#140f0c');c.fillStyle=fg;c.fillRect(0,h*.8,w,h*.2);c.save();c.globalAlpha=.12;plane(c,grayTex(93,256,256,64,64,3),0,h*.8,w,h,0,{near:.5,far:.2});c.restore();
 // armchair left
 c.fillStyle='#6b3b33';rr(c,w*.02,h*.6,w*.2,h*.26,18);c.fill();c.fillStyle='#7e463d';rr(c,w*.04,h*.67,w*.16,h*.12,12);c.fill();c.fillStyle='rgba(0,0,0,.3)';c.fillRect(w*.04,h*.86,w*.16,h*.02);
 // desk with laptop + lamp
 const dx=w*.6,dy=h*.7;glow(c,dx+w*.3,dy-h*.12,w*.32,'#ffc27a',.55);
 let dg=c.createLinearGradient(0,dy,0,dy+h*.03);dg.addColorStop(0,'#4a3626');dg.addColorStop(1,'#2a1e16');c.fillStyle=dg;c.fillRect(dx,dy,w*.42,h*.03);c.fillStyle='#21170f';c.fillRect(dx+w*.03,dy+h*.03,w*.018,h*.2);c.fillRect(dx+w*.37,dy+h*.03,w*.018,h*.2);
 c.fillStyle='#b9a37a';c.fillRect(dx+w*.3,dy-h*.09,w*.008,h*.09);c.fillStyle='#4d3b22';rr(c,dx+w*.28,dy-h*.008,w*.05,h*.01,3);c.fill();const sg=c.createLinearGradient(0,dy-h*.17,0,dy-h*.09);sg.addColorStop(0,'#f8e7c6');sg.addColorStop(1,'#ffd89a');c.fillStyle=sg;poly(c,[[dx+w*.27,dy-h*.09],[dx+w*.345,dy-h*.09],[dx+w*.33,dy-h*.165],[dx+w*.285,dy-h*.165]]);c.fill();
 c.fillStyle='#1b1d21';poly(c,[[dx+w*.06,dy-h*.005],[dx+w*.2,dy-h*.005],[dx+w*.215,dy],[dx+w*.045,dy]]);c.fill();c.fillStyle='#24272c';poly(c,[[dx+w*.065,dy-h*.006],[dx+w*.195,dy-h*.006],[dx+w*.19,dy-h*.1],[dx+w*.07,dy-h*.1]]);c.fill();const lg=c.createLinearGradient(0,dy-h*.095,0,dy);lg.addColorStop(0,'#cfe0f2');lg.addColorStop(1,'#93aecb');c.fillStyle=lg;poly(c,[[dx+w*.072,dy-h*.012],[dx+w*.188,dy-h*.012],[dx+w*.184,dy-h*.094],[dx+w*.076,dy-h*.094]]);c.fill();glow(c,dx+w*.13,dy-h*.05,w*.08,'#bcd6ff',.2);
 c.fillStyle='#f4efe6';c.save();c.translate(dx+w*.22,dy-h*.004);c.rotate(-.05);c.fillRect(0,-h*.01,w*.06,h*.01);c.restore();
 const v=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=v;c.fillRect(0,0,w,h)}};

/* =================== SUBWAY =================== */
function subPos(cfg,fe){const L=cfg.pace,n=cfg.st.length;let k=Math.floor(fe/L),u=(fe-k*L)/L;if(k>=n-1)return{k:n-1,s:0,v:0,acc:0,u:0,dw:true,d:1,end:true};const d=Math.min(.16,24/L);if(u<d)return{k,s:0,v:0,acc:0,u,dw:true,d};
 const q=(u-d)/(1-d),A=.09,B=.12,vm=1/(1-A/2-B/2);let s,v,acc;if(q<A){s=vm*q*q/(2*A);v=q/A;acc=1-q/A*.4}else if(q<1-B){s=vm*(A/2+(q-A));v=1;acc=0}else{const r=1-q;s=1-vm*r*r/(2*B);v=r/B;acc=-1}return{k,s,v,acc,u,dw:false,d,q}}
function platPeople(c,w,oy,oh,off,k,P,cur,t,cfg){const PW=w*2.6;if(off<-PW/2-w||off>PW/2+w)return;const r=rng(hash(cfg.st[k])+k*97),n=3+Math.floor(r()*4),feet=oy+oh*.97,H=oh*.86,cx=w/2+off;
 const ppl=[];for(let i=0;i<n;i++)ppl.push({x:(r()-.5)*PW*.8,o:outfit(hash(cfg.st[k])+i*53),face:r(),board:i<2});
 const q=cur&&P.dw?P.u/P.d:cur?1.2:-1;ppl.sort((a,b)=>a.face-b.face);
 for(const p of ppl){if(p.board&&cur&&q>=.25){if(q>.62)continue;const f=ss(.25,.62,q),x=lerp(p.x,0,f);person(c,cx+x,feet,H*1.04,p.o,'side',x<0?1:-1,t*7,1);continue}
  person(c,cx+p.x,feet,H,p.o,p.face<.6?'front':'side',p.face<.8?1:-1,null,1)}
 if(cur&&q>=.08){const ex=[{d:-1,o:outfit(hash(cfg.st[k])+901)},{d:1,o:outfit(hash(cfg.st[k])+977)}];ex.forEach((e,i)=>{const tt=(q-.08-i*.07)*P.d*(cfg.pace||180);if(tt<0)return;const x=e.d*tt*w*.09;if(Math.abs(x)>PW*.6)return;person(c,cx+x,feet,H*1.03,e.o,'side',e.d,t*7+i,1)})}}
function platform(c,x,y,w,h,off,name,col,out,info,t){
 const PW=w*2.6;if(off<-PW/2-w||off>PW/2+w)return;const L=x+w/2+off-PW/2,n=info.n;
 c.save();c.beginPath();c.rect(Math.max(x,L),y,Math.min(x+w,L+PW)-Math.max(x,L),h);c.clip();
 if(out){drawSky(c,x,y,w,h*.7,info.hour,{t,sun:false});c.fillStyle=mix('#8d929a','#11151b',n);c.fillRect(L,y+h*.66,PW,h*.34);c.fillStyle=mix('#2f4f3f','#0b120e',n);c.fillRect(L,y,PW,h*.1);c.fillStyle=mix('#3c5f4c','#0e1712',n);for(let i=0;i<PW;i+=w*.22)c.fillRect(L+i,y,w*.014,h*.66);c.fillStyle=mix('#e1c13a','#6b5a18',n);c.fillRect(L,y+h*.66,PW,h*.02)}
 else{c.fillStyle='#ece5d3';c.fillRect(L,y,PW,h);c.save();c.globalAlpha=.25;band(c,grayTex(101,128,128,16,16,3),L,y,PW,h,0,1,1);c.restore();c.strokeStyle='rgba(140,128,104,.35)';c.lineWidth=1;const ts=Math.max(8,h*.04);c.beginPath();for(let i=0;i<h;i+=ts){c.moveTo(L,y+i);c.lineTo(L+PW,y+i)}for(let i=0;i<PW;i+=ts*2){c.moveTo(L+i,y);c.lineTo(L+i,y+h)}c.stroke();
  c.fillStyle=col;c.fillRect(L,y+h*.08,PW,h*.045);c.fillStyle=mix(col,'#000000',.4);c.fillRect(L,y+h*.125,PW,h*.01);for(let i=0;i<PW;i+=h*.09){c.fillStyle=mix(col,'#ffffff',.35);c.fillRect(L+i,y+h*.09,h*.025,h*.025)}
  c.fillStyle='#1c3a46';c.fillRect(L,y+h*.86,PW,h*.14);glow(c,L+PW/2,y+h*.05,PW*.4,'#fff4d6',.25)}
 const fs=Math.max(12,h*.075);c.font=`700 ${fs}px Helvetica,Arial,sans-serif`;
 for(let i=0;i<3;i++){const sx=L+PW*(.18+i*.32),sw=c.measureText(name).width+fs*1.4,sy=y+h*(out?.16:.22);c.fillStyle='#0d0d0d';c.fillRect(sx-sw/2,sy,sw,fs*1.75);c.fillStyle='#fff';c.fillRect(sx-sw/2,sy+fs*.22,sw,1.3);c.fillText(name,sx-sw/2+fs*.7,sy+fs*1.24)}
 if(!out){for(let i=w*.12;i<PW;i+=w*.34){const cg=c.createLinearGradient(L+i,0,L+i+w*.03,0);cg.addColorStop(0,'#21404f');cg.addColorStop(.3,'#3b6377');cg.addColorStop(1,'#1a313d');c.fillStyle=cg;c.fillRect(L+i,y,w*.03,h)}}
 c.restore()}
let BRUSH=null;
SC.subway={v:0,draw(c,w,h,I,cfg){
 const t=I.t,P=subPos(cfg,I.fe),hr=new Date().getHours()+new Date().getMinutes()/60,n=night(hr);
 SC.subway.v=P.v;const info={n,hour:hr};
 if(I.live){const U=I.ui,A=U.ann||(U.ann={}),L2=cfg.line==='PATH'?'PATH':cfg.line,dest=sayName(cfg.st.at(-1)),k=P.k;AUD.set('hiss',.12*P.v*P.v);AUD.set('whine',.05*P.v*(P.acc!==0?1.6:.6),300+P.v*500);
  if(P.end){if(!A.end){A.end=1;AUD.doorChime();speak(`This is ${sayName(cfg.st.at(-1))}. This is the last stop on this train. Everyone, please leave the train. Thank you for riding.`)}}
  else if(P.dw){if(!A[k+'a']){A[k+'a']=1;speak(`This is ${sayName(cfg.st[k])}.`)}if(P.u>P.d*.55&&!A[k+'c']){A[k+'c']=1;AUD.doorChime();speak('Stand clear of the closing doors, please.')}}
  else{if(!A[k+'n']&&P.q>.06){A[k+'n']=1;speak(`This is a ${dest}-bound ${L2} train. The next stop is ${sayName(cfg.st[k+1])}.`)}if(P.acc<0&&P.v<.5&&!A[k+'s']){A[k+'s']=1;AUD.squeal()}}}
 const travel=(1-P.d)*cfg.pace,vm=1/(1-.045-.06),D=Math.max(w*20,4.2*w*travel/vm),cam=P.s*D;
 if(I.live){const j=Math.floor(cam/(w*2.4));if(I.ui.j!==j){I.ui.j=j;if(P.v>.12)AUD.clack(P.v)}}
 const out0=cfg.out[P.k],out1=cfg.out[Math.min(P.k+1,cfg.st.length-1)],between=out0&&out1;
 c.fillStyle='#000';c.fillRect(0,0,w,h);c.save();
 const v=P.v,bump=v*Math.exp(-((t*1.15)%1)*9)*1.6,sway=v*(Math.sin(t*1.9)*1.4+Math.sin(t*4.3+1)*.5);c.translate(-P.acc*v*3,sway*.4+bump);c.rotate(Math.sin(t*1.3)*.0025*v);
 const oy=h*.12,oh=h*.66;
 if(between){const si=drawSky(c,0,oy,w,oh,hr,{t,sun:false});const r=rng(4);for(let lay=0;lay<3;lay++){const sp=[.06,.2,.55][lay],P2=w*4;for(let i=0;i<30;i++){const bx=((i/30*P2+r()*40-cam*sp)%P2+P2)%P2-w*.3,bw=w*(.05+r()*.08),bh=oh*[.25+r()*.25,.35+r()*.3,.5+r()*.35][lay];c.fillStyle=mix(['#a7aeb8','#8d7b6e','#6b5649'][lay],['#141820','#120e0c','#0d0a08'][lay],n);c.fillRect(bx,oy+oh-bh,bw,bh);if(n>.4){c.fillStyle='rgba(255,214,140,.75)';for(let k=0;k<8;k++)c.fillRect(bx+bw*(.1+.7*r()),oy+oh-bh*(.15+.75*r()),3,4)}else{c.fillStyle='rgba(255,255,255,.12)';for(let k=0;k<6;k++)c.fillRect(bx+bw*(.1+.7*r()),oy+oh-bh*(.15+.75*r()),bw*.12,bh*.06)}}}
  c.fillStyle=mix('#5d636b','#15181d',n);const per=w*.2;for(let i=-1;i<w/per+2;i++){const bx=i*per-((cam%per)+per)%per;c.fillRect(bx,oy+oh*.68,w*.018+v*w*.04,oh*.32)}c.fillRect(0,oy+oh*.8,w,oh*.05)}
 else{const g=c.createLinearGradient(0,oy,0,oy+oh);g.addColorStop(0,'#0f0f0f');g.addColorStop(.45,'#211f1c');g.addColorStop(1,'#0b0b0b');c.fillStyle=g;c.fillRect(0,oy,w,oh);
  c.save();c.globalAlpha=.12;band(c,grayTex(111,512,64,64,2,4),0,oy+oh*.2,w,oh*.6,cam*.98,1,1.5);c.restore();
  const sp=w*.75,len=Math.max(4,v*w*.35);for(let i=-1;i<w/sp+2;i++){const xx=i*sp-((cam%sp)+sp)%sp;glow(c,xx,oy+oh*.3,w*.06,'#ffd27a',.35);c.fillStyle='#ffe2a6';c.fillRect(xx-len/2,oy+oh*.295,len,3)}
  const sp2=w*1.9;for(let i=-1;i<w/sp2+2;i++){const xx=i*sp2-((cam*1.0%sp2)+sp2)%sp2;c.fillStyle='rgba(60,200,90,.8)';c.fillRect(xx,oy+oh*.55,Math.max(3,v*w*.08),4);glow(c,xx,oy+oh*.55,20,'#3cc85a',.4)}}
 platform(c,0,oy,w,oh,-cam,cfg.st[P.k],cfg.c,out0,info,t);if(P.k<cfg.st.length-1)platform(c,0,oy,w,oh,D-cam,cfg.st[P.k+1],cfg.c,out1,info,t);
 platPeople(c,w,oy,oh,-cam,P.k,P,true,t,cfg);if(P.k<cfg.st.length-1)platPeople(c,w,oy,oh,D-cam,P.k+1,P,false,t,cfg);
 // window reflections (tunnel only)
 const win=[[w*.035,h*.25,w*.25,h*.31],[w*.715,h*.25,w*.25,h*.31]],dx=w*.37,dw=w*.26,dy=h*.15,dh=h*.77;
 const atPlat=Math.abs(cam)<w*1.6||Math.abs(D-cam)<w*1.6;
 if(!between&&!atPlat){for(const a of win){c.save();c.beginPath();c.rect(...a);c.clip();c.fillStyle='rgba(200,210,220,.14)';c.fillRect(a[0],a[1],a[2],a[3]);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(a[0],a[1]+a[3]*.06,a[2],a[3]*.05);c.fillStyle='rgba(120,140,170,.18)';c.fillRect(a[0],a[1]+a[3]*.62,a[2],a[3]*.38);c.restore()}}
 // interior wall
 const wall=new Path2D();wall.rect(0,0,w,h);win.forEach(a=>wall.roundRect?wall.roundRect(a[0],a[1],a[2],a[3],16):wall.rect(...a));wall.rect(dx,dy,dw,dh);
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e9ecef');g.addColorStop(.55,'#cdd2d7');g.addColorStop(1,'#aeb4ba');c.fillStyle=g;c.fill(wall,'evenodd');
 if(!BRUSH)BRUSH=grayTex(121,256,256,128,2,3);c.save();c.clip(wall,'evenodd');c.globalAlpha=.05;c.globalCompositeOperation='multiply';band(c,BRUSH,0,0,w,h,0,1,1);c.restore();
 win.forEach(a=>{c.lineWidth=7;c.strokeStyle='#2a2d31';rr(c,a[0],a[1],a[2],a[3],16);c.stroke();c.lineWidth=2;c.strokeStyle='#9da4ab';rr(c,a[0]-5,a[1]-5,a[2]+10,a[3]+10,20);c.stroke()});
 // door leaves
 const o=P.dw?clamp(Math.min(P.u/(P.d*.12),(P.d-P.u)/(P.d*.12),P.end?1:9)):0,lw=dw/2;
 c.save();c.beginPath();c.rect(dx,dy,dw,dh);c.clip();
 [dx-o*lw*.94,dx+lw+o*lw*.94].forEach((lx,i)=>{const lp=new Path2D();lp.rect(lx,dy,lw,dh);lp.roundRect?lp.roundRect(lx+lw*.18,dy+dh*.1,lw*.64,dh*.42,12):lp.rect(lx+lw*.18,dy+dh*.1,lw*.64,dh*.42);const dg=c.createLinearGradient(lx,0,lx+lw,0);dg.addColorStop(0,'#a2a9b0');dg.addColorStop(.5,'#d7dbdf');dg.addColorStop(1,'#9aa1a8');c.fillStyle=dg;c.fill(lp,'evenodd');c.save();c.clip(lp,'evenodd');c.globalAlpha=.06;c.globalCompositeOperation='multiply';band(c,BRUSH,lx,dy,lw,dh,0,1,1);c.restore();c.fillStyle='#161616';c.fillRect(i?lx:lx+lw-5,dy,5,dh);c.strokeStyle='#26292d';c.lineWidth=4;rr(c,lx+lw*.18,dy+dh*.1,lw*.64,dh*.42,12);c.stroke();c.fillStyle='#d3402f';c.fillRect(lx+lw*.3,dy+dh*.58,lw*.4,dh*.025)});
 c.restore();c.lineWidth=5;c.strokeStyle='#868d94';c.strokeRect(dx,dy,dw,dh);c.fillStyle='#e8bd25';c.fillRect(dx,dy+dh-5,dw,5);
 // strip map over door
 c.fillStyle='#f6f6f4';c.fillRect(dx,dy-h*.06,dw,h*.05);c.strokeStyle=cfg.c;c.lineWidth=3;c.beginPath();c.moveTo(dx+dw*.05,dy-h*.035);c.lineTo(dx+dw*.95,dy-h*.035);c.stroke();const ns=cfg.st.length;for(let i=0;i<ns;i++){const px=dx+dw*(.05+.9*i/Math.max(1,ns-1));c.fillStyle=i<P.k?'#bbb':i===P.k?'#ff3b2f':'#fff';c.beginPath();circ(c,px,dy-h*.035,Math.max(2,h*.006));c.fill();c.strokeStyle='#333';c.lineWidth=1;c.stroke()}
 // ads
 const ads=[['Focusnest','Study anywhere you want to be.','#13707f'],['Citenest','Your sources, cited in one click.','#2f6db5'],['Tasknest','Plan the week. Then do it.','#2b7a4b'],['Slatenest','Sketch it. Solve it.','#b4435e']];const ay=h*.075,ah=h*.13,aw=w*.24;
 [[w*.03,0],[w*.73,1]].forEach(([axx,i])=>{const A=ads[(i+P.k+((I.ui&&I.ui.ad)||0))%4];c.fillStyle='#fbfbfa';c.fillRect(axx,ay,aw,ah);c.fillStyle=A[2];c.fillRect(axx,ay,aw*.04,ah);c.fillStyle='#111';c.font=`400 ${Math.max(12,ah*.3)}px 'Instrument Serif',Georgia,serif`;c.fillText(A[0],axx+aw*.08,ay+ah*.44);c.font=`${Math.max(9,ah*.14)}px 'Schibsted Grotesk',sans-serif`;c.fillStyle='#555';c.fillText(A[1],axx+aw*.08,ay+ah*.74);c.strokeStyle='#c9ccd0';c.lineWidth=2;c.strokeRect(axx,ay,aw,ah)});
 // ceiling
 g=c.createLinearGradient(0,0,0,h*.06);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d4d8dc');c.fillStyle=g;c.fillRect(0,0,w,h*.06);c.fillStyle='#fffef6';c.fillRect(w*.05,h*.01,w*.9,h*.025);glow(c,w*.5,h*.02,w*.7,'#ffffff',.22);
 // benches
 for(const[bx,bw]of[[0,w*.34],[w*.66,w*.34]]){const by=h*.62;g=c.createLinearGradient(0,by,0,by+h*.18);g.addColorStop(0,'#9db0c2');g.addColorStop(.5,'#6f8599');g.addColorStop(1,'#4c5f71');c.fillStyle=g;rr(c,bx+4,by,bw-8,h*.1,12);c.fill();g=c.createLinearGradient(0,by+h*.1,0,by+h*.17);g.addColorStop(0,'#7f95a9');g.addColorStop(1,'#4a5c6d');c.fillStyle=g;rr(c,bx+4,by+h*.1,bw-8,h*.065,10);c.fill();c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=2;for(let i=1;i<4;i++){c.beginPath();c.moveTo(bx+bw*i/4,by+5);c.lineTo(bx+bw*i/4,by+h*.16);c.stroke()}c.fillStyle='rgba(255,255,255,.25)';c.fillRect(bx+10,by+3,bw-20,2);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(bx+10,by+h*.17,bw-20,h*.02)}
 {const rr2=rng(hash(cfg.st[P.k])+P.k*13);const slots=[w*.06,w*.15,w*.24,w*.76,w*.85,w*.94];slots.forEach((sx,i)=>{if(rr2()<.38)seated(c,sx,h*.9,h*.6,outfit(hash(cfg.line)+P.k*31+i*7))})}
 g=c.createLinearGradient(0,h*.84,0,h);g.addColorStop(0,'#8a8f94');g.addColorStop(1,'#5c6166');c.fillStyle=g;c.fillRect(0,h*.84,w,h*.16);c.save();c.globalAlpha=.08;plane(c,grayTex(131,128,128,16,16,2),0,h*.84,w,h,0,{near:.4,far:.3,rows:20});c.restore();
 // poles + handrail
 g=c.createLinearGradient(0,h*.04,0,h*.05);c.fillStyle='#b9bec3';c.fillRect(0,h*.07,w,h*.008);
 [dx-w*.022,dx+dw+w*.01,w*.5].forEach((px,i)=>{if(i===2&&o>0)return;const pg=c.createLinearGradient(px,0,px+w*.012,0);pg.addColorStop(0,'#7c8287');pg.addColorStop(.35,'#fbfcfd');pg.addColorStop(.6,'#c9ced2');pg.addColorStop(1,'#62686d');c.fillStyle=pg;c.fillRect(px,h*.07,w*.012,h*.8)});
 c.restore()}};

/* =================== WINDOW =================== */
const WP={};
function wparts(w,h,t){if(WP.w!==w||WP.h!==h){const r=rng(77);WP.w=w;WP.h=h;WP.rain=Array.from({length:320},()=>({x:r()*w,y:r()*h,l:10+r()*18,s:600+r()*500,a:.15+r()*.3}));WP.snow=Array.from({length:260},()=>({x:r()*w,y:r()*h,r:.6+r()*2.6,s:18+r()*45,p:r()*6}));WP.drops=Array.from({length:90},()=>({x:r()*w,y:r()*h,r:1.2+r()*3.8,v:0}));WP.lt=t}const dt=Math.min(.1,Math.max(0,t-WP.lt));WP.lt=t;return dt}
SC.window={draw(c,w,h,I,cfg){
 const t=I.t,wx=cfg.weather,H0={morning:8.2,afternoon:13.5,evening:16.7,night:21}[cfg.tod],hour=H0+I.p*1.2;
 const ov={sunny:0,cloudy:.5,rainy:.78,snowy:.62,storm:.94,foggy:.7}[wx];const flash=wx==='storm'&&((t%8.3)<.12||((t+.3)%8.3)<.06);if(I.live){const U=I.ui,fi=Math.floor(t/8.3);if(wx==='storm'&&(t%8.3)<.15&&U.fl!==fi){U.fl=fi;AUD.thunder(.3+Math.random()*.7)}if((wx==='rainy'||wx==='storm')&&Math.random()<.45)AUD.burst('white','bandpass',3500+Math.random()*4500,.03,.025+Math.random()*.045,.002,2)}
 const W=Math.min(w*.62,(h*.7)/.82),H=W*.82,x=(w-W)/2,F=W*.04,y=Math.max(F*2,(h-H)/2-F*2);const dt=wparts(W,H,t);
 c.save();c.beginPath();c.rect(x,y,W,H);c.clip();
 const info=drawSky(c,x,y,W,H*.75,hour,{t,ov,sx0:.55,sx1:.95,mx:.75,my:.2});const n=info.n;
 if(ov>.2||wx==='sunny')skyClouds(c,x,y,W,y+H*.55,info,t,{seed:wx==='sunny'?17:29,cover:wx==='sunny'?.72:wx==='cloudy'?.45:.32,a:wx==='sunny'?.8:1});
 const snowy=wx==='snowy',hz=y+H*.58;
 for(let Lr=0;Lr<2;Lr++){c.fillStyle=mix(mix(Lr?'#3e5040':'#788893',info.bot,Lr?.3:.55),'#0b0e12',n*.85);c.beginPath();c.moveTo(x,hz+H*.04*Lr);for(let i=0;i<=30;i++)c.lineTo(x+i/30*W,hz-H*(.03+.05*Math.abs(Math.sin(i*1.3+Lr*2)))+H*.04*Lr);c.lineTo(x+W,y+H);c.lineTo(x,y+H);c.fill()}
 const hr=rng(9);for(let i=0;i<5;i++){const hx2=x+W*(.02+i*.21+hr()*.04),hw=W*(.14+hr()*.04),hh=H*(.12+hr()*.05),hb=hz+H*.18;const wc=mix(['#c9b8a2','#9fb0bd','#d8cdbb','#b98f7a','#e2ddd2'][i],'#121418',n*.85);const wg=c.createLinearGradient(hx2,0,hx2+hw,0);wg.addColorStop(0,wc);wg.addColorStop(1,mix(wc,'#000000',.2));c.fillStyle=wg;c.fillRect(hx2,hb-hh,hw,hh);
  c.fillStyle=snowy?mix('#f4f6fa','#3a4150',n*.7):mix('#4b4440','#0d0e10',n*.8);poly(c,[[hx2-hw*.08,hb-hh],[hx2+hw/2,hb-hh-hh*.55],[hx2+hw*1.08,hb-hh]]);c.fill();c.fillStyle=rgba('#000000',.15);poly(c,[[hx2+hw/2,hb-hh-hh*.55],[hx2+hw*1.08,hb-hh],[hx2+hw*.6,hb-hh]]);c.fill();
  for(let k=0;k<3;k++){const lit=n>.3&&hr()<.7;c.fillStyle=lit?'#ffd58a':mix('#6d7f92','#1b2028',n);c.fillRect(hx2+hw*(.12+k*.3),hb-hh*.72,hw*.18,hh*.3);if(lit)glow(c,hx2+hw*(.21+k*.3),hb-hh*.57,hw*.25,'#ffc36a',.25)}c.fillStyle=mix('#5a3d2e','#111',n);c.fillRect(hx2+hw*.42,hb-hh*.38,hw*.16,hh*.38)}
 const gy=hz+H*.18,gg=c.createLinearGradient(0,gy,0,y+H);gg.addColorStop(0,snowy?mix('#eef2f7','#3a4252',n*.7):mix('#7a8a5f','#12160f',n*.85));gg.addColorStop(1,snowy?mix('#d4dbe5','#262c38',n*.7):mix('#56653f','#0b0e09',n*.85));c.fillStyle=gg;c.fillRect(x,gy,W,y+H-gy);
 c.save();c.globalAlpha=.35;plane(c,tint(grayTex(141,256,256,16,16,5),q8(snowy?'#c8d2e0':'#4c5a35')),x,gy,W,y+H,0,{near:.8,far:.1});c.restore();
 const tr=rng(14);for(let i=0;i<4;i++){const tx=x+W*(.08+i*.28+tr()*.08),ty=gy+H*.05,th=H*(.34+tr()*.1);for(let k=0;k<6;k++){const yy=ty-th+k*th*.15,ww2=W*(.022+k*.016);const tg=c.createLinearGradient(tx-ww2,0,tx+ww2,0);tg.addColorStop(0,mix('#3a5c42','#070a08',n*.85));tg.addColorStop(1,mix('#1c3324','#050705',n*.85));c.fillStyle=tg;c.beginPath();c.moveTo(tx,yy-th*.1);c.quadraticCurveTo(tx-ww2*.5,yy+th*.05,tx-ww2,yy+th*.17);c.lineTo(tx+ww2,yy+th*.17);c.quadraticCurveTo(tx+ww2*.5,yy+th*.05,tx,yy-th*.1);c.fill();if(snowy){c.fillStyle=mix('#f4f6fa','#3a4150',n*.7);c.beginPath();c.moveTo(tx,yy-th*.1);c.quadraticCurveTo(tx-ww2*.3,yy,tx-ww2*.6,yy+th*.08);c.lineTo(tx+ww2*.5,yy+th*.06);c.fill()}}c.fillStyle='#3a2a20';c.fillRect(tx-2,ty+th*.07,4,H*.05)}
 if(wx==='foggy'){const fc=mix('#d9dde3','#2a2f38',n);const fg=c.createLinearGradient(0,y,0,y+H);fg.addColorStop(0,rgba(fc,.25));fg.addColorStop(.55,rgba(fc,.8));fg.addColorStop(1,rgba(fc,.55));c.fillStyle=fg;c.fillRect(x,y,W,H);c.globalAlpha=.5;band(c,tint(cloudTex(151,.4,512,128,4,1),q8(fc)),x,hz-H*.2,W,H*.4,t*W*.01,1,2);c.globalAlpha=1}
 if(wx==='rainy'||wx==='storm'){c.lineWidth=1;for(const d of WP.rain){d.y+=d.s*dt;d.x-=d.s*dt*.1;if(d.y>H){d.y=-20;d.x=Math.random()*W*1.1}if(d.x<0)d.x+=W;c.strokeStyle=rgba(mix('#e6ecf3','#7d8aa0',n),d.a);c.beginPath();c.moveTo(x+d.x,y+d.y);c.lineTo(x+d.x-d.l*.1,y+d.y+d.l);c.stroke()}}
 if(snowy){for(const f of WP.snow){f.y+=f.s*dt;f.x+=Math.sin(t*.8+f.p)*12*dt;if(f.y>H){f.y=-5;f.x=Math.random()*W}c.fillStyle=`rgba(255,255,255,${.5+f.r/6})`;c.beginPath();circ(c,x+f.x,y+f.y,f.r);c.fill()}const sh=H*(.02+.06*I.p);const sg=c.createLinearGradient(0,y+H-sh*1.5,0,y+H);sg.addColorStop(0,'#ffffff');sg.addColorStop(1,'#d9e1ec');c.fillStyle=sg;c.beginPath();c.moveTo(x,y+H);c.lineTo(x,y+H-sh*1.2);for(let i=0;i<=10;i++)c.quadraticCurveTo(x+(i-.5)*W/10,y+H-sh*(1.3+.3*Math.sin(i*2)),x+i*W/10,y+H-sh*(1+.2*Math.sin(i*1.3)));c.lineTo(x+W,y+H);c.fill()}
 if(wx==='rainy'||wx==='storm'){for(const d of WP.drops){if(d.v>0){d.y+=d.v*dt;if(d.y>H+10){d.y=Math.random()*H*.6;d.x=Math.random()*W;d.v=0}}else if(Math.random()<.002)d.v=60+Math.random()*120;const ddx=x+d.x,ddy=y+d.y;const dg=c.createRadialGradient(ddx-d.r*.3,ddy-d.r*.3,0,ddx,ddy,d.r);dg.addColorStop(0,'rgba(255,255,255,.35)');dg.addColorStop(.7,'rgba(255,255,255,.06)');dg.addColorStop(1,'rgba(0,0,0,.25)');c.fillStyle=dg;c.beginPath();circ(c,ddx,ddy,d.r);c.fill();if(d.v>0){c.fillStyle='rgba(255,255,255,.07)';c.fillRect(ddx-d.r*.3,ddy-36,d.r*.6,36)}}}
 if(flash){c.fillStyle='rgba(230,236,255,.6)';c.fillRect(x,y,W,H)}
 const cond=c.createLinearGradient(0,y+H*.7,0,y+H);cond.addColorStop(0,'rgba(255,255,255,0)');cond.addColorStop(1,`rgba(255,255,255,${wx==='sunny'?.03:.12})`);c.fillStyle=cond;c.fillRect(x,y,W,H);
 c.restore();
 const lumen=clamp((1-n)*(1-ov*.45)+(flash?.4:0));const p=new Path2D();p.rect(0,0,w,h);p.rect(x,y,W,H);
 const wg=c.createLinearGradient(0,0,w,h);wg.addColorStop(0,mix('#3b342d','#ece2d1',lumen));wg.addColorStop(1,mix('#1e1a16','#c9bca6',lumen));c.fillStyle=wg;c.fill(p,'evenodd');
 if(n>.5)glow(c,w*.08,h*.55,w*.55,'#ffbf73',.32);
 if(wx==='sunny'&&n<.5){c.fillStyle=`rgba(255,238,200,${.18*(1-n)})`;poly(c,[[x+W+F*2,y+H*.3],[Math.min(w,x+W+W*.45),y+H*.55],[Math.min(w,x+W+W*.45),h*.98],[x+W+F*2,y+H+F*3]]);c.fill()}
 const fc=mix('#6d6a64','#f6f3ec',lumen*.85+.15),fs=mix('#47443f','#d4cfc4',lumen*.85+.15);
 const fp=new Path2D();fp.rect(x-F,y-F,W+F*2,H+F*2);fp.rect(x,y,W,H);c.fillStyle=fc;c.fill(fp,'evenodd');c.fillStyle=fs;c.fillRect(x-F,y+H,W+F*2,F);c.fillStyle='rgba(0,0,0,.1)';c.fillRect(x-F,y-F,F*.3,H+F*2);
 c.fillStyle=fc;c.fillRect(x+W/2-F*.3,y,F*.6,H);c.fillRect(x,y+H/2-F*.45,W,F*.9);c.fillStyle=fs;c.fillRect(x,y+H/2+F*.25,W,F*.2);c.fillStyle='rgba(0,0,0,.14)';c.fillRect(x,y,W,F*.25);
 const sy=y+H+F;c.fillStyle=fc;c.fillRect(x-F*2,sy,W+F*4,F*.9);c.fillStyle=fs;c.fillRect(x-F*2,sy+F*.9,W+F*4,F*.5);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x-F*1.6,sy+F*1.4,W+F*3.2,F*.6);
 const px=x+W*.12,pb=sy;const pg=c.createLinearGradient(px-F*1.4,0,px+F*1.4,0);pg.addColorStop(0,mix('#5a2d1e','#c46a44',lumen));pg.addColorStop(1,mix('#3a1d12','#8c4529',lumen));c.fillStyle=pg;poly(c,[[px-F*1.4,pb-F*2.6],[px+F*1.4,pb-F*2.6],[px+F*1.05,pb],[px-F*1.05,pb]]);c.fill();c.fillStyle=mix('#41230f','#9c4c2f',lumen);c.fillRect(px-F*1.5,pb-F*2.9,F*3,F*.5);
 for(let k=0;k<9;k++){const a=-Math.PI/2+(k-4)*.28;c.save();c.translate(px,pb-F*2.8);c.rotate(a);const lg=c.createLinearGradient(0,-F*.4,0,F*.4);lg.addColorStop(0,mix('#2f5a2c','#6fae5a',lumen));lg.addColorStop(1,mix('#163018','#3f7a3a',lumen));c.fillStyle=lg;c.beginPath();c.ellipse(F*1.7,0,F*1.8,F*.42,0,0,TAU);c.fill();c.restore()}
 const mx=x+W*.84,mb=sy,mw=F*2.1,mh=F*2.2;const mg=c.createLinearGradient(mx-mw/2,0,mx+mw/2,0);mg.addColorStop(0,mix('#6a6a6a','#ffffff',lumen));mg.addColorStop(1,mix('#3d3d3d','#cfcbc3',lumen));c.fillStyle=mg;rr(c,mx-mw/2,mb-mh,mw,mh,F*.3);c.fill();c.strokeStyle=mix('#5a5a5a','#e7e3dc',lumen);c.lineWidth=F*.35;c.beginPath();c.arc(mx+mw/2,mb-mh*.55,mh*.25,-1.3,1.3);c.stroke();
 c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=F*.25;for(let k=0;k<2;k++){c.beginPath();const sx=mx-mw*.15+k*mw*.3;c.moveTo(sx,mb-mh-2);c.bezierCurveTo(sx+Math.sin(t*1.2+k)*F,mb-mh-F*1.5,sx-Math.sin(t+k)*F,mb-mh-F*2.5,sx+Math.sin(t*.8+k)*F*.6,mb-mh-F*3.6);c.stroke()}
 c.fillStyle=rgba('#ffffff',.06+.06*lumen);for(let i=0;i<8;i++)c.fillRect(x+W+F*1.2+i*F*.5,y-F*2,F*.35,H+F*3.5);
 if(flash){c.fillStyle='rgba(220,230,255,.14)';c.fillRect(0,0,w,h)}
 const v=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.4,w/2,h/2,Math.max(w,h)*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');c.fillStyle=v;c.fillRect(0,0,w,h)}};

/* =================== BEACH =================== */
const BEACHES={
 cape:{name:'Cape May, NJ',far:'#2c5d68',mid:'#3f7a80',near:'#7aa9a2',sand:'#dcc8a2',umb:['#c8352f','#f4f1ea'],hz:'#e7eef0',fence:1,light:1,sky:.12},
 malibu:{name:'Malibu, CA',far:'#143f6e',mid:'#24639a',near:'#5aa6c6',sand:'#e3cfa5',umb:['#e8a23a','#fbf6ea'],hz:'#f6e2c4',hills:1,pier:1,tower:1},
 maui:{name:'Maui, HI',far:'#0f4f88',mid:'#1584b5',near:'#39c7cf',sand:'#eadcbc',umb:['#1d7a67','#f4f1ea'],hz:'#eaf4f6',volcano:1,palms:1,rocks:1},
 amalfi:{name:'Amalfi Coast, Italy',far:'#0c3e73',mid:'#1663a3',near:'#3d97c4',sand:'#a9a197',umb:['#f2a71a','#1c5fa6'],hz:'#f0e6d6',cliff:1,lido:1,pebbles:1}
};
SC.beach={draw(c,w,h,I,cfg){
 const B=BEACHES[cfg.beach]||BEACHES.maui,t=I.t,hour=9.4+I.p*7.6,hy=h*.43;
 const info=drawSky(c,0,0,w,hy,hour,{t,haze:B.hz,hz:.45,sx0:.12,sx1:.92,sh:.85,ov:B.sky||0});const n=info.n,gd=info.gd;
 skyClouds(c,0,0,w,hy,info,t,{seed:B.volcano?37:B.cliff?43:B.fence?47:53,cover:B.fence?.5:.66,a:.85});
 // background land
 if(B.volcano){const vg=c.createLinearGradient(0,hy-h*.2,0,hy);vg.addColorStop(0,mix('#5d7a6a',info.haze,.35));vg.addColorStop(1,mix('#3f5e4c',info.haze,.5));c.fillStyle=vg;c.beginPath();c.moveTo(-10,hy);c.bezierCurveTo(w*.05,hy-h*.14,w*.18,hy-h*.2,w*.3,hy-h*.12);c.bezierCurveTo(w*.38,hy-h*.07,w*.46,hy-h*.03,w*.55,hy);c.fill();c.fillStyle=mix('#6f8f8a',info.haze,.55);c.beginPath();c.ellipse(w*.78,hy,w*.06,h*.012,0,Math.PI,0);c.fill()}
 if(B.hills){c.fillStyle=mix('#8b7b5a',info.haze,.45);c.beginPath();c.moveTo(-10,hy);for(let i=0;i<=20;i++)c.lineTo(i/20*w*.7,hy-h*(.05+.05*Math.sin(i*.6)+.02*Math.sin(i*1.9))*(1-i/24));c.lineTo(w*.7,hy);c.fill()}
 if(B.light){const lx=w*.86,lh=h*.16;c.fillStyle=mix('#6d7b6a',info.haze,.5);c.fillRect(w*.7,hy-h*.012,w*.3,h*.012);c.fillStyle=mix('#f5efe4',info.haze,.25);poly(c,[[lx-w*.008,hy-h*.01],[lx+w*.008,hy-h*.01],[lx+w*.005,hy-lh],[lx-w*.005,hy-lh]]);c.fill();c.fillStyle=mix('#b03a2e',info.haze,.25);c.fillRect(lx-w*.007,hy-lh-h*.02,w*.014,h*.02);if(n>.3||((t%6)<.6))glow(c,lx,hy-lh-h*.012,w*.04,'#fff2c0',.8)}
 if(B.cliff){const cg=c.createLinearGradient(0,hy-h*.3,w*.4,hy+h*.25);cg.addColorStop(0,mix('#9c8868',info.haze,.1));cg.addColorStop(1,mix('#5e5040',info.haze,.05));c.fillStyle=cg;c.beginPath();c.moveTo(-10,h*.74);c.lineTo(-10,hy-h*.3);c.bezierCurveTo(w*.1,hy-h*.33,w*.22,hy-h*.2,w*.28,hy-h*.04);c.lineTo(w*.33,hy+h*.08);c.lineTo(w*.2,h*.7);c.fill();
  const cr=rng(4);for(let i=0;i<60;i++){const bx=w*(.005+cr()*.24),by=hy-h*(.28-cr()*.3)+(bx/w)*h*.3,bw=w*(.012+cr()*.014),bh=h*(.012+cr()*.012);if(by<hy-h*.3+(bx/w)*h*.6)continue;const col=['#f3e5c8','#efb59e','#f7d47e','#fbf7ef','#e9a77c','#d9c2a0'][i%6];c.fillStyle=mix(col,info.haze,.1);c.fillRect(bx,by,bw,bh);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(bx+bw*.2,by+bh*.35,bw*.15,bh*.3);c.fillRect(bx+bw*.6,by+bh*.35,bw*.15,bh*.3);c.fillStyle=mix('#b65a3c',info.haze,.1);c.fillRect(bx-1,by-bh*.12,bw+2,bh*.14)}
  c.fillStyle=mix('#2f4a2a',info.haze,.1);for(let i=0;i<30;i++){c.beginPath();c.ellipse(w*cr()*.26,hy-h*(.3-cr()*.32)+cr()*h*.1,w*.01,h*.006,0,0,TAU);c.fill()}}
 // sea
 const shore=h*.635,sy=shore,P=9.5,sets=[0,.5].map((o,k)=>({ph:((t/P)+o)%1,k,run:h*(.075+.035*k)}));
 let g=c.createLinearGradient(0,hy,0,sy);g.addColorStop(0,mix(B.far,info.haze,.25));g.addColorStop(.25,B.far);g.addColorStop(.7,B.mid);g.addColorStop(1,B.near);c.fillStyle=g;c.fillRect(0,hy,w,sy-hy+2);
 c.save();c.beginPath();c.rect(0,hy,w,sy-hy);c.clip();
 const wr=rng(19);for(let k=1;k<46;k++){const q=Math.pow(k/46,1.7),yy=hy+(sy-hy)*q,amp=.6+q*7,ph=wr()*9,fq=.006/(.15+q),sp=t*(.3+q*.9);
  c.beginPath();for(let x=0;x<=w;x+=8){const yv=yy+Math.sin(x*fq+ph+sp)*amp*.35+Math.sin(x*fq*2.7+ph*2-sp*1.3)*amp*.18;x?c.lineTo(x,yv):c.moveTo(x,yv)}
  c.strokeStyle=rgba(mix(B.mid,'#000000',.35),.18+q*.12);c.lineWidth=.6+q*3;c.stroke();c.translate(0,-(.5+q*2));c.strokeStyle=rgba(mix(info.bot,'#ffffff',.4),.05+q*.12);c.lineWidth=.4+q*1.6;c.stroke();c.setTransform(c.getTransform().a,0,0,c.getTransform().d,0,0)}
 c.restore();c.save();c.beginPath();c.rect(0,hy,w,sy-hy);c.clip();
 const sx=info.sun[0],gcol=mix('#fff8e6','#ffcf8a',gd);c.globalCompositeOperation='lighter';const gr2=rng(23);
 for(let i=0;i<140;i++){const q=Math.pow(gr2(),1.4),yy=hy+(sy-hy)*q,spread=w*(.03+q*.3),xx=sx+(gr2()-.5)*2*spread*(.4+gr2()*.6),tw=Math.max(0,Math.sin(t*(2+gr2()*3)+i*1.7));if(tw<.2)continue;c.fillStyle=rgba(gcol,.55*tw*(1-n));c.beginPath();c.ellipse(xx,yy,(1.5+q*9)*tw,.6+q*1.4,0,0,TAU);c.fill()}
 const sg=c.createLinearGradient(0,hy,0,sy);sg.addColorStop(0,rgba(gcol,.14*(1-n)));sg.addColorStop(1,rgba(gcol,0));c.fillStyle=sg;c.beginPath();c.moveTo(sx-w*.02,hy);c.lineTo(sx+w*.02,hy);c.lineTo(sx+w*.16,sy);c.lineTo(sx-w*.16,sy);c.filter='none';c.fill();c.restore();
 const hz2=c.createLinearGradient(0,hy-2,0,hy+h*.03);hz2.addColorStop(0,rgba(info.haze,.7));hz2.addColorStop(1,rgba(info.haze,0));c.fillStyle=hz2;c.fillRect(0,hy-2,w,h*.03);
 // boats
 const bt=(w*.5+t*3)%(w*1.2)-w*.1;c.fillStyle=mix('#fbf8f2',info.haze,.2);poly(c,[[bt,hy-h*.003],[bt+w*.01,hy-h*.05],[bt+w*.016,hy-h*.004]]);c.fill();c.fillStyle=mix('#f2efe7',info.haze,.3);poly(c,[[bt-w*.004,hy-h*.004],[bt+w*.003,hy-h*.032],[bt+w*.008,hy-h*.004]]);c.fill();c.fillStyle='#3a3a3a';c.fillRect(bt-w*.008,hy-h*.003,w*.03,h*.005);
 if(B.lido){for(let i=0;i<4;i++){const bx=w*(.38+i*.12),by=hy+h*(.04+i*.012);c.fillStyle='#f6f3ec';poly(c,[[bx,by],[bx+w*.04,by],[bx+w*.035,by+h*.008],[bx+w*.004,by+h*.008]]);c.fill();c.fillStyle='rgba(0,0,0,.2)';c.fillRect(bx+w*.004,by+h*.008,w*.031,h*.003)}}
 if(B.pier){const px0=w*.55,py=hy+h*.012;c.fillStyle=mix('#5b4a3a',info.haze,.35);c.fillRect(px0,py-h*.008,w*.45,h*.007);for(let i=0;i<28;i++)c.fillRect(px0+i*w*.016,py,w*.0025,h*.02*(1+i/28));c.fillRect(px0+w*.38,py-h*.03,w*.05,h*.022)}
 // breaking waves
 for(const S2 of sets){const ph=S2.ph;if(ph<.4){const q=ph/.4,yy=lerp(hy+(sy-hy)*.4,sy-h*.012,q*q),th=1.5+q*q*h*.02;c.save();c.beginPath();for(let x=0;x<=w;x+=6){const yv=yy+Math.sin(x*.01+S2.k*3+t*.3)*th*.25;x?c.lineTo(x,yv):c.moveTo(x,yv)}c.lineCap='round';const face=c.createLinearGradient(0,yy-th,0,yy+th*1.2);face.addColorStop(0,rgba(mix(B.near,'#ffffff',.25),.0));face.addColorStop(.4,rgba(mix(B.mid,'#0a2a3a',.25),.55*q));face.addColorStop(1,rgba(B.near,0));c.strokeStyle=face;c.lineWidth=th*2.4;c.stroke();c.strokeStyle=rgba('#ffffff',(.25+.6*q*q)*(q>.85?1:.8));c.lineWidth=Math.max(1,th*.5);c.translate(0,-th*.6);c.stroke();c.restore()}
  if(ph>.36&&ph<.62){const q=(ph-.36)/.26,yy=sy-h*.012,th=h*(.006+.03*Math.sin(Math.min(1,q*1.6)*Math.PI*.5))*(1-q*.6);c.save();c.globalAlpha=.9*(1-q*.5);band(c,maskTex(211+S2.k,1024,96,20,3,.3,.55),0,yy-th,w,th*2.2,t*6+S2.k*300,1,3);c.restore();glow(c,w*.5,yy,w*.6,'#ffffff',.12*(1-q))}}
 // sand
 g=c.createLinearGradient(0,sy,0,h);g.addColorStop(0,mix(B.sand,'#000000',.18));g.addColorStop(.12,mix(B.sand,'#000000',.06));g.addColorStop(1,mix(B.sand,'#ffffff',.1));c.fillStyle=g;c.fillRect(0,sy,w,h-sy);
 c.save();c.globalAlpha=.07;c.globalCompositeOperation='multiply';band(c,grayTex(203,256,128,4,2,3),0,sy,w,h-sy,0,1,2);c.restore();
 if(B.pebbles){const pr=rng(31);for(let i=0;i<700;i++){const q=Math.pow(pr(),.8),yy=sy+h*.03+(h-sy)*q,rx=1+q*7,col=['#8d877f','#b3ada4','#6f6a63','#cfc8bd','#9a8f82'][i%5];c.fillStyle=col;c.beginPath();c.ellipse(pr()*w,yy,rx,rx*.55,0,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse(pr()*0+0,0,0,0,0,0,0);}}
 else{const dr=rng(37);c.fillStyle=rgba(mix(B.sand,'#5a4630',.5),.12);for(let i=0;i<90;i++){const q=dr(),yy=sy+h*.06+(h-sy)*q,rx=2+q*9;c.beginPath();c.ellipse(dr()*w,yy,rx,rx*.35,0,0,TAU);c.fill()}}
 // wet sand reflection + swash foam
 for(const S2 of sets){const ph=S2.ph;let f=0,al=0;if(ph>.42&&ph<1){f=ph<.7?ss(.42,.7,ph):1-ss(.7,1,ph);al=ph<.7?.85:.85*(1-ss(.7,1,ph)*.7)}
  const reach=S2.run;if(ph>.42){const wetTo=sy+reach*Math.max(f,ph>.7?1-(ph-.7)*.6:f);const wg=c.createLinearGradient(0,sy,0,wetTo);wg.addColorStop(0,rgba(mix(info.bot,'#5a4630',.3),.35*(1-n*.5)));wg.addColorStop(1,rgba(mix(B.sand,'#3a2c1c',.4),0));c.fillStyle=wg;c.fillRect(0,sy,w,wetTo-sy)}
  if(f>.01){const fy=x=>sy+reach*f+Math.sin(x*.013+S2.k*2)*h*.006+Math.sin(x*.047+t*.2)*h*.003;c.save();c.beginPath();c.moveTo(0,sy-2);for(let x=0;x<=w;x+=8)c.lineTo(x,fy(x));c.lineTo(w,sy-2);c.closePath();const sg=c.createLinearGradient(0,sy,0,sy+reach);sg.addColorStop(0,rgba(mix(B.near,'#ffffff',.35),al*.8));sg.addColorStop(1,rgba(mix(B.near,'#ffffff',.6),al*.45));c.fillStyle=sg;c.fill();c.clip();c.globalAlpha=al*.7;band(c,maskTex(221+S2.k,1024,128,24,4,.48,.7),0,sy,w,reach*f+h*.01,t*2+S2.k*200,1,3);c.restore();
   c.strokeStyle=rgba('#ffffff',al);c.lineWidth=Math.max(1.5,h*.004);c.beginPath();for(let x=0;x<=w;x+=8){x?c.lineTo(x,fy(x)):c.moveTo(x,fy(x))}c.stroke()}}
 c.fillStyle=rgba('#ffffff',.85);c.fillRect(0,sy-h*.004,w,h*.005);
 if(I.live){const U=I.ui;sets.forEach(S2=>{const key='w'+S2.k,cyc=Math.floor(t/P+(S2.k?.5:0));if(S2.ph>.36&&U[key+'c']!==cyc){U[key+'c']=cyc;AUD.burst('pink','lowpass',1300,3.2,.55-.15*S2.k,.25);AUD.burst('white','bandpass',900,1.4,.12,.05,.6)}if(S2.ph>.72&&U[key+'r']!==cyc){U[key+'r']=cyc;AUD.burst('white','bandpass',3800,2.4,.1,.6,.5)}});if(Math.random()<1/(60*9))AUD.gull()}
 c.save();c.globalAlpha=.95;band(c,maskTex(207,1024,96,24,3,.38,.62),0,sy-h*.012,w,h*.03,t*4,1,4);c.globalAlpha=.6;band(c,maskTex(209,1024,96,32,3,.5,.7),0,sy+h*.006,w,h*.02,-t*2,1,4);c.restore();
 // shore props
 if(B.rocks){for(let i=0;i<5;i++){const rx=w*(.02+i*.05),ry=sy+h*(.01+(i%2)*.02),rw=w*(.05+(i%3)*.02);const rg=c.createLinearGradient(rx,ry-h*.03,rx,ry+h*.02);rg.addColorStop(0,'#4a4744');rg.addColorStop(1,'#151413');c.fillStyle=rg;c.beginPath();c.ellipse(rx+rw/2,ry,rw/2,h*.028,0,Math.PI,0);c.fill()}}
 if(B.fence){for(let i=0;i<26;i++){const fx=w*(.02+i*.016),fy=h*(.78+i*.004);c.fillStyle='#6b5a44';c.fillRect(fx,fy-h*.06,w*.004,h*.06)}c.strokeStyle='#5b4a36';c.lineWidth=1.5;c.beginPath();c.moveTo(w*.02,h*.75);c.lineTo(w*.44,h*.85);c.moveTo(w*.02,h*.765);c.lineTo(w*.44,h*.865);c.stroke();
  c.strokeStyle='#8e955a';c.lineWidth=1.3;const gr=rng(5);for(let i=0;i<140;i++){const gx=gr()*w*.5,gyy=h*(.82+gr()*.1)+gx/w*h*.1,l=h*(.03+gr()*.05),sw=Math.sin(t*1.5+i)*l*.15;c.beginPath();c.moveTo(gx,gyy);c.quadraticCurveTo(gx+sw*.5,gyy-l*.5,gx+sw+(gr()-.5)*l*.4,gyy-l);c.stroke()}}
 if(B.tower){const tx=w*.15,ty=h*.74;c.fillStyle='#6b6f73';for(const lx of[0,w*.05])c.fillRect(tx+lx,ty,w*.006,h*.08);c.fillStyle='#8fc4dc';c.fillRect(tx-w*.01,ty-h*.08,w*.075,h*.08);c.fillStyle='#e6edf0';poly(c,[[tx-w*.018,ty-h*.08],[tx+w*.073,ty-h*.08],[tx+w*.06,ty-h*.11],[tx-w*.005,ty-h*.11]]);c.fill();c.fillStyle='#2a4a5a';c.fillRect(tx+w*.005,ty-h*.065,w*.045,h*.035)}
 if(B.palms){palm(c,w*.08,h*.98,h*.62,-.25,n,t);palm(c,w*.2,h*.9,h*.48,-.1,n,t+1)}
 if(B.lido){for(let row=0;row<2;row++)for(let i=0;i<6;i++){const ux=w*(.36+i*.1+row*.05),uy=h*(.7+row*.07),ur=w*(.035+row*.008);c.fillStyle='rgba(60,40,20,.2)';c.beginPath();c.ellipse(ux,uy+h*.01,ur,h*.012,0,0,TAU);c.fill();c.strokeStyle='#ddd';c.lineWidth=1.5;c.beginPath();c.moveTo(ux,uy);c.lineTo(ux,uy-h*.08);c.stroke();c.fillStyle=B.umb[(i+row)%2];c.beginPath();c.ellipse(ux,uy-h*.08,ur,h*.025,0,Math.PI,0);c.fill();c.fillStyle='rgba(0,0,0,.15)';c.beginPath();c.ellipse(ux+ur*.3,uy-h*.08,ur*.7,h*.02,0,Math.PI,0);c.fill();c.fillStyle='#f3f0ea';c.fillRect(ux-ur*.8,uy-h*.004,ur*1.4,h*.01)}}
 // your spot
 const ux=w*.7,ub=h*.95,ur=Math.min(w*.19,h*.26),ut=h*.55;
 c.fillStyle='rgba(70,45,20,.25)';c.beginPath();c.ellipse(ux-ur*.25+w*.02,ub-h*.015,ur*1.05,h*.055,0,0,TAU);c.fill();
 c.strokeStyle='#e9e5dc';c.lineWidth=Math.max(3,w*.005);c.beginPath();c.moveTo(ux,ub);c.lineTo(ux+ur*.06,ut);c.stroke();
 for(let i=0;i<10;i++){const a0=Math.PI+i*Math.PI/10,a1=a0+Math.PI/10,cx0=ux+ur*.06,cy0=ut-ur*.03;const p0=[cx0+Math.cos(a0)*ur,ut+Math.sin(a0)*ur*.42+ur*.14],p1=[cx0+Math.cos(a1)*ur,ut+Math.sin(a1)*ur*.42+ur*.14];const sh2=.75+.25*Math.cos((a0+a1)/2+Math.PI*.3);c.fillStyle=mix(B.umb[i%2],'#000000',1-sh2);c.beginPath();c.moveTo(cx0,cy0);c.lineTo(...p0);c.quadraticCurveTo(cx0+Math.cos((a0+a1)/2)*ur*1.03,ut+Math.sin((a0+a1)/2)*ur*.42+ur*.2,...p1);c.fill()}
 c.save();c.translate(w*.4,h*.87);c.rotate(-.1);const tw=w*.25,th=h*.075;c.fillStyle='rgba(0,0,0,.12)';c.fillRect(-tw/2+4,-th/2+5,tw,th);c.fillStyle='#f6f3ed';c.fillRect(-tw/2,-th/2,tw,th);c.fillStyle=B.umb[0];for(let i=0;i<6;i++)c.fillRect(-tw/2+i*tw/6,-th/2,tw/12,th);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(-tw/2,-th/2,tw,th*.3);c.restore();
 c.fillStyle='#2f5f8c';rr(c,w*.52,h*.84,w*.065,h*.055,6);c.fill();c.fillStyle='#f2f2f2';c.fillRect(w*.52,h*.84,w*.065,h*.012);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(w*.52,h*.893,w*.065,h*.006);
 c.strokeStyle='#2b2b2b';c.lineWidth=1.6;for(let i=0;i<3;i++){const gx=((t*(14+i*5)+i*w*.4)%(w+60))-30,gy2=h*(.12+i*.05)+Math.sin(t+i)*6,s=6+i*2,fl=Math.sin(t*6+i)*s*.3;c.beginPath();c.moveTo(gx-s,gy2-fl);c.quadraticCurveTo(gx-s*.4,gy2-s*.4,gx,gy2);c.quadraticCurveTo(gx+s*.4,gy2-s*.4,gx+s,gy2-fl);c.stroke()}
 // light grade
 c.fillStyle=`rgba(255,160,80,${gd*.16})`;c.fillRect(0,0,w,h);const v=c.createRadialGradient(w/2,h*.45,Math.min(w,h)*.4,w/2,h/2,Math.max(w,h)*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(30,20,10,.3)');c.fillStyle=v;c.fillRect(0,0,w,h)}};
function palm(c,x,y,hgt,lean,n,t){c.strokeStyle='#5a4532';c.lineWidth=Math.max(4,hgt*.04);c.lineCap='round';const tx=x+hgt*lean,ty=y-hgt;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+hgt*lean*.2,y-hgt*.6,tx,ty);c.stroke();c.lineWidth=1;c.strokeStyle='rgba(0,0,0,.25)';for(let i=1;i<14;i++){const q=i/14,px=lerp(x,tx,q)+hgt*lean*.2*Math.sin(q*Math.PI)*.4,py=lerp(y,ty,q);c.beginPath();c.moveTo(px-hgt*.02,py);c.lineTo(px+hgt*.02,py-2);c.stroke()}
 for(let k=0;k<9;k++){const an=-Math.PI/2+(k-4)*.42+Math.sin(t*.8+k)*.04,len=hgt*(.32+.06*Math.sin(k*2));c.strokeStyle=mix(k%2?'#2f5d2c':'#3f7a38','#081008',n);c.lineWidth=Math.max(2,hgt*.012);c.beginPath();c.moveTo(tx,ty);const ex=tx+Math.cos(an)*len,ey=ty+Math.sin(an)*len*.5+len*.35;c.quadraticCurveTo(tx+Math.cos(an)*len*.5,ty+Math.sin(an)*len*.5-len*.1,ex,ey);c.stroke();c.lineWidth=1;for(let j=1;j<10;j++){const q=j/10,qx=lerp(tx,ex,q),qy=lerp(ty,ey,q)-Math.sin(q*Math.PI)*len*.12;c.beginPath();c.moveTo(qx,qy);c.lineTo(qx+Math.cos(an+1.2)*len*.12,qy+len*.1);c.moveTo(qx,qy);c.lineTo(qx+Math.cos(an-1.2)*len*.12,qy+len*.1);c.stroke()}}c.lineCap='butt'}

/* =================== CAFE =================== */
const DRINKS=[{id:'latte',name:'Caffè latte',p:'4.75',hot:1,l:['#5a3825','#c9a27e','#f3e9dc']},{id:'capp',name:'Cappuccino',p:'4.50',hot:1,l:['#4e301f','#b88c66','#f6efe6'],foam:.35},{id:'mocha',name:'Mocha',p:'5.25',hot:1,l:['#3b2116','#6b3f2a','#efe2d4']},{id:'chai',name:'Chai latte',p:'4.95',hot:1,l:['#9c6a42','#c99a6c','#efe0cc']},{id:'matcha',name:'Matcha latte',p:'5.50',hot:1,l:['#5f8a3a','#8fb35c','#e7efd6']},{id:'cocoa',name:'Hot chocolate',p:'4.25',hot:1,l:['#4a2a1c','#5e3626','#fbf6ef']},{id:'iced',name:'Iced coffee',p:'4.25',hot:0,l:['#3d2416','#6e452b','#a77b58']},{id:'icedm',name:'Iced matcha',p:'5.75',hot:0,l:['#6f9c45','#9cc26c','#e6efd4']}];
SC.cafe={draw(c,w,h,I,cfg){
 const t=I.t,D=DRINKS.find(d=>d.id===cfg.drink)||DRINKS[0],hour=9+I.p*6;
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4a3326');g.addColorStop(1,'#241811');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.save();c.globalAlpha=.25;c.globalCompositeOperation='multiply';band(c,grayTex(221,256,512,2,48,4),0,0,w,h*.62,0,1,.5);c.restore();
 c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=2;for(let x=0;x<w;x+=w*.045){c.beginPath();c.moveTo(x,0);c.lineTo(x,h*.6);c.stroke()}
 const wx=w*.05,wy=h*.07,ww=w*.56,wh=h*.5;c.save();c.beginPath();c.rect(wx,wy,ww,wh);c.clip();const info=drawSky(c,wx,wy,ww,wh*.3,hour,{t,sun:false,moon:false});
 const fg=c.createLinearGradient(0,wy,0,wy+wh*.76);fg.addColorStop(0,'#9b6a50');fg.addColorStop(1,'#7a4f3a');c.fillStyle=fg;c.fillRect(wx,wy+wh*.06,ww,wh*.7);c.save();c.globalAlpha=.35;c.globalCompositeOperation='multiply';band(c,grayTex(223,256,256,32,64,3),wx,wy,ww,wh,0,1,1);c.restore();
 for(let i=0;i<6;i++)for(let j=0;j<2;j++){const fx=wx+ww*(.04+i*.165),fy=wy+wh*(.13+j*.3);c.fillStyle='#ebe4d8';c.fillRect(fx-4,fy-4,ww*.1+8,wh*.2+8);const gl=c.createLinearGradient(fx,fy,fx+ww*.1,fy+wh*.2);gl.addColorStop(0,'#5a7086');gl.addColorStop(1,'#1f2b38');c.fillStyle=gl;c.fillRect(fx,fy,ww*.1,wh*.2);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(fx,fy,ww*.03,wh*.2);c.fillStyle='#ebe4d8';c.fillRect(fx,fy+wh*.095,ww*.1,3)}
 c.fillStyle='#24513f';poly(c,[[wx+ww*.52,wy+wh*.6],[wx+ww*.88,wy+wh*.6],[wx+ww*.9,wy+wh*.67],[wx+ww*.5,wy+wh*.67]]);c.fill();
 c.fillStyle='#c2beb6';c.fillRect(wx,wy+wh*.76,ww,wh*.24);c.fillStyle='#a19c93';c.fillRect(wx,wy+wh*.76,ww,wh*.015);c.fillStyle='#6b6862';c.fillRect(wx,wy+wh*.93,ww,wh*.07);
 const cxp=((t*110)%(ww*3))-ww*.6;if(cxp<ww*1.3){const cg=c.createLinearGradient(0,wy+wh*.82,0,wy+wh*.96);cg.addColorStop(0,'#e2e5e8');cg.addColorStop(1,'#8d949b');c.fillStyle=cg;rr(c,wx+cxp,wy+wh*.85,ww*.24,wh*.09,10);c.fill();c.fillStyle='#2a3440';rr(c,wx+cxp+ww*.05,wy+wh*.805,ww*.12,wh*.06,8);c.fill();c.fillStyle='#111';c.beginPath();circ(c,wx+cxp+ww*.05,wy+wh*.94,wh*.025);circ(c,wx+cxp+ww*.19,wy+wh*.94,wh*.025);c.fill()}
 for(let i=0;i<7;i++){const dir=i%2?1:-1,sp=18+i*4,px=((t*sp*dir+i*ww*.37)%(ww*1.3)+ww*1.3)%(ww*1.3)-ww*.15,s=wh*(.22+(i%3)*.03),py=wy+wh*.95;const col=['#2a2a30','#3b3b47','#5a3530','#1f2a33','#6b5a4a'][i%5];c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(wx+px,py,s*.18,s*.03,0,0,TAU);c.fill();const st=Math.sin(t*6+i)*s*.08;c.fillStyle='#1d1d22';c.fillRect(wx+px-s*.08+st,py-s*.42,s*.065,s*.42);c.fillRect(wx+px+s*.02-st,py-s*.42,s*.065,s*.42);const bg=c.createLinearGradient(wx+px-s*.15,0,wx+px+s*.15,0);bg.addColorStop(0,mix(col,'#ffffff',.15));bg.addColorStop(1,mix(col,'#000000',.3));c.fillStyle=bg;rr(c,wx+px-s*.15,py-s*.86,s*.3,s*.5,s*.1);c.fill();c.fillStyle='#c99a7a';c.beginPath();circ(c,wx+px,py-s*.95,s*.085);c.fill();c.fillStyle='#2a1a12';c.beginPath();c.arc(wx+px,py-s*.97,s*.09,Math.PI,0);c.fill()}
 c.fillStyle='rgba(255,255,255,.08)';poly(c,[[wx+ww*.1,wy],[wx+ww*.3,wy],[wx+ww*.1,wy+wh],[wx-ww*.1,wy+wh]]);c.fill();
 c.save();c.translate(wx+ww*.5,wy+wh*.42);c.scale(-1,1);c.fillStyle='rgba(225,190,120,.9)';c.font=`400 ${Math.max(18,ww*.08)}px 'Instrument Serif',Georgia,serif`;c.textAlign='center';c.fillText('Nest Coffee',0,0);c.font=`600 ${Math.max(9,ww*.022)}px 'Schibsted Grotesk',sans-serif`;c.fillText('ESPRESSO  ·  TEA  ·  PASTRY',0,ww*.04);c.restore();c.restore();
 c.strokeStyle='#121212';c.lineWidth=Math.max(7,w*.009);c.strokeRect(wx,wy,ww,wh);c.lineWidth=4;c.beginPath();c.moveTo(wx+ww/2,wy);c.lineTo(wx+ww/2,wy+wh);c.stroke();
 const sx=w*.68;c.fillStyle='#2a1c15';c.fillRect(sx,h*.2,w*.3,h*.015);c.fillRect(sx,h*.38,w*.3,h*.015);
 for(let i=0;i<5;i++){const cc=['#ece5d9','#3a5a6e','#c98a4a','#f2efe8','#6d4c3a'][i];const cg=c.createLinearGradient(sx+i*w*.058,0,sx+i*w*.058+w*.04,0);cg.addColorStop(0,mix(cc,'#ffffff',.2));cg.addColorStop(1,mix(cc,'#000000',.3));c.fillStyle=cg;rr(c,sx+w*.01+i*w*.058,h*.13,w*.04,h*.07,5);c.fill()}
 for(let i=0;i<4;i++){c.fillStyle='rgba(240,230,210,.45)';rr(c,sx+w*.015+i*w*.07,h*.29,w*.05,h*.09,6);c.fill();c.fillStyle=['#5a3825','#2f1f14','#7a5a3a','#3d2a1d'][i];c.fillRect(sx+w*.018+i*w*.07,h*.33,w*.044,h*.048);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(sx+w*.02+i*w*.07,h*.295,w*.008,h*.08)}
 [w*.2,w*.45,w*.82].forEach((lx,i)=>{const ly=h*(.1+i%2*.04);c.strokeStyle='#111';c.lineWidth=1.5;c.beginPath();c.moveTo(lx,0);c.lineTo(lx,ly);c.stroke();glow(c,lx,ly+h*.05,w*.2,'#ffc77a',.35);const sg=c.createLinearGradient(lx-w*.03,0,lx+w*.03,0);sg.addColorStop(0,'#0e0e0e');sg.addColorStop(.5,'#3a3a3a');sg.addColorStop(1,'#0e0e0e');c.fillStyle=sg;poly(c,[[lx-w*.032,ly+h*.035],[lx+w*.032,ly+h*.035],[lx+w*.01,ly],[lx-w*.01,ly]]);c.fill();c.fillStyle='#ffe7b8';c.beginPath();c.ellipse(lx,ly+h*.037,w*.014,h*.007,0,0,TAU);c.fill()});
 const ty=h*.62;g=c.createLinearGradient(0,ty,0,h);g.addColorStop(0,'#94643f');g.addColorStop(1,'#56361f');c.fillStyle=g;c.fillRect(0,ty,w,h-ty);c.save();c.globalAlpha=.35;c.globalCompositeOperation='multiply';plane(c,grayTex(225,512,256,2,64,4),0,ty,w,h,0,{near:1,far:.5,zk:3,rows:40});c.restore();
 glow(c,w*.45,ty+h*.05,w*.5,'#ffcf8a',.12);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,ty,w,4);
 c.save();c.translate(w*.25,h*.83);c.rotate(-.06);const nw=w*.3,nh=h*.17;c.fillStyle='rgba(0,0,0,.28)';c.fillRect(-nw/2+8,-nh/2+10,nw,nh);c.fillStyle='#fbf8f1';c.fillRect(-nw/2,-nh/2,nw/2-2,nh);c.fillRect(2,-nh/2,nw/2-2,nh);const pg=c.createLinearGradient(-6,0,6,0);pg.addColorStop(0,'rgba(0,0,0,.18)');pg.addColorStop(.5,'rgba(0,0,0,0)');pg.addColorStop(1,'rgba(0,0,0,.12)');c.fillStyle=pg;c.fillRect(-14,-nh/2,28,nh);c.strokeStyle='rgba(80,120,200,.35)';c.lineWidth=1;for(let i=1;i<9;i++){c.beginPath();c.moveTo(-nw/2+6,-nh/2+i*nh/9);c.lineTo(-6,-nh/2+i*nh/9);c.moveTo(8,-nh/2+i*nh/9);c.lineTo(nw/2-6,-nh/2+i*nh/9);c.stroke()}c.strokeStyle='rgba(40,40,60,.6)';c.lineWidth=1.2;for(let i=1;i<6;i++){c.beginPath();c.moveTo(-nw/2+10,-nh/2+i*nh/9-2);for(let k=0;k<12;k++)c.lineTo(-nw/2+10+k*nw*.03,-nh/2+i*nh/9-2-Math.sin(k*2.3+i)*1.6);c.stroke()}c.save();c.rotate(.5);c.fillStyle='#f2c230';c.fillRect(nw*.1,-nh*.6,nw*.45,nh*.05);c.fillStyle='#f0b8a8';c.fillRect(nw*.55,-nh*.6,nw*.05,nh*.05);c.restore();c.restore();
 const mx=w*.68,my=h*.9,s=Math.min(w*.18,h*.32);let lvl=1;if(I.seg&&I.seg.k==='f')lvl=clamp(1-clamp(I.into/I.seg.d)*.92-((I.ui&&I.ui.sip)||0)*.03,.02,1);else if(I.seg)lvl=clamp(I.into/12);
 c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(mx+s*.1,my+s*.03,s*.64,s*.12,0,0,TAU);c.fill();
 if(D.hot){const sg=c.createRadialGradient(mx-s*.2,my-s*.05,2,mx,my,s*.6);sg.addColorStop(0,'#ffffff');sg.addColorStop(1,'#d9d2c7');c.fillStyle=sg;c.beginPath();c.ellipse(mx,my,s*.6,s*.12,0,0,TAU);c.fill();c.fillStyle='#cfc7bb';c.beginPath();c.ellipse(mx,my-s*.01,s*.38,s*.07,0,0,TAU);c.fill()}
 const top=my-s*(D.hot?1:1.25),bw0=s*(D.hot?.3:.24),bw1=s*(D.hot?.33:.36);const body=new Path2D();body.moveTo(mx-bw0,my-s*.03);body.lineTo(mx-bw1,top);body.lineTo(mx+bw1,top);body.lineTo(mx+bw0,my-s*.03);body.closePath();
 const H=my-s*.06-top-s*.08,Lh=H*lvl,ly=my-s*.06-Lh,wAt=yy=>lerp(bw0,bw1,(my-yy)/(my-top))*.92;
 c.save();c.clip(body);const fh=Math.min(Lh,H*(D.foam||.18));[[ly+fh,my,D.l[0]],[ly+fh,ly+fh+(Lh-fh)*.5,D.l[1]],[ly,ly+fh,D.l[2]]].forEach(([a,b,col])=>{const lg=c.createLinearGradient(mx-bw1,0,mx+bw1,0);lg.addColorStop(0,mix(col,'#000000',.25));lg.addColorStop(.35,col);lg.addColorStop(1,mix(col,'#000000',.35));c.fillStyle=lg;c.fillRect(mx-bw1,a,bw1*2,b-a)});
 if(lvl>.02){c.fillStyle=D.l[2];c.beginPath();c.ellipse(mx,ly,wAt(ly),s*.045,0,0,TAU);c.fill();if(D.hot&&lvl>.6){c.strokeStyle=rgba(D.l[1],.7);c.lineWidth=2;c.beginPath();c.moveTo(mx,ly-s*.02);c.bezierCurveTo(mx-s*.08,ly-s*.03,mx-s*.08,ly+s*.02,mx,ly+s*.025);c.bezierCurveTo(mx+s*.08,ly+s*.02,mx+s*.08,ly-s*.03,mx,ly-s*.02);c.stroke()}}
 if(!D.hot){for(let i=0;i<6;i++){const iy=Math.max(ly+s*.02,top+s*.1)+(i%2)*s*.12+(i>3?s*.2:0),ix=mx-bw1*.6+(i%4)*bw1*.35;c.fillStyle='rgba(255,255,255,.3)';rr(c,ix-s*.07,iy,s*.14,s*.12,s*.03);c.fill();c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1;c.stroke()}}
 c.restore();c.fillStyle='rgba(255,255,255,.1)';c.fill(body);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;c.stroke(body);
 c.fillStyle='rgba(255,255,255,.35)';poly(c,[[mx-bw1*.78,top+s*.06],[mx-bw1*.62,top+s*.06],[mx-bw0*.62,my-s*.1],[mx-bw0*.78,my-s*.1]]);c.fill();c.fillStyle='rgba(255,255,255,.15)';poly(c,[[mx+bw1*.5,top+s*.06],[mx+bw1*.58,top+s*.06],[mx+bw0*.58,my-s*.1],[mx+bw0*.5,my-s*.1]]);c.fill();
 c.strokeStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(mx,top,bw1,s*.05,0,0,TAU);c.stroke();
 if(D.hot){c.lineWidth=s*.06;c.strokeStyle='rgba(255,255,255,.45)';c.beginPath();c.arc(mx+bw1*1.05,my-s*.5,s*.2,-1.2,1.2);c.stroke();if(lvl>.1){c.lineWidth=s*.05;for(let k=0;k<3;k++){c.strokeStyle=`rgba(255,255,255,${.08+.05*Math.sin(t+k)})`;c.beginPath();const bx=mx-s*.1+k*s*.1;c.moveTo(bx,top-s*.02);c.bezierCurveTo(bx+Math.sin(t*1.3+k)*s*.15,top-s*.3,bx-Math.sin(t+k*2)*s*.15,top-s*.5,bx+Math.sin(t*.7+k)*s*.1,top-s*.75);c.stroke()}}}
 else{c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.ellipse(mx,top,bw1*1.05,s*.06,0,Math.PI,0);c.quadraticCurveTo(mx+bw1,top-s*.22,mx,top-s*.24);c.quadraticCurveTo(mx-bw1,top-s*.22,mx-bw1*1.05,top);c.fill();c.strokeStyle='#1c1c1c';c.lineWidth=s*.05;c.beginPath();c.moveTo(mx+s*.06,top-s*.2);c.lineTo(mx+s*.2,top-s*.62);c.stroke();c.fillStyle='rgba(255,255,255,.45)';const dr=rng(5);for(let i=0;i<22;i++){c.beginPath();circ(c,mx-bw0+dr()*bw0*2,top+s*.2+dr()*s*.9,1+dr()*1.6);c.fill()}}
 c.save();c.translate(mx-bw1*.2,my-s*(D.hot?.42:.55));c.rotate(-.05);c.fillStyle='#fdfbf6';c.fillRect(-s*.2,-s*.08,s*.4,s*.16);c.fillStyle='#222';c.font=`${Math.max(11,s*.085)}px 'Permanent Marker',cursive`;c.textAlign='center';c.fillText((cfg.name||'You').slice(0,10),0,s*.03);c.restore();
 const v=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.4,w/2,h/2,Math.max(w,h)*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=v;c.fillRect(0,0,w,h)}};
