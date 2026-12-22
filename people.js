/* Focusnest — people. person() draws a full figure with its feet at (x,y), H tall. */
const SKINS=['#f1c9a5','#e0ac85','#c68a62','#a06a45','#7a4a2c','#5a3520'];
const HAIRS=['#1c140f','#3a2516','#5b3a1f','#8a5a2b','#c9a066','#2b2b2b','#6e6e6e'];
const TOPS=['#2f3e57','#7a2e2e','#3b5b3f','#c7b9a2','#1f1f24','#8a6d3b','#5a4a7a','#b5523b','#d9d4c8','#33536b'];
const BOTTOMS=['#1f2633','#2b2b2b','#3d4a5c','#5b4a3a','#20242c','#6b6255'];
function outfit(seed){const r=rng(seed);const p=a=>a[Math.floor(r()*a.length)];return{skin:p(SKINS),hair:p(HAIRS),hs:p(['short','long','bun','cap','curly','bob']),top:p(TOPS),bottom:p(BOTTOMS),shoe:p(['#151515','#f2f0ea','#5a3a22','#2b2b2b']),coat:r()<.45,bag:r()<.35?p(['#2b2b2b','#7a4a2a','#3a5a7a','#c9a06a']):null,scale:.92+r()*.16}}
function limb(c,x0,y0,a,l1,a2,l2,w1,w2,col){const kx=x0+Math.sin(a)*l1,ky=y0+Math.cos(a)*l1,ex=kx+Math.sin(a2)*l2,ey=ky+Math.cos(a2)*l2;c.strokeStyle=col;c.lineCap='round';c.lineWidth=w1;c.beginPath();c.moveTo(x0,y0);c.lineTo(kx,ky);c.stroke();c.lineWidth=w2;c.beginPath();c.moveTo(kx,ky);c.lineTo(ex,ey);c.stroke();return[ex,ey]}
const shade=(col,k)=>mix(col,'#000000',k);
function headDraw(c,hx,hy,u,o,view,dir){const sk=c.createRadialGradient(hx-dir*u*1.5,hy-u*2,u,hx,hy,u*8);sk.addColorStop(0,mix(o.skin,'#ffffff',.12));sk.addColorStop(1,shade(o.skin,.18));
 c.fillStyle=shade(o.skin,.1);c.fillRect(hx-u*2,hy+u*4,u*4,u*5);
 c.fillStyle=sk;c.beginPath();c.ellipse(hx,hy,u*5.6,u*7,0,0,TAU);c.fill();
 if(view==='side'){c.beginPath();c.moveTo(hx+dir*u*5.2,hy-u*.5);c.lineTo(hx+dir*u*6.8,hy+u*1.5);c.lineTo(hx+dir*u*5.3,hy+u*2.2);c.fill();c.fillStyle=shade(o.skin,.25);c.beginPath();c.ellipse(hx-dir*u*.8,hy+u*.5,u*1.1,u*1.6,0,0,TAU);c.fill()}
 if(view==='front'){c.fillStyle='rgba(30,20,15,.7)';c.beginPath();c.ellipse(hx-u*2,hy,u*.7,u*.5,0,0,TAU);c.ellipse(hx+u*2,hy,u*.7,u*.5,0,0,TAU);c.fill();c.strokeStyle=shade(o.skin,.35);c.lineWidth=u*.5;c.beginPath();c.moveTo(hx-u*1.4,hy+u*3.6);c.quadraticCurveTo(hx,hy+u*4.3,hx+u*1.4,hy+u*3.6);c.stroke()}
 c.fillStyle=o.hair;const back=view==='back';
 if(o.hs==='cap'){c.fillStyle=o.top==='#d9d4c8'?'#2b2b2b':shade(o.top,.1);c.beginPath();c.ellipse(hx,hy-u*3,u*6,u*4.6,0,Math.PI,0);c.fill();if(view==='side'){c.fillRect(hx,hy-u*3.2,dir*u*8.5,u*1.4)}else if(view==='front'){c.beginPath();c.ellipse(hx,hy-u*2.6,u*6.5,u*1.6,0,0,Math.PI);c.fill()}return}
 c.beginPath();c.ellipse(hx-(view==='side'?dir*u*.8:0),hy-u*2.4,u*6,u*5.2,0,Math.PI*.95,Math.PI*2.05);c.fill();
 if(back){c.beginPath();c.ellipse(hx,hy,u*5.8,u*7,0,0,TAU);c.fill()}
 if(view==='side'){c.beginPath();c.ellipse(hx-dir*u*3.4,hy+u*.5,u*2.8,u*5.5,0,0,TAU);c.fill()}
 if(o.hs==='long'){c.beginPath();c.moveTo(hx-u*6,hy-u*2);c.quadraticCurveTo(hx-u*7.5,hy+u*9,hx-(view==='side'?dir*u*2:u*5),hy+u*12);c.lineTo(hx+(view==='side'?-dir*u*1:u*5),hy+u*12);c.quadraticCurveTo(hx+u*(view==='side'?-dir:7.5),hy+u*9,hx+u*6,hy-u*2);c.fill();if(view==='front'){const sk2=c.createRadialGradient(hx,hy-u,u,hx,hy,u*7);sk2.addColorStop(0,mix(o.skin,'#ffffff',.1));sk2.addColorStop(1,shade(o.skin,.15));c.fillStyle=sk2;c.beginPath();c.ellipse(hx,hy+u*.5,u*4.4,u*5.8,0,0,TAU);c.fill();c.fillStyle='rgba(30,20,15,.7)';c.beginPath();c.ellipse(hx-u*1.8,hy,u*.6,u*.45,0,0,TAU);c.ellipse(hx+u*1.8,hy,u*.6,u*.45,0,0,TAU);c.fill()}}
 if(o.hs==='bun'){c.beginPath();circ(c,hx-(view==='side'?dir*u*4:0),hy-u*6.5,u*2.8);c.fill()}
 if(o.hs==='curly'){for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8;c.beginPath();circ(c,hx+Math.cos(a)*u*5.6,hy-u*1.5+Math.sin(a)*u*5.2,u*2);c.fill()}}
 if(o.hs==='bob'){c.beginPath();c.moveTo(hx-u*6.2,hy-u*2);c.lineTo(hx-u*6,hy+u*5);c.lineTo(hx+u*6,hy+u*5);c.lineTo(hx+u*6.2,hy-u*2);c.fill();if(view==='front'){const sk2=c.createRadialGradient(hx,hy-u,u,hx,hy,u*7);sk2.addColorStop(0,mix(o.skin,'#ffffff',.1));sk2.addColorStop(1,shade(o.skin,.15));c.fillStyle=sk2;c.beginPath();c.ellipse(hx,hy+u*.8,u*4.4,u*5.6,0,0,TAU);c.fill();c.fillStyle='rgba(30,20,15,.7)';c.beginPath();c.ellipse(hx-u*1.8,hy,u*.6,u*.45,0,0,TAU);c.ellipse(hx+u*1.8,hy,u*.6,u*.45,0,0,TAU);c.fill()}}}
