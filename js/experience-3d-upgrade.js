
/* Focusnest — 3D environment finish pack */
(() => {
  'use strict';
  if (typeof SC === 'undefined') return;

  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  const glow=(c,x,y,r,color,alpha)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color.replace('ALPHA',String(alpha)));
    g.addColorStop(1,color.replace('ALPHA','0'));
    c.fillStyle=g;
    c.fillRect(x-r,y-r,r*2,r*2);
  };

  const frame=(c,w,h,t,top,bottom)=>{
    const g=c.createLinearGradient(0,0,w,h);
    g.addColorStop(0,top);
    g.addColorStop(.5,'rgba(255,255,255,0)');
    g.addColorStop(1,bottom);
    c.fillStyle=g;
    c.fillRect(0,0,w,h);

    const v=c.createRadialGradient(
      w*.5,h*.46,Math.min(w,h)*.25,
      w*.5,h*.46,Math.max(w,h)*.78
    );
    v.addColorStop(0,'rgba(0,0,0,0)');
    v.addColorStop(1,'rgba(4,7,14,.22)');
    c.fillStyle=v;
    c.fillRect(0,0,w,h);
  };

  function plane(c,w,h,I,cfg){
    const t=I.t||0;
    const side=cfg.side==='R';
    c.save();

    const ceiling=c.createLinearGradient(0,0,0,h*.32);
    ceiling.addColorStop(0,'rgba(255,255,247,.20)');
    ceiling.addColorStop(1,'rgba(255,255,247,0)');
    c.fillStyle=ceiling;
    c.fillRect(0,0,w,h*.32);

    const lx=side?w*.28:w*.72;
    glow(c,lx,h*.07,w*.33,
      'rgba(255,226,177,ALPHA)',.17);

    const wx=side?w*.48:w*.02;
    const ww=w*.48,wy=h*.18,wh=h*.62;

    c.save();
    c.beginPath();
    c.rect(wx,wy,ww,wh);
    c.clip();

    const reflection=c.createLinearGradient(
      wx,wy,wx+ww,wy+wh
    );
    reflection.addColorStop(0,'rgba(255,255,255,.15)');
    reflection.addColorStop(.24,'rgba(255,255,255,.015)');
    reflection.addColorStop(.55,'rgba(255,255,255,.07)');
    reflection.addColorStop(1,'rgba(255,255,255,0)');

    c.fillStyle=reflection;
    c.fillRect(wx,wy,ww,wh);

    c.strokeStyle='rgba(255,255,255,.20)';
    c.lineWidth=Math.max(1,w*.002);
    c.beginPath();
    c.moveTo(wx+ww*.12,wy+wh*.08);
    c.lineTo(wx+ww*.36,wy+wh*.08);
    c.stroke();
    c.restore();

    c.globalAlpha=.32;
    c.strokeStyle='rgba(226,232,242,.55)';
    c.lineWidth=1;

    for(let i=0;i<5;i++){
      const x=side?w*(.02+i*.012):w*(.80+i*.012);
      c.beginPath();
      c.moveTo(x,h*.73);
      c.quadraticCurveTo(x+w*.015,h*.83,x+w*.01,h*.99);
      c.stroke();
    }

    const shift=(t*9)%Math.max(1,w*.35);
    const sx=side?w*.48-shift:w*.52+shift;

    const spec=c.createLinearGradient(sx,0,sx+w*.09,h);
    spec.addColorStop(0,'rgba(255,255,255,0)');
    spec.addColorStop(.5,'rgba(255,255,255,.045)');
    spec.addColorStop(1,'rgba(255,255,255,0)');

    c.fillStyle=spec;
    c.fillRect(0,0,w,h);

    c.restore();

    frame(c,w,h,t,
      'rgba(255,255,255,.025)',
      'rgba(3,8,18,.14)');
  }

  function train(c,w,h,I,cfg){
    const t=I.t||0;
    const v=clamp((SC.subway&&SC.subway.v)||0,0,1);

    c.save();

    const railY=h*.075;
    const rail=c.createLinearGradient(
      0,railY,0,railY+h*.035
    );

    rail.addColorStop(0,'#f5f7f8');
    rail.addColorStop(.28,'#9ea7ae');
    rail.addColorStop(.55,'#e1e5e8');
    rail.addColorStop(1,'#626b73');

    c.fillStyle=rail;
    c.fillRect(0,railY,w,h*.018);
    c.fillStyle='rgba(0,0,0,.18)';
    c.fillRect(0,railY+h*.018,w,2);

    const sway=Math.sin(t*1.8)*w*.002;

    for(let i=0;i<9;i++){
      const x=w*(.055+i*.111)+sway;
      const y=h*.095;
      const drop=h*(.075+(i%3)*.008);
      const rw=w*.018,rh=h*.055;

      c.strokeStyle='rgba(47,55,62,.72)';
      c.lineWidth=Math.max(2,w*.0025);
      c.beginPath();
      c.moveTo(x,y);
      c.lineTo(x,y+drop);
      c.stroke();

      const g=c.createLinearGradient(
        x-rw,0,x+rw,0
      );
      g.addColorStop(0,'#69747c');
      g.addColorStop(.35,'#f1f3f4');
      g.addColorStop(.7,'#a8b0b6');
      g.addColorStop(1,'#56616a');

      c.fillStyle=g;
      c.beginPath();
      c.roundRect(x-rw,y+drop-rh*.2,rw*2,rh,rw);
      c.fill();

      c.strokeStyle='rgba(255,255,255,.5)';
      c.lineWidth=1;
      c.stroke();
    }

    const floor=c.createLinearGradient(0,h*.82,0,h);
    floor.addColorStop(0,'rgba(220,230,238,0)');
    floor.addColorStop(.45,'rgba(205,215,223,.10)');
    floor.addColorStop(1,'rgba(20,27,34,.16)');

    c.fillStyle=floor;
    c.fillRect(0,h*.82,w,h*.18);

    c.strokeStyle='rgba(245,248,250,.12)';
    c.lineWidth=1;

    for(let i=-3;i<=3;i++){
      c.beginPath();
      c.moveTo(w*.5+i*w*.025,h*.84);
      c.lineTo(w*.5+i*w*.15,h);
      c.stroke();
    }

    const windows=[
      [w*.035,h*.25,w*.25,h*.31],
      [w*.715,h*.25,w*.25,h*.31]
    ];

    windows.forEach(([x,y,ww,hh],i)=>{
      c.save();
      c.beginPath();
      c.roundRect(x,y,ww,hh,14);
      c.clip();

      const s=(t*22+i*ww*.7)%(ww*1.7)-ww*.35;
      const g=c.createLinearGradient(
        x+s,y,x+s+ww*.28,y+hh
      );
      g.addColorStop(0,'rgba(255,255,255,0)');
      g.addColorStop(.5,'rgba(255,255,255,.10)');
      g.addColorStop(1,'rgba(255,255,255,0)');

      c.fillStyle=g;
      c.fillRect(x,y,ww,hh);
      c.restore();
    });

    for(let i=0;i<5;i++){
      glow(c,w*(.1+i*.2),h*.09,w*.13,
        'rgba(220,237,255,ALPHA)',.07+.04*v);
    }

    c.restore();

    frame(c,w,h,t,
      'rgba(255,255,255,.02)',
      'rgba(0,0,0,.15)');
  }

  function hotel(c,w,h,I,cfg){
    const t=I.t||0;
    const U=I.ui||{};

    c.save();

    const lx=w*.14,ly=h*.39;

    glow(c,lx,ly,w*.42,
      'rgba(255,202,132,ALPHA)',
      U.lampOff?.055:.20);

    const pool=c.createRadialGradient(
      lx,ly,0,lx,ly,w*.58
    );
    pool.addColorStop(0,'rgba(255,224,177,.10)');
    pool.addColorStop(1,'rgba(255,224,177,0)');

    c.fillStyle=pool;
    c.fillRect(0,0,w,h);

    c.strokeStyle='rgba(255,239,215,.09)';
    c.lineWidth=1;

    for(let i=1;i<8;i++){
      const x=w*i/8;
      c.beginPath();
      c.moveTo(x,h*.02);
      c.lineTo(x,h*.47);
      c.stroke();
    }

    c.save();
    c.beginPath();
    c.moveTo(0,h*.49);
    c.lineTo(w*.42,h*.49);
    c.lineTo(w*.46,h);
    c.lineTo(0,h);
    c.closePath();
    c.clip();

    const quilt=c.createLinearGradient(
      0,h*.5,w*.42,h
    );
    quilt.addColorStop(0,'rgba(255,255,255,.13)');
    quilt.addColorStop(.48,'rgba(255,255,255,0)');
    quilt.addColorStop(1,'rgba(18,23,30,.12)');

    c.fillStyle=quilt;
    c.fillRect(0,h*.48,w*.48,h*.52);

    c.strokeStyle='rgba(255,255,255,.15)';
    c.lineWidth=Math.max(1,w*.0015);

    for(let i=0;i<6;i++){
      const y=h*(.58+i*.065);
      c.beginPath();
      c.moveTo(w*.03,y);
      c.quadraticCurveTo(w*.2,y-h*.018,w*.42,y+h*.01);
      c.stroke();
    }

    c.restore();

    const desk=c.createLinearGradient(
      w*.1,h*.54,w*.8,h*.98
    );
    desk.addColorStop(0,'rgba(255,226,184,.10)');
    desk.addColorStop(.4,'rgba(255,255,255,.025)');
    desk.addColorStop(1,'rgba(0,0,0,.12)');

    c.fillStyle=desk;
    c.beginPath();
    c.moveTo(0,h*.53);
    c.lineTo(w,h*.53);
    c.lineTo(w,h);
    c.lineTo(0,h);
    c.closePath();
    c.fill();

    const pulse=.035+Math.sin(t*.45)*.008;
    glow(c,w*.77,h*.25,w*.34,
      'rgba(164,203,255,ALPHA)',pulse);

    c.restore();

    frame(c,w,h,t,
      'rgba(255,244,225,.025)',
      'rgba(12,8,6,.18)');
  }

  function cafe(c,w,h,I,cfg){
    const t=I.t||0;
    c.save();

    for(const [x,y,r] of [
      [.22,.12,.28],
      [.52,.10,.3],
      [.81,.13,.26]
    ]){
      glow(c,w*x,h*y,w*r,
        'rgba(255,205,133,ALPHA)',.11);
    }

    const x=w*.57,y=h*.12;
    const ww=w*.38,hh=h*.43;

    c.save();
    c.beginPath();
    c.rect(x,y,ww,hh);
    c.clip();

    const streak=(t*8)%(ww*1.5)-ww*.25;
    const g=c.createLinearGradient(
      x+streak,y,x+streak+ww*.25,y+hh
    );
    g.addColorStop(0,'rgba(255,255,255,0)');
    g.addColorStop(.5,'rgba(255,255,255,.09)');
    g.addColorStop(1,'rgba(255,255,255,0)');

    c.fillStyle=g;
    c.fillRect(x,y,ww,hh);
    c.restore();

    const edge=c.createLinearGradient(
      0,h*.57,0,h*.61
    );
    edge.addColorStop(0,'rgba(255,255,255,.23)');
    edge.addColorStop(.5,'rgba(255,255,255,.04)');
    edge.addColorStop(1,'rgba(0,0,0,.12)');

    c.fillStyle=edge;
    c.fillRect(0,h*.57,w,h*.045);

    c.restore();

    frame(c,w,h,t,
      'rgba(255,232,196,.025)',
      'rgba(15,9,5,.16)');
  }

  function windowScene(c,w,h,I,cfg){
    const t=I.t||0;
    c.save();

    const g=c.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'rgba(255,255,255,.12)');
    g.addColorStop(.18,'rgba(255,255,255,.015)');
    g.addColorStop(.55,'rgba(255,255,255,.055)');
    g.addColorStop(1,'rgba(255,255,255,0)');

    c.fillStyle=g;
    c.fillRect(w*.18,h*.05,w*.64,h*.72);

    const x=w*(.25+((t*.003)%1)*.08);
    c.strokeStyle='rgba(255,255,255,.13)';
    c.lineWidth=Math.max(1,w*.0015);
    c.beginPath();
    c.moveTo(x,h*.08);
    c.lineTo(x+w*.13,h*.66);
    c.stroke();

    c.restore();

    frame(c,w,h,t,
      'rgba(190,215,255,.025)',
      'rgba(3,8,20,.14)');
  }

  function beach(c,w,h,I,cfg){
    const t=I.t||0;
    c.save();

    glow(c,w*.78,h*.28,w*.38,
      'rgba(255,222,167,ALPHA)',.12);

    for(let i=0;i<18;i++){
      const yy=h*(.47+i*.018);
      const phase=(t*18+i*31)%(w*.9);
      const xx=w*.05+phase;

      c.strokeStyle=`rgba(255,245,216,${.08+(i%4)*.025})`;
      c.lineWidth=Math.max(1,h*.002);

      c.beginPath();
      c.moveTo(xx,yy);
      c.quadraticCurveTo(
        xx+w*.025,yy-h*.004,xx+w*.05,yy
      );
      c.stroke();
    }

    const sand=c.createLinearGradient(0,h*.68,0,h);
    sand.addColorStop(0,'rgba(255,221,166,0)');
    sand.addColorStop(1,'rgba(255,206,143,.10)');

    c.fillStyle=sand;
    c.fillRect(0,h*.68,w,h*.32);
    c.restore();

    frame(c,w,h,t,
      'rgba(255,231,188,.025)',
      'rgba(22,14,8,.12)');
  }

  function city(c,w,h,I,cfg){
    const t=I.t||0;
    c.save();

    const haze=c.createLinearGradient(
      0,h*.22,0,h*.76
    );
    haze.addColorStop(0,'rgba(183,204,231,0)');
    haze.addColorStop(.55,'rgba(183,204,231,.045)');
    haze.addColorStop(1,'rgba(25,31,48,.06)');

    c.fillStyle=haze;
    c.fillRect(0,h*.2,w,h*.6);
    c.restore();

    frame(c,w,h,t,
      'rgba(220,230,255,.018)',
      'rgba(3,6,14,.16)');
  }

  const decorators={
    flight:plane,
    subway:train,
    hotel,
    cafe,
    window:windowScene,
    beach,
    city
  };

  Object.entries(decorators).forEach(([name,decorate])=>{
    const scene=SC[name];

    if(!scene||typeof scene.draw!=='function'||
       scene.draw.__focusnest3d) return;

    const original=scene.draw;

    function draw3d(c,w,h,I,cfg){
      const result=original.call(this,c,w,h,I,cfg);

      if(c&&w>0&&h>0){
        decorate(c,w,h,I||{},cfg||{});
      }

      return result;
    }

    draw3d.__focusnest3d=true;
    scene.draw=draw3d;
  });
})();
