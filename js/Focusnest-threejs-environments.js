/* Focusnest — procedural Three.js environments
   Keeps the original 2D canvas underneath for existing pointer interactions.
   Three.js canvas is a visual layer only. */
(() => {
  'use strict';
  if (!window.SC || !window.THREE) {
    console.error('Focusnest 3D: Three.js or SC was not loaded.');
    return;
  }
  const T = window.THREE;
  const active = new WeakMap();
  const mat=(color,roughness=.72,metalness=0,extra={}) =>
    new T.MeshStandardMaterial({color,roughness,metalness,...extra});
  const box=(g,x,y,z,w,h,d,m) => {
    const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);
    o.position.set(x,y,z); g.add(o); return o;
  };
  const sphere=(g,x,y,z,r,m,sx=1,sy=1,sz=1) => {
    const o=new T.Mesh(new T.SphereGeometry(r,24,16),m);
    o.position.set(x,y,z); o.scale.set(sx,sy,sz); g.add(o); return o;
  };
  const cyl=(g,x,y,z,rt,rb,h,m,rad=24) => {
    const o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,rad),m);
    o.position.set(x,y,z); g.add(o); return o;
  };
  const plane=(g,x,y,z,w,h,m) => {
    const o=new T.Mesh(new T.PlaneGeometry(w,h),m);
    o.position.set(x,y,z); g.add(o); return o;
  };
  function texture(draw,w=512,h=512){
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    const x=c.getContext('2d'); draw(x,w,h);
    const tx=new T.CanvasTexture(c);
    tx.colorSpace=T.SRGBColorSpace;
    tx.wrapS=tx.wrapT=T.RepeatWrapping;
    tx.anisotropy=4;
    return tx;
  }
  const fabric=texture((c,w,h)=>{
    c.fillStyle='#34445a';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=5){c.fillStyle='rgba(255,255,255,.035)';c.fillRect(0,y,w,1)}
    for(let x=0;x<w;x+=7){c.fillStyle='rgba(0,0,0,.06)';c.fillRect(x,0,1,h)}
  });
  const wood=texture((c,w,h)=>{
    c.fillStyle='#79563b';c.fillRect(0,0,w,h);
    for(let i=0;i<36;i++){c.strokeStyle=`rgba(35,17,8,${.08+Math.random()*.13})`;c.lineWidth=1+Math.random()*3;c.beginPath();let y=Math.random()*h;c.moveTo(0,y);c.bezierCurveTo(w*.3,y-12,w*.7,y+12,w,y+Math.random()*8);c.stroke()}
  });
  const carpet=texture((c,w,h)=>{
    c.fillStyle='#343b48';c.fillRect(0,0,w,h);
    for(let i=0;i<2600;i++){c.fillStyle=Math.random()>.5?'rgba(255,255,255,.045)':'rgba(0,0,0,.08)';c.fillRect(Math.random()*w,Math.random()*h,2,2)}
  });
  function baseScene(kind){
    const scene=new T.Scene();
    const bg={flight:0x91b8d7,subway:0x171e28,hotel:0x202638,cafe:0x27313b,beach:0xe6ad78,window:0x8298b1,city:0x24364c}[kind]||0x253044;
    scene.background=new T.Color(bg);
    const camera=new T.PerspectiveCamera(58,1,.1,180);
    camera.position.set(0,2.25,8.6); camera.lookAt(0,1.8,-4);
    scene.add(new T.HemisphereLight(0xdceaff,0x34313b,kind==='flight'?.95:.72));
    const key=new T.DirectionalLight(kind==='hotel'||kind==='cafe'?0xffd4a0:0xffffff,kind==='hotel'||kind==='cafe'?2.1:1.65);
    key.position.set(-4,8,5);scene.add(key);
    const fill=new T.PointLight(kind==='hotel'||kind==='cafe'?0xffb96e:0xa6d8ff,kind==='hotel'||kind==='cafe'?32:18,24);
    fill.position.set(2.5,4,1);scene.add(fill);
    const root=new T.Group();scene.add(root);
    return {scene,camera,root,key,fill,kind,animated:[]};
  }
  function windowFrame(g,x,y,z,w,h){
    const dark=mat(0x202a36,.38,.55),trim=mat(0x8d9aa4,.32,.72);
    box(g,x-w/2,y,z,w+.18,h+.18,.12,dark);
    box(g,x-w/2,y,z+.075,.055,h,.08,trim);
    box(g,x+w/2,y,z+.075,.055,h,.08,trim);
    box(g,x,y-h/2,z+.075,w,.055,.08,trim);
    box(g,x,y+h/2,z+.075,w,.055,.08,trim);
  }
  function makeFlight(s){
    const g=s.root,navy=mat(0x25364c),seat=new T.MeshStandardMaterial({map:fabric,roughness:.88}),
      ivory=mat(0xd9d5cc),metal=mat(0x9ba8b1,.27,.8),screen=mat(0x172b40,.25,.25,{emissive:0x142c49,emissiveIntensity:.7});
    box(g,0,-.12,-4,5.8,.22,18,mat(0x424b56,.9));
    box(g,0,4.55,-4,5.8,.2,18,ivory);
    box(g,-2.9,2.1,-4,.16,4.8,18,ivory);box(g,2.9,2.1,-4,.16,4.8,18,ivory);
    for(let row=0;row<5;row++){
      const z=2-row*3;
      for(const x of [-1.75,0,1.75]){
        box(g,x,1.13,z,.95,1.55,.85,seat);
        const back=box(g,x,1.95,z-.28,.98,1.65,.42,seat);back.rotation.x=-.08;
        box(g,x,1.1,z+.48,.96,.12,.85,navy);
        box(g,x,2.78,z-.08,.78,.42,.045,screen);
        box(g,x,2.76,z+.02,.72,.35,.018,mat(0x24415b,.3,.1,{emissive:0x102d48,emissiveIntensity:.8}));
        for(const side of [-1,1]) cyl(g,x+side*.55,1.7,z,.045,.045,1.15,metal,12);
      }
    }
    for(const x of [-2.25,2.25]){
      box(g,x,3.65,-4,1.05,.65,17,ivory);
      box(g,x+(x<0?.52:-.52),3.33,-4,.035,.055,17,metal);
      for(let i=0;i<8;i++)sphere(g,x,3.28,-11+i*2,.045,mat(0xffe2a6,.25,0,{emissive:0xffc36a,emissiveIntensity:1.5}));
    }
    for(let i=0;i<6;i++){
      const z=2-i*2.8;
      windowFrame(g,-2.79,2.65,z,1.15,1.65);
      const sky=mat(0x8cc6ef,.22,.05,{emissive:0x183b58,emissiveIntensity:.25});
      const pane=plane(g,-2.78,2.65,z-.08,1.05,1.55,sky);pane.rotation.y=Math.PI/2;
      windowFrame(g,2.79,2.65,z,1.15,1.65);
      const pane2=plane(g,2.78,2.65,z-.08,1.05,1.55,sky);pane2.rotation.y=-Math.PI/2;
    }
    box(g,0,3.98,-4,5.4,.13,18,mat(0xe6e4df));
    box(g,0,.005,-4,1.25,.035,18,new T.MeshStandardMaterial({map:carpet,roughness:1}));
    return s;
  }
  function makeTrain(s){
    const g=s.root,wall=mat(0xd7dce0,.55),steel=mat(0x8d9aa4,.25,.8),seat=mat(0x31566a,.85),glass=mat(0x6389a5,.2,.15,{transparent:true,opacity:.68});
    box(g,0,-.08,-4,5.8,.18,19,mat(0x303943,.9));
    box(g,0,4.45,-4,5.8,.2,19,wall);
    box(g,-2.9,2,-4,.16,4.8,19,wall);box(g,2.9,2,-4,.16,4.8,19,wall);
    for(let side of [-1,1]){
      for(let i=0;i<5;i++){
        const z=2-i*3.4,x=side*2.55;
        box(g,x,1.15,z,.62,.72,1.65,seat);
        box(g,x,1.85,z-.55,.65,1.25,.35,seat);
        box(g,side*2.88,2.75,z,.05,1.45,1.95,glass);
        box(g,side*2.82,2.75,z,.1,1.58,2.08,steel);
      }
      box(g,side*2.45,3.8,-4,.6,.35,18,wall);
      for(let i=0;i<10;i++){
        const z=3-i*1.5,x=side*(.5+(i%2)*.35);
        cyl(g,x,3.65,z,.025,.025,.62,steel,10);
        const handle=new T.Mesh(new T.TorusGeometry(.13,.025,8,16,Math.PI),steel);
        handle.rotation.x=Math.PI;handle.position.set(x,3.27,z);g.add(handle);
      }
    }
    for(let z=2;z>-15;z-=4){
      box(g,0,3.9,z,1.5,.12,.12,steel);
      box(g,0,3.45,z,1.15,.07,.08,mat(0xfff0cf,.3,0,{emissive:0xffd99a,emissiveIntensity:1.1}));
    }
    box(g,0,2.1,-14,2.2,3.8,.18,mat(0x687984));
    box(g,0,2.1,-13.88,1.8,3.3,.08,glass);
    return s;
  }
  function makeHotel(s){
    const g=s.root,wall=mat(0x88766d),floor=new T.MeshStandardMaterial({map:wood,roughness:.8}),linen=mat(0xe8e0d4),dark=mat(0x3d3030),gold=mat(0xb89a62,.28,.65);
    box(g,0,-.12,-3,10,.2,18,floor);
    box(g,0,4.7,-3,10,.2,18,mat(0x5b4a46));
    box(g,-5,2,-3,.2,4.5,18,wall);box(g,5,2,-3,.2,4.5,18,wall);
    box(g,-1.6,.45,-1.2,3.1,.55,4,mat(0x4a3430));
    box(g,-1.6,.83,-1.2,3.15,.35,4.05,linen);
    box(g,-1.6,1.04,-.4,3.05,.22,2.35,mat(0xc9c1b8));
    for(let x of [-2.45,-.8])box(g,x,1.12,-2.65,1.25,.22,.75,mat(0xf4eee5));
    box(g,-1.6,1.35,-3.2,3.5,1.7,.18,dark);
    box(g,2.5,.85,-1.3,2.4,.16,1.1,floor);
    box(g,2.5,.95,-1.3,2.2,.08,.95,gold);
    box(g,0,2.7,-11,4.3,3.1,.2,mat(0x202b3d));
    box(g,0,2.7,-10.86,4,2.8,.06,mat(0x537b9a,.25,.05,{emissive:0x1b3858,emissiveIntensity:.5}));
    for(let i=0;i<12;i++){
      const x=-1.8+(i%6)*.7,z=-10.78;
      box(g,x,.7+(i%4)*.25,z,.38,1.4+(i%4)*.5,.08,mat(0x27364a,.65,0,{emissive:0xffc66a,emissiveIntensity:.3}));
      for(let j=0;j<3;j++)box(g,x-.1+j*.1,1+j*.25,z+.05,.035,.045,.02,mat(0xffd28a,.3,0,{emissive:0xffbd55,emissiveIntensity:1}));
    }
    for(let x of [-3.6,1]){
      cyl(g,x,1.1,-2.8,.24,.24,.12,gold);
      cyl(g,x,1.65,-2.8,.035,.035,1,gold,12);
      const shade=new T.Mesh(new T.CylinderGeometry(.25,.4,.42,24),mat(0xffe0a9,.45,0,{emissive:0xffb75e,emissiveIntensity:.8}));
      shade.position.set(x,2.25,-2.8);g.add(shade);
      const light=new T.PointLight(0xffc47c,22,7);light.position.set(x,2.35,-2.8);g.add(light);
    }
    return s;
  }
  function makeCafe(s){
    const g=s.root,wall=mat(0x62534a),woodmat=new T.MeshStandardMaterial({map:wood,roughness:.8}),metal=mat(0x9aa5a8,.28,.8),cream=mat(0xe8d9c3);
    box(g,0,-.12,-3,11,.2,18,woodmat);box(g,0,4.5,-3,11,.2,18,wall);
    box(g,-5.5,2,-3,.2,4.5,18,wall);box(g,5.5,2,-3,.2,4.5,18,wall);
    box(g,0,2.5,-11,5,3,.16,mat(0x8bb4ca,.25,.1));
    for(let x=-2;x<=2;x+=1)box(g,x,2.5,-10.88,.045,3,.1,metal);
    box(g,-2.8,1.1,-3.3,3.8,1.7,1.1,woodmat);
    box(g,-2.8,2,-3.3,3.9,.16,1.2,mat(0x292b2d,.3,.4));
    box(g,-2.7,2.45,-3.65,1.3,.8,.65,metal);
    for(let x of [-3.05,-2.7,-2.35])cyl(g,x,2.08,-3.6,.07,.07,.12,mat(0xb89a62));
    for(let x of [-1,1.8]){
      cyl(g,x,.95,-1,.65,.09,.65,mat(0x76503a));
      cyl(g,x,1.7,-1,.055,.055,1.45,mat(0x302b28));
      box(g,x,2.45,-1,.95,.12,.95,cream);
      for(let j=0;j<4;j++)box(g,x-.3+j*.2,2.52,-1,.035,.02,.7,mat(0xb89a62));
    }
    for(let x of [-3.7,3.7]){
      const lamp=new T.PointLight(0xffc47b,25,9);lamp.position.set(x,3.7,-1);g.add(lamp);
      cyl(g,x,4,-1,.025,.025,.8,metal,12);
      const shade=new T.Mesh(new T.CylinderGeometry(.22,.4,.28,24),mat(0xd4b88a));shade.position.set(x,3.55,-1);g.add(shade);
    }
    return s;
  }
  function makeBeach(s){
    const g=s.root,sand=mat(0xd9b77e),sea=mat(0x287e9b,.25,.1,{transparent:true,opacity:.94}),foam=mat(0xe4f1ed,.35);
    box(g,0,-.15,-5,40,.25,35,sand);box(g,0,-.05,-19,40,.12,22,sea);
    for(let i=0;i<8;i++){
      const wave=new T.Mesh(new T.TorusGeometry(4+i*1.3,.035,6,80),foam);
      wave.rotation.x=Math.PI/2;wave.position.set(-8+i*2,-.005,-13-i*.6);g.add(wave);
      s.animated.push({obj:wave,type:'wave',phase:i});
    }
    for(let x of [-7,7]){
      cyl(g,x,2,-5,.18,.3,4,mat(0x795337));
      for(let j=0;j<6;j++){
        const leaf=new T.Mesh(new T.ConeGeometry(.32,3,8),mat(0x32704b));
        leaf.position.set(x+Math.cos(j)*.8,4.1+Math.sin(j*.8)*.25,-5+Math.sin(j)*.8);
        leaf.rotation.z=Math.cos(j)*.65;leaf.rotation.x=Math.sin(j)*.5;g.add(leaf);
      }
    }
    return s;
  }
  function makeWindow(s){
    const g=s.root,frame=mat(0xeee8df),glass=mat(0x789bb9,.18,.1,{transparent:true,opacity:.8});
    box(g,0,2.2,-5,7,4.6,.35,frame);
    box(g,0,2.2,-4.78,6.55,4.15,.08,glass);
    box(g,0,2.2,-4.7,.1,4.15,.12,frame);
    box(g,0,2.2,-4.68,6.55,.12,.12,frame);
    box(g,0,0,-3,8,.18,4,mat(0x795a43));
    for(let i=0;i<22;i++){
      const drop=sphere(g,-3.1+(i%11)*.62,1+Math.floor(i/11)*1.8,-4.65,.035,mat(0xc9e4f5,.15,.15,{transparent:true,opacity:.65}),.7,2.2,.5);
      s.animated.push({obj:drop,type:'rain',phase:i});
    }
    return s;
  }
  function makeCity(s){
    const g=s.root,ground=mat(0x283542),road=mat(0x171d25);
    box(g,0,-.2,-9,45,.3,50,ground);box(g,0,-.02,-8,9,.08,48,road);
    for(let i=0;i<18;i++){
      const x=(i%6-2.5)*3.1,z=-3-Math.floor(i/6)*8,h=3+(i*7%8);
      box(g,x,h/2,z,2.2,h,2,mat([0x536477,0x746a68,0x394c61][i%3]));
      for(let y=.8;y<h-.4;y+=.8)for(let xx=-.7;xx<.8;xx+=.55)
        box(g,x+xx,y,z+1.02,.24,.32,.035,mat(0xffd18a,.35,0,{emissive:0xffb84d,emissiveIntensity:.6}));
    }
    return s;
  }
  const builders={flight:makeFlight,subway:makeTrain,hotel:makeHotel,cafe:makeCafe,beach:makeBeach,window:makeWindow,city:makeCity};
  function attach(canvas,kind){
    if(active.has(canvas))return active.get(canvas);
    const s=baseScene(kind);(builders[kind]||makeCity)(s);
    const renderer=new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.12;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.domElement.className='focusnest-three-layer';
    Object.assign(renderer.domElement.style,{position:'absolute',inset:'0',width:'100%',height:'100%',zIndex:'2',pointerEvents:'none',display:'block'});
    const parent=canvas.parentElement;
    if(getComputedStyle(parent).position==='static')parent.style.position='relative';
    parent.appendChild(renderer.domElement);
    canvas.style.position='relative';canvas.style.zIndex='1';canvas.style.opacity='0';
    const state={...s,renderer,canvas,parent};
    active.set(canvas,state);
    return state;
  }
  function render(c,w,h,I,cfg,kind){
    const canvas=c.canvas;if(!canvas)return;
    const s=attach(canvas,kind);
    const width=Math.max(1,canvas.clientWidth||w),height=Math.max(1,canvas.clientHeight||h);
    s.renderer.setSize(width,height,false);
    s.camera.aspect=width/height;s.camera.updateProjectionMatrix();
    const t=I&&I.t||0;
    if(kind==='flight'){
      s.root.position.y=Math.sin(t*.45)*.025;
      s.root.rotation.z=Math.sin(t*.13)*.012;
      s.camera.position.x=(cfg&&cfg.side==='R')?.12:-.12;
    }else if(kind==='subway'){
      s.root.position.x=Math.sin(t*.7)*.035;
      s.root.position.y=Math.sin(t*1.4)*.018;
    }else if(kind==='beach'){
      s.animated.forEach(a=>{a.obj.scale.setScalar(1+Math.sin(t*.7+a.phase)*.08);a.obj.position.y=Math.sin(t*.7+a.phase)*.025});
    }else if(kind==='window'){
      s.animated.forEach(a=>{a.obj.position.y=1+((a.phase*.31-t*.22)%3.5+3.5)%3.5});
    }else if(kind==='hotel'||kind==='cafe'){
      s.fill.intensity=(kind==='hotel'?29:25)+Math.sin(t*.8)*1.4;
    }
    s.renderer.render(s.scene,s.camera);
  }
  Object.keys(builders).forEach(kind=>{
    const original=SC[kind]&&SC[kind].draw;
    if(typeof original!=='function')return;
    SC[kind].draw=function(c,w,h,I,cfg){render(c,w,h,I,cfg,kind);};
    SC[kind].draw.__focusnestThree=true;
  });
  window.addEventListener('beforeunload',()=>{
    document.querySelectorAll('.focusnest-three-layer').forEach(el=>el.remove());
  });
})();