/* o: outfit; view: 'side'|'front'|'back'; dir: 1 right / -1 left; ph: walk phase (radians) or null for standing; a: alpha */
function person(c,x,y,H,o,view='side',dir=1,ph=null,a=1){if(H<4)return;const u=H*o.scale/100;c.save();c.globalAlpha*=a;
 const walk=ph!==null,sw=walk?Math.sin(ph):0,bob=walk?Math.abs(Math.cos(ph))*u*1.2:0;y-=bob;
 const hipY=y-u*48,shY=y-u*79,hx=x,hy=y-u*90;
 c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(x,y+bob+u,u*11,u*2.2,0,0,TAU);c.fill();
 if(view==='side'){const lA=sw*.45,bk=shade(o.bottom,.25);
  const back1=limb(c,x,hipY,-lA*dir,u*24,-lA*dir+(sw<0?.5:.05)*-dir*-1*0,u*24,u*8,u*6.4,bk);c.fillStyle=shade(o.shoe,.2);c.beginPath();c.ellipse(back1[0]+dir*u*3,back1[1]-u*1,u*5.5,u*2.4,0,0,TAU);c.fill();
  limb(c,x+dir*u*1,shY+u*2,sw*.5*dir,u*15,sw*.5*dir+.25*dir,u*14,u*5.5,u*4.4,shade(o.coat?o.top:o.top,.3));
  if(o.bag){c.fillStyle=o.bag;rr(c,x-dir*u*13,shY+u*4,u*7,u*18,u*2);c.fill()}
  const tg=c.createLinearGradient(x-u*8,0,x+u*8,0);tg.addColorStop(0,shade(o.top,dir>0?.25:0));tg.addColorStop(1,shade(o.top,dir>0?0:.25));c.fillStyle=tg;rr(c,x-u*7,shY,u*14,(o.coat?u*44:u*33),u*5);c.fill();
  const fr=limb(c,x,hipY,lA*dir,u*24,lA*dir+(sw>0?-.05:.35)*dir*0,u*24,u*8.4,u*6.6,o.bottom);c.fillStyle=o.shoe;c.beginPath();c.ellipse(fr[0]+dir*u*3,fr[1]-u*1,u*5.8,u*2.5,0,0,TAU);c.fill();
  if(o.coat){c.fillStyle=shade(o.top,.08);rr(c,x-u*7.2,shY+u*20,u*14.4,u*24,u*4);c.fill()}
  const hand=limb(c,x-dir*u*.5,shY+u*2,-sw*.5*dir,u*15,-sw*.5*dir+.25*dir,u*14,u*6,u*4.8,o.top);c.fillStyle=o.skin;c.beginPath();circ(c,hand[0],hand[1],u*2.4);c.fill();
  headDraw(c,hx+dir*u*.8,hy,u,o,'side',dir)}
 else{const tw=u*24,hw=u*18,step=walk?sw*u*2:0;
  [-1,1].forEach(s=>{const lx=x+s*u*4.8,ly=hipY;c.strokeStyle=s===-1?o.bottom:shade(o.bottom,.15);c.lineCap='round';c.lineWidth=u*8;c.beginPath();c.moveTo(lx,ly);c.lineTo(lx+s*u*.5,y-u*3+s*step);c.stroke();c.fillStyle=o.shoe;c.beginPath();c.ellipse(lx+s*u*1,y-u*1.5+s*step,u*4.4,u*2.4,0,0,TAU);c.fill()});
  const tg=c.createLinearGradient(x-tw/2,0,x+tw/2,0);tg.addColorStop(0,shade(o.top,.22));tg.addColorStop(.5,o.top);tg.addColorStop(1,shade(o.top,.25));c.fillStyle=tg;c.beginPath();c.moveTo(x-tw/2,shY+u*4);c.quadraticCurveTo(x-tw/2,shY,x-tw/2+u*5,shY);c.lineTo(x+tw/2-u*5,shY);c.quadraticCurveTo(x+tw/2,shY,x+tw/2,shY+u*4);c.lineTo(x+hw/2,hipY+(o.coat?u*12:u*2));c.lineTo(x-hw/2,hipY+(o.coat?u*12:u*2));c.closePath();c.fill();
  if(view==='front'&&o.coat){c.fillStyle=mix(o.top,'#ffffff',.25);poly(c,[[x-u*3,shY],[x+u*3,shY],[x+u*1.5,hipY],[x-u*1.5,hipY]]);c.fill()}
  [-1,1].forEach(s=>{const sx=x+s*(tw/2-u*1.5);c.strokeStyle=shade(o.top,.15);c.lineWidth=u*5.5;c.lineCap='round';c.beginPath();c.moveTo(sx,shY+u*3);c.lineTo(sx+s*u*2,hipY+u*2-(walk?s*sw*u*2:0));c.stroke();c.fillStyle=o.skin;c.beginPath();circ(c,sx+s*u*2,hipY+u*4-(walk?s*sw*u*2:0),u*2.4);c.fill()});
  if(o.bag&&view==='back'){c.fillStyle=o.bag;rr(c,x-u*8,shY+u*3,u*16,u*20,u*4);c.fill()}
  headDraw(c,hx,hy,u,o,view,1)}
 c.restore()}
