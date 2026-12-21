/* Focusnest — shared helpers, rendering primitives and data */
const $=s=>document.querySelector(s);
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rng=seed=>{let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}};
const hash=s=>{let h=2166136261;for(const ch of String(s))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>{const A=hx(a),B=hx(b);t=clamp(t);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')};
const rgba=(h,a)=>{const c=hx(h);return`rgba(${c[0]},${c[1]},${c[2]},${a})`};
const fmt=s=>{s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
const fdur=s=>{const m=Math.round(s/60),h=Math.floor(m/60),r=m%60;return h?(r?`${h}h ${r}m`:`${h}h`):`${r}m`};
const clock=min=>{min=((Math.round(min)%1440)+1440)%1440;const h=Math.floor(min/60),m=min%60;return`${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};
const LS={get(k,d){try{const v=localStorage.getItem('fn_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('fn_'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('fn_'+k)}catch(e){}}};
const TAU=Math.PI*2;
const rr=(c,x,y,w,h,r)=>{r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const circ=(c,x,y,r)=>{c.moveTo(x+r,y);c.arc(x,y,Math.max(0,r),0,TAU)};
const poly=(c,pts)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()};
const DPR=()=>Math.min(2,window.devicePixelRatio||1);
function fit(cv){const r=cv.getBoundingClientRect(),d=DPR();const W=Math.max(1,Math.round(r.width*d)),H=Math.max(1,Math.round(r.height*d));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return{c,w:Math.max(1,r.width),h:Math.max(1,r.height)}}
const mkCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};

/* ---------- value noise / fbm textures (generated once, cached) ---------- */
function vnoise(seed,px,py){const r=rng(seed),g=new Float32Array(px*py);for(let i=0;i<g.length;i++)g[i]=r();
 return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,x0=((xi%px)+px)%px,y0=((yi%py)+py)%py,x1=(x0+1)%px,y1=(y0+1)%py,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=g[y0*px+x0],b=g[y0*px+x1],c=g[y1*px+x0],d=g[y1*px+x1];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}}
const FIELDS={};
function field(W,H,o){const k=[W,H,o.seed,o.bx,o.by,o.oct].join('_');if(FIELDS[k])return FIELDS[k];const os=[];for(let i=0;i<o.oct;i++)os.push(vnoise(o.seed+i*977,o.bx<<i,o.by<<i));
 const f=new Float32Array(W*H);let mn=9,mx=-9;for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0,a=.5,t=0;for(let i=0;i<o.oct;i++){v+=a*os[i](x/W*(o.bx<<i),y/H*(o.by<<i));t+=a;a*=o.g||.5}v/=t;f[y*W+x]=v;if(v<mn)mn=v;if(v>mx)mx=v}
 for(let i=0;i<f.length;i++)f[i]=(f[i]-mn)/(mx-mn);return FIELDS[k]=f}
const TEX={};
/* cloud texture: rgb = self shading, alpha = coverage */
function cloudTex(seed,cover=.5,W=512,H=256,bx=4,by=2,env=1){const k='c'+[seed,cover,W,H,bx,by,env].join('_');if(TEX[k])return TEX[k];const f=field(W,H,{seed,bx,by,oct:5,g:.5}),cv=mkCanvas(W,H),c=cv.getContext('2d'),im=c.createImageData(W,H),d=im.data;
 for(let y=0;y<H;y++){const e=env?ss(0,.3,y/H)*ss(0,.3,1-y/H):1;for(let x=0;x<W;x++){const i=y*W+x,v=f[i],a=ss(cover-.05,cover+.25,v)*e;const below=f[Math.min(H-1,y+6)*W+x],L=clamp(.8+(v-below)*3+(v-cover)*.5,.55,1);d[i*4]=d[i*4+1]=d[i*4+2]=L*255;d[i*4+3]=a*255}}
 c.putImageData(im,0,0);return TEX[k]=cv}
/* gray detail texture with alpha=1 (water, sand, fields) */
function grayTex(seed,W,H,bx,by,oct=5,lo=0,hi=1){const k='g'+[seed,W,H,bx,by,oct,lo,hi].join('_');if(TEX[k])return TEX[k];const f=field(W,H,{seed,bx,by,oct}),cv=mkCanvas(W,H),c=cv.getContext('2d'),im=c.createImageData(W,H),d=im.data;
 for(let i=0;i<f.length;i++){const v=ss(lo,hi,f[i])*255;d[i*4]=d[i*4+1]=d[i*4+2]=v;d[i*4+3]=255}c.putImageData(im,0,0);return TEX[k]=cv}
/* alpha mask texture (white, alpha by threshold) */
function maskTex(seed,W,H,bx,by,lo,hi,oct=5,col=[255,255,255]){const k='m'+[seed,W,H,bx,by,lo,hi,oct,col].join('_');if(TEX[k])return TEX[k];const f=field(W,H,{seed,bx,by,oct}),cv=mkCanvas(W,H),c=cv.getContext('2d'),im=c.createImageData(W,H),d=im.data;
 for(let i=0;i<f.length;i++){d[i*4]=col[0];d[i*4+1]=col[1];d[i*4+2]=col[2];d[i*4+3]=ss(lo,hi,f[i])*255}c.putImageData(im,0,0);return TEX[k]=cv}
const TINT=new Map();
function tint(tex,color){const k=tex.width+'x'+tex.height+(tex._id||(tex._id=Math.random()))+color;let t=TINT.get(k);if(t)return t;if(TINT.size>60)TINT.clear();t=mkCanvas(tex.width,tex.height);const c=t.getContext('2d');c.drawImage(tex,0,0);c.globalCompositeOperation='multiply';c.fillStyle=color;c.fillRect(0,0,t.width,t.height);c.globalCompositeOperation='destination-in';c.drawImage(tex,0,0);TINT.set(k,t);return t}
const q8=h=>{const c=hx(h);return'#'+c.map(v=>(Math.round(v/8)*8).toString(16).padStart(2,'0').slice(-2)).join('')};
/* horizontal tiled band */
function band(c,tex,x,y,w,h,off,alpha=1,stretch=1){const tw=h*tex.width/tex.height*stretch;if(tw<1)return;c.save();c.globalAlpha*=alpha;let sx=x-((off%tw)+tw)%tw;while(sx<x+w){c.drawImage(tex,sx,y,tw+1,h);sx+=tw}c.restore()}
/* texture projected onto a ground plane between horizon y0 and y1 */
function plane(c,tex,x,y0,w,y1,off,o={}){const rows=o.rows||56,near=o.near||1.2,far=o.far||.06,TH=tex.height,TW=tex.width;let prevY=y0;
 for(let i=1;i<=rows;i++){const s=i/rows,yy=y0+(y1-y0)*Math.pow(s,o.pow||1.6),dy=yy-prevY;if(dy<.3)continue;const z=1/(Math.pow(s,o.pow||1.6)+.02);const tw=w*lerp(far,near,Math.pow(s,o.pow||1.6));const sy=((z*(o.zk||9)+(o.zoff||0))%TH+TH)%TH;
  const sh=Math.max(1,Math.min(TH/3,TH*dy/(y1-y0)*.9)),sy2=Math.min(TH-sh,sy);let sx=x-(((off*tw/w)%tw)+tw)%tw;while(sx<x+w){c.drawImage(tex,0,sy2,TW,sh,sx,prevY,tw+1,dy+.6);sx+=tw}prevY=yy}}

/* ---------- sky ---------- */
const SKY=[[0,'#02040b','#0a1226'],[5.4,'#050a1c','#1b2142'],[6.4,'#25427a','#e9986a'],[7.4,'#3a72bd','#c9dbe9'],[12,'#2463c4','#a8cdee'],[15.3,'#2f66b8','#c8dbea'],[16.2,'#3a5490','#f2b273'],[16.9,'#26305f','#e8805f'],[17.6,'#141c42','#594477'],[18.6,'#070c20','#18203f'],[24,'#02040b','#0a1226']];
const hmod=h=>((h%24)+24)%24;
function sky(h){h=hmod(h);for(let i=1;i<SKY.length;i++)if(h<=SKY[i][0]){const a=SKY[i-1],b=SKY[i],t=(h-a[0])/(b[0]-a[0]);return[mix(a[1],b[1],t),mix(a[2],b[2],t)]}return[SKY[0][1],SKY[0][2]]}
function night(h){h=hmod(h);if(h<5.6||h>18.2)return 1;if(h<7.4)return 1-ss(5.6,7.4,h);if(h>16)return ss(16,18.2,h);return 0}
function golden(h){h=hmod(h);return Math.max(1-Math.abs(h-16.6)/1.4,1-Math.abs(h-6.9)/1.1,0)}
function stars(c,x,y,w,h,a,t,seed){if(a<=0)return;const r=rng(seed);for(let i=0;i<180;i++){const px=x+r()*w,py=y+Math.pow(r(),1.4)*h,s=r(),tw=.6+.4*Math.sin(t*(1+r()*2)+i);c.fillStyle=`rgba(${s>.9?'255,220,200':s>.8?'200,220,255':'255,255,255'},${a*tw*(.25+s*.75)*(1-(py-y)/h*.6)})`;const z=s>.95?1.8:s>.7?1.2:.8;c.fillRect(px,py,z,z)}}
function glow(c,x,y,r,col,a){if(a<=0||r<=0)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.35,rgba(col,a*.35));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
/* full sky with haze, sun/moon. returns info */
function drawSky(c,x,y,w,h,hour,o={}){const sk=sky(hour),n=night(hour),gd=golden(hour),ov=o.ov||0;
 let top=mix(sk[0],mix('#8b939d','#191d24',n),ov),bot=mix(sk[1],mix('#c3c8ce','#2b2f37',n),ov);const haze=mix(bot,o.haze||'#ffffff',(o.hz??.28)*(1-n)*(1-ov*.5));
 const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,top);g.addColorStop(.55,mix(top,bot,.6));g.addColorStop(.88,bot);g.addColorStop(1,haze);c.fillStyle=g;c.fillRect(x,y,w,h);
 stars(c,x,y,w,h*.85,n*(1-ov)*(o.starA??1),o.t||0,o.seed||3);
 const d=clamp((hmod(hour)-6.2)/(18-6.2)),alt=Math.sin(d*Math.PI),sx=x+w*lerp(o.sx0??.1,o.sx1??.9,d),sy=y+h*(1-alt*(o.sh??.85))-h*.02;
 if(n<.95&&o.sun!==false){const a=(1-n)*(1-ov*.85);const sc=mix('#fff6e2','#ffb36b',gd);glow(c,sx,sy,w*.9,sc,.35*a);glow(c,sx,sy,w*.25,sc,.55*a);glow(c,sx,sy,Math.max(10,w*.035),'#ffffff',a);c.fillStyle=rgba('#ffffff',a);c.beginPath();circ(c,sx,sy,Math.max(3,w*.009));c.fill()}
 if(n>.4&&o.moon!==false){const mx=x+w*(o.mx??.78),my=y+h*(o.my??.2),mr=Math.max(4,w*.012);glow(c,mx,my,mr*14,'#c9d4ff',.18*n*(1-ov));c.fillStyle=rgba('#f2f0e6',n*(1-ov*.8));c.beginPath();circ(c,mx,my,mr);c.fill();c.fillStyle=rgba('#cfcabb',.5*n);c.beginPath();circ(c,mx-mr*.3,my-mr*.2,mr*.25);circ(c,mx+mr*.3,my+mr*.3,mr*.18);c.fill()}
 return{sk,n,gd,top,bot,haze,sun:[sx,sy],alt}}
/* sky clouds (perspective band from top to horizon) */
function skyClouds(c,x,y,w,hy,info,t,o={}){const r=rng(o.seed||11),cov=o.cover??.55,n=info.n,count=Math.round(8+(1-cov)*22);
 const lit=mix(mix('#ffffff',info.bot,.12+info.gd*.45),'#2c3448',n*.85),mid=mix(mix('#e3e8ef',info.bot,.3),'#1e2536',n*.85),shd=mix(mix('#a4afbf',info.top,.35),'#121826',n*.85);
 const cl=[];for(let i=0;i<count;i++){const d=r(),yy=lerp(y,hy,.08+Math.pow(d,.7)*.78),sz=w*(.07+(1-d)*.11)*(.7+r()*.6),P=w+sz*4,xx=((r()*P+t*w*.004*(1.3-d))%P)-sz*2,parts=[];const k=6+Math.floor(r()*6);for(let j=0;j<k;j++)parts.push([(r()-.5)*sz*1.6,-r()*sz*.45*(.4+(1-Math.abs(j/k-.5))),sz*(.28+r()*.3)]);cl.push({xx,yy,sz,parts,d,flat:.45+d*.25})}
 cl.sort((a,b)=>a.d-b.d);c.save();c.globalAlpha=o.a??.95;
 for(const C of cl){const blob=(dx,dy,col,a,k)=>{for(const[px,py,pr]of C.parts){const cx=C.xx+px+dx,cy=C.yy+py*C.flat+dy,R=pr*k,g=c.createRadialGradient(cx,cy,0,cx,cy,R);g.addColorStop(0,rgba(col,a));g.addColorStop(.6,rgba(col,a*.8));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(cx-R,cy-R,R*2,R*2)}};
  blob(0,C.sz*.1,shd,.75,1);blob(-C.sz*.03,0,mid,.85,.92);blob(-C.sz*.06,-C.sz*.06,lit,.9,.7)}
 c.restore()}

/* ---------- data ---------- */
const AP={EWR:['New York/Newark',40.69,-74.17,-5,'Newark Liberty Intl'],JFK:['New York',40.64,-73.78,-5,'John F. Kennedy Intl'],LGA:['New York',40.78,-73.87,-5,'LaGuardia'],BOS:['Boston',42.36,-71.01,-5,'Logan Intl'],PHL:['Philadelphia',39.87,-75.24,-5,'Philadelphia Intl'],DCA:['Washington',38.85,-77.04,-5,'Reagan National'],ATL:['Atlanta',33.64,-84.43,-5,'Hartsfield-Jackson'],MIA:['Miami',25.79,-80.29,-5,'Miami Intl'],MCO:['Orlando',28.43,-81.31,-5,'Orlando Intl'],ORD:['Chicago',41.98,-87.9,-6,"O'Hare Intl"],DFW:['Dallas',32.9,-97.04,-6,'Dallas/Fort Worth'],DEN:['Denver',39.86,-104.67,-7,'Denver Intl'],LAX:['Los Angeles',33.94,-118.41,-8,'Los Angeles Intl'],SFO:['San Francisco',37.62,-122.38,-8,'San Francisco Intl'],SEA:['Seattle',47.45,-122.31,-8,'Seattle-Tacoma'],HNL:['Honolulu',21.32,-157.92,-10,'Daniel K. Inouye'],YYZ:['Toronto',43.68,-79.63,-5,'Pearson Intl'],MEX:['Mexico City',19.44,-99.07,-6,'Benito Juárez'],LHR:['London',51.47,-.45,0,'Heathrow'],CDG:['Paris',49.01,2.55,1,'Charles de Gaulle'],AMS:['Amsterdam',52.31,4.76,1,'Schiphol'],BCN:['Barcelona',41.3,2.08,1,'El Prat'],FCO:['Rome',41.8,12.25,1,'Fiumicino'],DXB:['Dubai',25.25,55.36,4,'Dubai Intl'],DEL:['Delhi',28.56,77.1,5.5,'Indira Gandhi Intl'],BLR:['Bengaluru',13.2,77.71,5.5,'Kempegowda Intl'],BOM:['Mumbai',19.09,72.87,5.5,'Chhatrapati Shivaji'],SIN:['Singapore',1.36,103.99,8,'Changi'],HKG:['Hong Kong',22.31,113.92,8,'Hong Kong Intl'],PVG:['Shanghai',31.14,121.81,8,'Pudong Intl'],ICN:['Seoul',37.46,126.44,9,'Incheon Intl'],HND:['Tokyo',35.55,139.78,9,'Haneda'],SYD:['Sydney',-33.94,151.18,11,'Kingsford Smith'],GIG:['Rio de Janeiro',-22.81,-43.25,-3,'Galeão Intl'],CAI:['Cairo',30.12,31.41,2,'Cairo Intl'],IST:['Istanbul',41.26,28.74,3,'Istanbul Airport'],ATH:['Athens',37.94,23.94,2,'Athens Intl'],KUL:['Kuala Lumpur',2.74,101.71,8,'KL Intl']};
const HUBS=['ORD','ATL','DFW','DEN','BOS','MIA','SFO','SEA','YYZ','LAX','LHR','CDG','AMS','DXB','ICN','HKG'];
function dist(a,b){const r=Math.PI/180,dl=(b[1]-a[1])*r,dn=(b[2]-a[2])*r;const q=Math.sin(dl/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin(dn/2)**2;return 6371*2*Math.asin(Math.sqrt(q))}
const aircraft=km=>km<1400?'Airbus A320neo':km<3200?'Boeing 737 MAX 8':km<4800?'Boeing 757-200':km<9500?'Boeing 787-9':'Boeing 777-300ER';
function mkLeg(a,b){const km=dist(AP[a],AP[b]);return{f:a,t:b,km,dur:Math.round((km/780+.6)*12)*300,no:'NE '+(100+hash(a+b)%880),ac:aircraft(km)}}

const LINES={
 '7':{c:'#b933ad',name:'Flushing Local',st:['34 St–Hudson Yards','Times Sq–42 St','5 Av','Grand Central–42 St','Vernon Blvd–Jackson Av','Hunters Point Av','Court Sq','Queensboro Plaza','33 St–Rawson St','40 St–Lowery St','46 St–Bliss St','52 St','61 St–Woodside','69 St','74 St–Broadway','82 St–Jackson Hts','90 St–Elmhurst Av','Junction Blvd','103 St–Corona Plaza','111 St','Mets–Willets Point','Flushing–Main St'],out:i=>i>=6},
 'L':{c:'#a7a9ac',name:'14 St–Canarsie Local',st:['8 Av','6 Av','Union Sq–14 St','3 Av','1 Av','Bedford Av','Lorimer St','Graham Av','Grand St','Montrose Av','Morgan Av','Jefferson St','DeKalb Av','Myrtle–Wyckoff Avs','Halsey St','Wilson Av','Bushwick Av–Aberdeen St','Broadway Junction','Atlantic Av','Sutter Av','Livonia Av','New Lots Av','East 105 St','Canarsie–Rockaway Pkwy'],out:i=>i>=17},
 '1':{c:'#ee352e',name:'Broadway–7 Av Local',st:['South Ferry','Rector St','WTC Cortlandt','Chambers St','Franklin St','Canal St','Houston St','Christopher St–Stonewall','14 St','18 St','23 St','28 St','34 St–Penn Station','Times Sq–42 St','50 St','59 St–Columbus Circle','66 St–Lincoln Center','72 St','79 St','86 St','96 St','103 St','Cathedral Pkwy (110 St)','116 St–Columbia University','125 St','137 St–City College','145 St','157 St','168 St–Washington Hts','181 St','191 St','Dyckman St','207 St','215 St','Marble Hill–225 St','231 St','238 St','Van Cortlandt Park–242 St'],out:i=>i===24||i>=31},
 'PATH':{c:'#0a63ad',name:'Newark – World Trade Center',st:['Newark Penn Station','Harrison','Journal Square','Grove Street','Exchange Place','World Trade Center'],out:i=>i<=1}
};
const bullet=(k,sm)=>k==='PATH'?`<span class="bul p" style="background:#0a63ad">PATH</span>`:`<span class="bul${sm?' sm':''}" style="background:${LINES[k].c}">${k}</span>`;

const BRK={
 flight:[{name:'Beverage service',msg:'The cart is coming down the aisle. Drink some water and stretch your legs.',kind:'cart'},{name:'Meal service',msg:'Dinner is served. Put the books away and eat something.',kind:'cart'},{name:'Seatbelt sign is off',msg:'You are free to move about the cabin. Walk around for a few minutes.'},{name:'Turbulence',msg:'The captain has turned on the seatbelt sign. Close your eyes, breathe slowly and roll your shoulders.',kind:'turb',d:180}],
 subway:[{name:'Train held at the station',msg:'We are being held momentarily by the train dispatcher. Stand up and stretch.'},{name:'Doors open, long dwell',msg:'This train will stay here for a few minutes. Rest your eyes and refill your water.'}],
 city:[{name:'Golden hour',msg:'The light is turning warm. Look out a real window for a minute.'},{name:'The sun just set',msg:'Stand up, stretch and grab a snack.'},{name:'Streetlights are coming on',msg:'Walk around the room and rest your eyes.'},{name:'Blue hour',msg:'Refill your water and settle in for the night stretch.'}],
 hotel:[{name:'Room service is here',msg:'Your order just arrived at the door. Eat something and step away.'},{name:'Ice machine run',msg:'Walk down the hall, stretch your legs and get some water.'},{name:'Balcony break',msg:'Open a window or step outside for some air.'},{name:'Turndown service',msg:'Housekeeping is fluffing the pillows. Tidy your desk and stretch.'}],
 window:[{name:'Look outside',msg:'Rest your eyes on something far away and stretch your neck.'},{name:'Tea break',msg:'Put the kettle on and stretch while it heats.'}],
 beach:[{name:'Flip over',msg:'Time to turn over. Stand up, stretch and reset.'},{name:'Reapply SPF',msg:'Sunscreen check. Drink some water too.'},{name:'Quick swim',msg:'Go cool off. Walk around for a few minutes.'},{name:'Snack from the cooler',msg:'Grab something to eat and take a breather.'}],
 cafe:[{name:'Refill',msg:'Your cup is empty. Go get a refill and stretch on the way.'},{name:'Pastry run',msg:'Something fresh just came out of the oven. Take a real break.'},{name:'Stretch by the window',msg:'Stand up and watch the street for a minute.'}]
};
const RH=[[25,5],[50,10],[90,15]];
const LENS=[25,45,60,90,120,180,240];
function fillSegs(total,rh,list,start=0){const f=rh[0]*60,b=rh[1]*60,out=[];let left=total,j=start;while(left>0){if(left<=f+b+300){out.push({k:'f',d:left});break}out.push({k:'f',d:f});const n=list[j++%list.length];const bd=n.d||b;out.push({k:'b',d:bd,...n});left-=f+bd}return{segs:out,j}}

/* ---------- sound ---------- */
let AC=null,SND=null,sndOn=LS.get('snd',true);
const BUF={};
function noiseBuf(type){if(BUF[type])return BUF[type];const n=AC.sampleRate*4,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let l=0,p=[0,0,0];for(let i=0;i<n;i++){const w=Math.random()*2-1;if(type==='brown'){l=(l+.02*w)/1.02;d[i]=l*3.5}else if(type==='pink'){p[0]=.997*p[0]+w*.029;p[1]=.985*p[1]+w*.032;p[2]=.95*p[2]+w*.048;d[i]=(p[0]+p[1]+p[2]+w*.1)*.55}else d[i]=w*.5}return BUF[type]=b}
const SP={flight:{t:'brown',f:'lowpass',q:480,g:.5},subway:{t:'brown',f:'lowpass',q:340,g:.22},city:{t:'brown',f:'lowpass',q:650,g:.16},hotel:{t:'brown',f:'lowpass',q:220,g:.14},window:{t:'pink',f:'bandpass',q:2400,g:.3},beach:{t:'pink',f:'lowpass',q:900,g:.45,lfo:.11},cafe:{t:'pink',f:'bandpass',q:700,g:.28}};
function startSound(mode,cfg){stopSound();if(!sndOn)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();let P={...SP[mode]};if(mode==='window'){if(['snowy','sunny','cloudy','foggy'].includes(cfg.weather))P={t:'brown',f:'lowpass',q:300,g:.1};if(cfg.weather==='storm')P.g=.22;if(cfg.weather==='rainy')P.g=.14}const src=AC.createBufferSource();src.buffer=noiseBuf(P.t);src.loop=true;const f=AC.createBiquadFilter();f.type=P.f;f.frequency.value=P.q;f.Q.value=.6;const g=AC.createGain();g.gain.value=P.g;src.connect(f).connect(g).connect(AC.destination);SND={src,g,f,base:P.g,fq:P.q};if(P.lfo){const o=AC.createOscillator(),og=AC.createGain();o.frequency.value=P.lfo;og.gain.value=P.g*.7;o.connect(og).connect(g.gain);o.start();SND.o=o}src.start();if(typeof startLayers==='function')startLayers(mode,cfg)}catch(e){SND=null}}
function stopSound(){if(typeof AUD!=='undefined')AUD.stop();if(SND){try{SND.src.stop();SND.o&&SND.o.stop()}catch(e){}SND=null}}
function chime(hi){if(!sndOn||!AC)return;try{const t0=AC.currentTime;(hi?[880,660]:[660,880]).forEach((fq,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=fq;g.gain.setValueAtTime(0,t0+i*.45);g.gain.linearRampToValueAtTime(.16,t0+i*.45+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+i*.45+1.4);o.connect(g).connect(AC.destination);o.start(t0+i*.45);o.stop(t0+i*.45+1.5)})}catch(e){}}
/* smooth shake: sum of sines */
const shake=(t,a,f=1)=>[a*(Math.sin(t*2.1*f)*.6+Math.sin(t*5.3*f+1.7)*.3+Math.sin(t*11.7*f+.4)*.1),a*(Math.sin(t*2.7*f+.9)*.6+Math.sin(t*6.1*f+2.2)*.3+Math.sin(t*13.1*f)*.1)];

/* ---------- hotspots (screen-space rects registered while drawing) ---------- */
let HS=[];
function hs(c,id,x,y,w,h){const m=c.getTransform(),d=DPR(),x0=(m.a*x+m.c*y+m.e)/d,y0=(m.b*x+m.d*y+m.f)/d,x1=(m.a*(x+w)+m.c*(y+h)+m.e)/d,y1=(m.b*(x+w)+m.d*(y+h)+m.f)/d;HS.push({id,x:Math.min(x0,x1),y:Math.min(y0,y1),w:Math.abs(x1-x0),h:Math.abs(y1-y0)})}
function hitHS(x,y){for(let i=HS.length-1;i>=0;i--){const q=HS[i];if(x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h)return q}return null}
let ASK=null,sayT=0;
function ask(who,msg,opts,cb){const a=document.getElementById('ask');if(!a)return;clearTimeout(sayT);ASK={opts,cb};a.innerHTML=`<div class="askc"><small>${esc(who)}</small><p>${esc(msg)}</p><div class="opts">${opts.map((o,i)=>`<button class="btn" data-act="ans" data-v="${i}">${esc(o)}</button>`).join('')}</div></div>`}
function say(who,msg){const a=document.getElementById('ask');if(!a)return;ASK=null;clearTimeout(sayT);a.innerHTML=`<div class="askc"><small>${esc(who)}</small><p>${esc(msg)}</p></div>`;sayT=setTimeout(()=>{if(!ASK)a.innerHTML=''},4500)}
