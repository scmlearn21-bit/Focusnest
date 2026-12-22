/* Focusnest: immersive 3D worlds. Real perspective geometry, materials, lighting and camera motion. */
(() => {
  'use strict';
  if (!window.THREE || !window.SC) return;
  const T = window.THREE;
  const worlds = new WeakMap();
  const M = (color, roughness=.65, metalness=0, extra={}) => new T.MeshStandardMaterial({color,roughness,metalness,...extra});
  const box = (g,x,y,z,w,h,d,m,rx=0,ry=0,rz=0) => { const o=new T.Mesh(new T.BoxGeometry(w,h,d),m); o.position.set(x,y,z); o.rotation.set(rx,ry,rz); o.castShadow=true; o.receiveShadow=true; g.add(o); return o; };
  const cyl = (g,x,y,z,rt,rb,h,m,seg=32) => { const o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o; };
  const sphere = (g,x,y,z,r,m,sx=1,sy=1,sz=1) => { const o=new T.Mesh(new T.SphereGeometry(r,28,20),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o; };
  const matWood=M(0x79543b,.62), darkWood=M(0x392b25,.55), brass=M(0xb9955c,.25,.82), cream=M(0xe8dfd1,.85), glass=new T.MeshPhysicalMaterial({color:0x91c6e5,roughness:.08,metalness:.1,transmission:.35,transparent:true,opacity:.62,thickness:.3}), green=M(0x315b48,.8), leaf=M(0x527b52,.75), black=M(0x161b22,.32,.55);
  function makeRoom(kind){
    const scene=new T.Scene();
    const palettes={hotel:[0x17202d,0x8d7967,0x3b2c27],cafe:[0x24211f,0x76523b,0x3b2b22],flight:[0x91b7d4,0xe5e4df,0x24354a],subway:[0x19222d,0xcbd0d2,0x31576a],beach:[0xf1c98f,0xd6b77f,0x277c9a],window:[0x27394d,0xd8d1c6,0x69513e],city:[0x111b2b,0x43546b,0x27384b]};
    const p=palettes[kind]||palettes.hotel; scene.background=new T.Color(p[0]); scene.fog=new T.FogExp2(p[0],kind==='flight'?.012:.025);
    const camera=new T.PerspectiveCamera(48,1,.1,180); camera.position.set(0,3.2,10.8); camera.lookAt(0,1.6,-2.4);
    const hemi=new T.HemisphereLight(0xe7f1ff,0x4b3a30,kind==='flight'?.95:.62);scene.add(hemi);
    const sun=new T.DirectionalLight(kind==='hotel'||kind==='cafe'?0xffd5a0:0xd8eaff,kind==='hotel'||kind==='cafe'?3.1:2.5);sun.position.set(-5,10,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-14;sun.shadow.camera.right=14;sun.shadow.camera.top=12;sun.shadow.camera.bottom=-12;sun.shadow.bias=-.00025;sun.shadow.radius=5;scene.add(sun);
    const fill=new T.PointLight(kind==='hotel'||kind==='cafe'?0xffb76a:0x8dcaff,kind==='hotel'||kind==='cafe'?48:28,24);fill.position.set(2,4,-2);scene.add(fill);
    const root=new T.Group();scene.add(root); const animated=[];
    const floorMat=kind==='flight'?M(0x4b5662,.9):kind==='beach'?M(0xd9bc87,.95):matWood;
    box(root,0,-.16,-3,18,.3,28,floorMat);
    if(kind!=='beach'){
      box(root,0,6,-9,18,.22,18,M(0x282b31,.95));
      box(root,-9,3,-3,.22,6,28,M(p[1],.92));box(root,9,3,-3,.22,6,28,M(p[1],.92));
      box(root,0,3,-12,18,6,.22,M(p[1],.92));
      // Architectural wall panels and warm brass trim
      for(let x=-8;x<=8;x+=2) box(root,x,3,-11.86,.035,5.7,.035,brass);
      box(root,0,.02,-3,18,.08,28,M(0x28272a,.9));
    }
    // Panoramic window with a real frame and layered skyline
    const wx=kind==='flight'?-2.82:0, wz=kind==='flight'?-5.5:-11.82, ww=kind==='flight'?1.7:8.1, wh=kind==='flight'?2.15:3.9, wy=kind==='flight'?3.1:3.35;
    box(root,wx,wy,wz,ww+.3,wh+.3,.22,black);box(root,wx,wy,wz+.13,ww,wh,.07,glass);
    box(root,wx-ww/2,wy,wz+.2,.09,wh,.16,brass);box(root,wx+ww/2,wy,wz+.2,.09,wh,.16,brass);box(root,wx,wy-wh/2,wz+.2,ww,.09,.16,brass);box(root,wx,wy+wh/2,wz+.2,ww,.09,.16,brass);
    box(root,wx,wy,wz+.22,.045,wh,.13,brass);box(root,wx,wy,wz+.22,ww,.045,.13,brass);
    if(kind==='city'||kind==='hotel'||kind==='cafe'||kind==='window'){
      for(let i=0;i<22;i++){const x=-4.1+(i%11)*.82,h=1.1+(i*17%13)*.19;box(root,x,.9+h/2,-11.68,.55,h,.12,M([0x34465d,0x536174,0x29394d][i%3],.8));for(let y=1;y<h+.3;y+=.48)box(root,x-.14,y,-11.59,.09,.13,.025,M(0xffd18b,.3,0,{emissive:0xffa83d,emissiveIntensity:.7}));}
    } else if(kind==='beach'){
      box(root,0,1.2,-11.65,8,2.4,.08,M(0x2e8ca4,.2,.1));
      for(let i=0;i<8;i++){const wv=new T.Mesh(new T.TorusGeometry(1.2+i*.45,.025,8,64),M(0xdaf4ed,.25));wv.rotation.x=Math.PI/2;wv.position.set(-3+i*.8,1.18,-11.5);root.add(wv);animated.push({o:wv,kind:'wave',phase:i});}
    }
    // Full-size desk with beveled-looking legs, drawers, hardware
    const deskZ=1.2;box(root,0,1.42,deskZ,5.3,.22,2.2,matWood);box(root,0,1.27,deskZ,4.9,.1,1.9,darkWood);
    for(const x of [-2.35,2.35]){box(root,x,.68,deskZ-.78,.16,1.35,.16,brass);box(root,x,.68,deskZ+.78,.16,1.35,.16,brass);}
    box(root,-1.65,.92,deskZ,1.05,.65,1.55,darkWood);for(let y=.72;y<1.2;y+=.22){box(root,-1.65,y,deskZ-.79,.91,.035,.025,brass);sphere(root,-1.65,y,deskZ-.84,.035,brass);}
    // Monitor, stand, keyboard, mouse, notebooks and desk accessories
    box(root,.45,2.55,.25,2.35,1.42,.12,black);box(root,.45,2.55,.325,2.18,1.25,.035,M(0x101d2b,.22,.2,{emissive:0x173b5b,emissiveIntensity:.55}));
    const screenGlow=new T.PointLight(0x6bbdff,4,3);screenGlow.position.set(.45,2.5,.75);root.add(screenGlow);
    box(root,.45,1.82,.28,.16,.34,.16,brass);box(root,.45,1.64,.28,.78,.07,.42,black);
    box(root,.15,1.57,1.08,1.45,.045,.46,M(0x242a32,.4,.2));for(let i=0;i<5;i++)box(root,-.5+i*.27,1.598,1.08, .018,.008,.34,M(0x8996a4));
    sphere(root,1.22,1.62,1.05,.12,black,1,.5,1.4);box(root,-1.25,1.58,1.12,.65,.08,.86,M(0x6b4534));
    for(let i=0;i<3;i++)box(root,-1.25,1.64+i*.015,1.12,.56,.018,.76,M([0xe9dfca,0x8b5e46,0x263b4b][i]));
    // Articulated desk lamp with glowing shade
    cyl(root,2,1.56,.7,.23,.23,.08,brass);cyl(root,2,1.98,.7,.035,.035,.78,brass);const arm=box(root,1.78,2.32,.7,.55,.045,.045,brass,0,0,-.55);cyl(root,1.55,2.48,.7,.12,.27,.25,M(0xe5c58f,.3,0,{emissive:0xffbd70,emissiveIntensity:.6}));const lamp=new T.SpotLight(0xffcb86,75,8,.55,.5,1.5);lamp.position.set(1.55,2.42,.7);lamp.target.position.set(.3,1.2,.4);root.add(lamp,lamp.target);
    // A proper swivel chair: seat, back, arms, post, five legs and casters
    const chairZ=4.25;box(root,0,1.05,chairZ,.95,.24,.95,M(0x293b50,.88));box(root,0,1.82,chairZ+.42,.95,1.45,.22,M(0x293b50,.88),-.12);for(const x of [-.62,.62]){cyl(root,x,1.42,chairZ,.055,.055,.75,black);box(root,x,1.38,chairZ,.13,.12,.95,black);}
    cyl(root,0,.52,chairZ,.1,.1,.82,brass);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;box(root,Math.cos(a)*.48,.16,chairZ+Math.sin(a)*.48,.72,.09,.12,black,0,-a,0);sphere(root,Math.cos(a)*.78,.12,chairZ+Math.sin(a)*.78,.12,black,.85,.85,.85);}
    // Bookshelf and individually modeled books
    box(root,-6,2.4,-7.5,2.3,4.8,.55,darkWood);for(let y=.65;y<4.7;y+=1.05)box(root,-6,y,-7.15,2.18,.08,.72,brass);
    const bookColors=[0x8b4e43,0x344b61,0xc5a16a,0x526b55,0x6d526e,0xb6a58c];
    for(let shelf=0;shelf<4;shelf++)for(let i=0;i<7;i++){const h=.55+(i*7%4)*.1;box(root,-6.88+i*.29,.72+shelf*1.05+h/2,-7.12,.2,h,.43,M(bookColors[(i+shelf)%bookColors.length],.8),0,(i%3-1)*.035,0);}
    // Large leafy indoor plant, pot, soil and curved stems
    cyl(root,5,.43,-1.8,.46,.58,.82,M(0x8b5b43,.85));cyl(root,5,.86,-1.8,.43,.43,.07,M(0x30251e));
    for(let i=0;i<9;i++){const a=i*2.4;const leafMesh=new T.Mesh(new T.SphereGeometry(.48,16,12),leaf);leafMesh.position.set(5+Math.cos(a)*.48,1.65+(i%3)*.32,-1.8+Math.sin(a)*.42);leafMesh.scale.set(.32,.12,.68);leafMesh.rotation.y=a;leafMesh.rotation.z=Math.cos(a)*.55;leafMesh.castShadow=true;root.add(leafMesh);}
    // Ceiling pendant and warm practical lighting
    cyl(root,0,5.4,-1,.025,.025,1.1,brass);const shade=new T.Mesh(new T.ConeGeometry(.62,.48,40,1,true),M(0xc9a875,.35,.45,{side:T.DoubleSide}));shade.position.set(0,4.85,-1);root.add(shade);const pendant=new T.PointLight(0xffc98b,42,12);pendant.position.set(0,4.55,-1);root.add(pendant);
    // Rug, stitched border and floor detail
    box(root,0,.012,2.6,8,.025,5.4,M(kind==='flight'?0x45586c:0x333c49,.98));for(const z of [0,5.2])box(root,0,.03,z,7.8,.012,.045,brass);for(const x of [-3.9,3.9])box(root,x,.03,2.6,.045,.012,5.2,brass);
    // Atmospheric dust motes in the sunbeam
    const dustGeo=new T.BufferGeometry(),dust=[];for(let i=0;i<150;i++)dust.push((Math.random()-.5)*13,Math.random()*5,(Math.random()-.5)*13-2);dustGeo.setAttribute('position',new T.Float32BufferAttribute(dust,3));const dustMat=new T.PointsMaterial({color:0xffe0ad,size:.025,transparent:true,opacity:.5,depthWrite:false});const motes=new T.Points(dustGeo,dustMat);root.add(motes);animated.push({o:motes,kind:'dust'});
    return {scene,camera,root,animated,fill,kind,baseCamera:camera.position.clone()};
  }
  function attach(canvas,kind){if(worlds.has(canvas))return worlds.get(canvas);const state=makeRoom(kind);const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.setClearColor(0x111923);renderer.domElement.className='focusnest-real-3d';Object.assign(renderer.domElement.style,{position:'absolute',inset:'0',width:'100%',height:'100%',zIndex:'2',pointerEvents:'none',display:'block'});const parent=canvas.parentElement;if(getComputedStyle(parent).position==='static')parent.style.position='relative';parent.appendChild(renderer.domElement);canvas.style.opacity='0';canvas.style.zIndex='1';state.renderer=renderer;state.canvas=canvas;state.parent=parent;worlds.set(canvas,state);return state;}
  function render(c,w,h,I,cfg,kind){if(!c.canvas)return;const s=attach(c.canvas,kind);const width=Math.max(1,c.canvas.clientWidth||w),height=Math.max(1,c.canvas.clientHeight||h);s.renderer.setSize(width,height,false);s.camera.aspect=width/height;s.camera.updateProjectionMatrix();const t=(I&&I.t)||0;s.camera.position.x=Math.sin(t*.09)*.22+(cfg&&cfg.side==='R'?.08:0);s.camera.position.y=3.2+Math.sin(t*.17)*.035;s.camera.lookAt(Math.sin(t*.08)*.12,1.55,-2.4);s.root.rotation.y=Math.sin(t*.055)*.018;s.animated.forEach(a=>{if(a.kind==='wave')a.o.scale.setScalar(1+Math.sin(t*.7+a.phase)*.035);if(a.kind==='dust')a.o.rotation.y=t*.012;});if(kind==='hotel'||kind==='cafe')s.fill.intensity=46+Math.sin(t*.7)*2;s.renderer.render(s.scene,s.camera);}
  Object.keys(SC).forEach(kind=>{if(typeof SC[kind]?.draw!=='function')return;SC[kind].draw=function(c,w,h,I,cfg){render(c,w,h,I,cfg,kind);};SC[kind].draw.__focusnestReal3D=true;});
  window.addEventListener('beforeunload',()=>document.querySelectorAll('.focusnest-real-3d').forEach(e=>e.remove()));
})();