/* seated, facing viewer (for subway benches, cafe) */
function seated(c,x,y,H,o){const u=H*o.scale/100,shY=y-u*58,hipY=y-u*28;c.save();
 c.fillStyle=o.bottom;rr(c,x-u*9,hipY-u*2,u*18,u*10,u*3);c.fill();[-1,1].forEach(s=>{c.strokeStyle=shade(o.bottom,.12);c.lineWidth=u*7;c.lineCap='round';c.beginPath();c.moveTo(x+s*u*4.5,hipY+u*6);c.lineTo(x+s*u*5,y-u*2);c.stroke();c.fillStyle=o.shoe;c.beginPath();c.ellipse(x+s*u*5.5,y,u*4,u*2.2,0,0,TAU);c.fill()});
 const tg=c.createLinearGradient(x-u*12,0,x+u*12,0);tg.addColorStop(0,shade(o.top,.22));tg.addColorStop(.5,o.top);tg.addColorStop(1,shade(o.top,.25));c.fillStyle=tg;c.beginPath();c.moveTo(x-u*12,shY+u*4);c.quadraticCurveTo(x-u*12,shY,x-u*7,shY);c.lineTo(x+u*7,shY);c.quadraticCurveTo(x+u*12,shY,x+u*12,shY+u*4);c.lineTo(x+u*9.5,hipY+u*2);c.lineTo(x-u*9.5,hipY+u*2);c.closePath();c.fill();
 [-1,1].forEach(s=>{c.strokeStyle=shade(o.top,.15);c.lineWidth=u*5.5;c.lineCap='round';c.beginPath();c.moveTo(x+s*u*10.5,shY+u*3);c.lineTo(x+s*u*9,hipY);c.lineTo(x+s*u*3,hipY+u*2);c.stroke();c.fillStyle=o.skin;c.beginPath();circ(c,x+s*u*2.5,hipY+u*2,u*2.3);c.fill()});
 if(o.bag){c.fillStyle='#16181c';rr(c,x-u*4,hipY-u*4,u*8,u*12,u*1.5);c.fill();c.fillStyle='rgba(140,180,255,.35)';c.fillRect(x-u*3,hipY-u*3,u*6,u*9)}
 headDraw(c,x,y-u*69,u,o,'front',1);c.restore()}
