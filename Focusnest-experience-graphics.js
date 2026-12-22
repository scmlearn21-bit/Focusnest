
/* Focusnest — experience graphics upgrade */
(() => {
  'use strict';

  if (!window.SC) return;

  function finishFrame(c, w, h, mood, t) {
    c.save();

    const v = c.createRadialGradient(
      w * .5, h * .48, Math.min(w,h) * .25,
      w * .5, h * .48, Math.max(w,h) * .78
    );

    v.addColorStop(0, 'rgba(4,8,16,0)');
    v.addColorStop(1, mood === 'warm'
      ? 'rgba(22,12,5,.24)'
      : 'rgba(3,8,18,.25)');

    c.fillStyle = v;
    c.fillRect(0, 0, w, h);
    c.restore();
  }

  function flightPolish(c,w,h,I) {
    c.save();

    const ceiling = c.createLinearGradient(0,0,0,h*.28);
    ceiling.addColorStop(0,'rgba(218,232,255,.18)');
    ceiling.addColorStop(.55,'rgba(153,183,225,.07)');
    ceiling.addColorStop(1,'rgba(20,35,60,0)');

    c.fillStyle = ceiling;
    c.fillRect(0,0,w,h*.28);

    // Warm cabin reading lights
    for(let i=0;i<5;i++) {
      const x=w*(.12+i*.19);
      const y=h*.085;
      const glow=c.createRadialGradient(x,y,0,x,y,w*.095);

      glow.addColorStop(0,'rgba(255,232,190,.20)');
      glow.addColorStop(1,'rgba(255,232,190,0)');

      c.fillStyle=glow;
      c.fillRect(x-w*.1,y-h*.09,w*.2,h*.22);
    }

    c.restore();
    finishFrame(c,w,h,'cool',I.t);
  }

  function trainPolish(c,w,h,I) {
    c.save();

    // Soft overhead train lighting
    const g=c.createLinearGradient(0,h*.035,0,h*.06);
    g.addColorStop(0,'rgba(255,255,255,.2)');
    g.addColorStop(.45,'rgba(255,255,255,.72)');
    g.addColorStop(1,'rgba(190,211,230,.12)');

    c.fillStyle=g;
    c.beginPath();
    c.roundRect(w*.08,h*.035,w*.84,h*.022,h*.01);
    c.fill();

    // Brushed metal reflections
    c.globalAlpha=.18;
    c.strokeStyle='#fff';

    for(let i=0;i<12;i++) {
      const x=w*(.37+i*.023);
      c.beginPath();
      c.moveTo(x,h*.17);
      c.lineTo(x,h*.88);
      c.stroke();
    }

    const floor=c.createLinearGradient(0,h*.82,0,h);
    floor.addColorStop(0,'rgba(210,225,240,0)');
    floor.addColorStop(1,'rgba(210,225,240,.12)');

    c.fillStyle=floor;
    c.fillRect(0,h*.82,w,h*.18);

    c.restore();
    finishFrame(c,w,h,'cool',I.t);
  }

  function hotelPolish(c,w,h,I) {
    c.save();

    // Warm hotel lighting
    const lamp=c.createRadialGradient(
      w*.83,h*.35,0,w*.83,h*.35,w*.42
    );

    lamp.addColorStop(0,'rgba(255,205,137,.16)');
    lamp.addColorStop(1,'rgba(255,205,137,0)');

    c.fillStyle=lamp;
    c.fillRect(w*.4,0,w*.6,h*.85);

    // Window reflections
    c.globalAlpha=.10;

    const glass=c.createLinearGradient(
      w*.1,h*.12,w*.9,h*.62
    );

    glass.addColorStop(0,'rgba(255,255,255,0)');
    glass.addColorStop(.48,'rgba(255,255,255,.55)');
    glass.addColorStop(.58,'rgba(255,255,255,.02)');
    glass.addColorStop(1,'rgba(255,255,255,0)');

    c.fillStyle=glass;
    c.fillRect(w*.06,h*.08,w*.88,h*.58);

    c.restore();
    finishFrame(c,w,h,'warm',I.t);
  }

  function genericPolish(c,w,h,I,kind) {
    c.save();

    if(kind==='beach') {
      const sun=c.createRadialGradient(
        w*.78,h*.12,0,w*.78,h*.12,w*.48
      );

      sun.addColorStop(0,'rgba(255,235,190,.16)');
      sun.addColorStop(1,'rgba(255,235,190,0)');

      c.fillStyle=sun;
      c.fillRect(0,0,w,h*.7);
    }

    if(kind==='cafe') {
      const warm=c.createRadialGradient(
        w*.5,h*.18,0,w*.5,h*.18,w*.7
      );

      warm.addColorStop(0,'rgba(255,220,170,.13)');
      warm.addColorStop(1,'rgba(255,220,170,0)');

      c.fillStyle=warm;
      c.fillRect(0,0,w,h*.7);
    }

    c.restore();
    finishFrame(c,w,h,kind==='cafe'?'warm':'cool',I.t);
  }

  function wrap(name,decorate) {
    const scene=window.SC[name];

    if(!scene || typeof scene.draw!=='function') return;
    if(scene.draw.__graphicsUpgrade) return;

    const original=scene.draw;

    function upgraded(c,w,h,I,cfg) {
      const result=original.call(this,c,w,h,I,cfg);

      if(c && w>0 && h>0) {
        decorate(c,w,h,I||{},cfg||{});
      }

      return result;
    }

    upgraded.__graphicsUpgrade=true;
    scene.draw=upgraded;
  }

  wrap('flight',flightPolish);
  wrap('subway',trainPolish);
  wrap('hotel',hotelPolish);

  wrap('city',(c,w,h,I)=>
    genericPolish(c,w,h,I,'city'));

  wrap('beach',(c,w,h,I)=>
    genericPolish(c,w,h,I,'beach'));

  wrap('cafe',(c,w,h,I)=>
    genericPolish(c,w,h,I,'cafe'));

  wrap('window',(c,w,h,I)=>
    genericPolish(c,w,h,I,'window'));

})();