/* seated, seen from the side, facing dir (1 = right) */
function seatedSide(c,x,y,H,o,dir){const u=H*o.scale/100;c.save();
 const hip=[x,y-u*46],knee=[x+dir*u*23,y-u*48],foot=[x+dir*u*27,y-u*3],sh=[x-dir*u*5,y-u*80],hd=[x-dir*u*2.5,y-u*91];
 c.lineCap='round';c.strokeStyle=shade(o.bottom,.25);c.lineWidth=u*8;c.beginPath();c.moveTo(hip[0]-dir*u,hip[1]);c.lineTo(knee[0]-dir*u*2,knee[1]+u);c.lineTo(foot[0]-dir*u*3,foot[1]);c.stroke();
 c.strokeStyle=o.bottom;c.lineWidth=u*9;c.beginPath();c.moveTo(hip[0],hip[1]);c.lineTo(knee[0],knee[1]);c.stroke();c.lineWidth=u*7;c.beginPath();c.moveTo(knee[0],knee[1]);c.lineTo(foot[0],foot[1]);c.stroke();
 c.fillStyle=o.shoe;c.beginPath();c.ellipse(foot[0]+dir*u*3,foot[1]+u,u*5.5,u*2.4,0,0,TAU);c.fill();
 const tg=c.createLinearGradient(sh[0]-u*7,0,sh[0]+u*7,0);tg.addColorStop(0,shade(o.top,dir>0?.25:0));tg.addColorStop(1,shade(o.top,dir>0?0:.25));c.fillStyle=tg;c.beginPath();c.moveTo(hip[0]-dir*u*7,hip[1]+u*3);c.lineTo(sh[0]-dir*u*7,sh[1]+u*2);c.quadraticCurveTo(sh[0],sh[1]-u*3,sh[0]+dir*u*6,sh[1]+u*2);c.lineTo(hip[0]+dir*u*8,hip[1]+u*2);c.closePath();c.fill();
 c.strokeStyle=o.top;c.lineWidth=u*5.5;c.beginPath();c.moveTo(sh[0]+dir*u*1,sh[1]+u*3);c.lineTo(sh[0]+dir*u*4,y-u*58);c.lineTo(x+dir*u*15,y-u*53);c.stroke();c.fillStyle=o.skin;c.beginPath();circ(c,x+dir*u*16.5,y-u*53,u*2.4);c.fill();
 headDraw(c,hd[0],hd[1],u,o,'side',dir);c.restore()}
