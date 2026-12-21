(function () {
  'use strict';
  const {rect, line, circle, metal, part, e} = ink;
  const graphite = '#172b36', dark = '#233c49', seam = '#486473';
  const edge = '#99b4c0', light = '#e6f3f4', amber = '#ffc77a';
  const trim = '#79a6b6', cyan = '#8bd9df', copper = '#d99758';
  const wheelXs = [76, 322];
  const bodyOutline = new Path2D(
    'M 2 -14 Q -1 -30 3 -48 L 12 -62 L 65 -72 Q 95 -96 131 -118 ' +
    'Q 145 -127 177 -128 L 218 -128 Q 243 -128 266 -109 L 304 -78 ' +
    'Q 350 -75 387 -59 Q 399 -54 403 -39 L 405 -23 L 400 -13 ' +
    'L 361 -8 Q 358 -43 336 -49 Q 313 -56 298 -42 Q 286 -31 285 -7 ' +
    'L 113 -7 Q 113 -44 84 -51 Q 58 -57 45 -34 Q 39 -24 39 -10 Z');
  const backGlass = new Path2D('M 91 -77 Q 112 -96 140 -111 Q 149 -117 169 -118 L 178 -118 L 172 -78 Z');
  const frontGlass = new Path2D('M 186 -118 L 216 -118 Q 235 -118 254 -102 L 283 -77 L 181 -78 Z');
  const quarterLight = new Path2D('M 69 -78 L 91 -97 L 120 -110 L 88 -79 Z');
  const door = new Path2D('M 87 -72 L 87 -64 Q 111 -56 117 -37 L 126 -22 L 175 -22 Q 180 -38 177 -73 M 182 -72 L 183 -24 L 271 -24 Q 283 -36 282 -60 L 282 -71');
  const factorySkin = ['#e0e8e6','#93a8b1','#607784'];
  const paintedSkin = ['#a9d3d1','#669b9e','#386b75'];
  function gradient(c,y,colors,height) {
    const g=c.createLinearGradient(0,y,0,y+height);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function strokePath(c,path,color,width=2) {
    c.strokeStyle=color; c.lineWidth=width; c.stroke(path);
  }
  function paintPath(c,path,fill,stroke,width=2) {
    c.fillStyle=fill; c.fill(path);
    if(stroke) strokePath(c,path,stroke,width);
  }
  function dash(c,x,y,xx,yy,color=trim) {
    c.save(); c.setLineDash([5,6]); line(c,x,y,xx,yy,color,1.5); c.restore();
  }
  function bolt(c,x,y,r=3) {
    circle(c,x,y,r,'#29414b',edge,1);
    line(c,x-r*.45,y,x+r*.45,y,edge,1);
  }
  function drawWheel(c,x,y,r,rotation=0) {
    circle(c,x,y,r,'#15242d','#64808a',2);
    circle(c,x,y,r*.83,'#283a43','#384f59',2);
    c.save(); c.translate(x,y); c.rotate(rotation);
    const hub=metal(c,-r*.62,r*1.24,'#d9e4e6','#596f7a');
    circle(c,0,0,r*.64,hub,'#abbfc4',1.2);
    for(let s=0;s<5;s++) {
      c.rotate(Math.PI*2/5);
      const hole=new Path2D('M -3 -7 L -9 -18 Q -5 -22 6 -20 L 3 -8 Z');
      c.save(); c.scale(r/32,r/32); paintPath(c,hole,'#354d59'); c.restore();
    }
    circle(c,0,0,r*.22,'#aabec4','#4e6771',1.5);
    c.restore();
  }
  function body(c,x,y,options={}) {
    const {paint=405, glass=false, reflection=null}=options;
    c.save(); c.translate(x,y);
    paintPath(c,bodyOutline,gradient(c,-128,factorySkin,122),dark,2);
    if(paint>0) {
      c.save(); c.beginPath(); c.rect(-4,-140,paint+4,150); c.clip();
      paintPath(c,bodyOutline,gradient(c,-128,paintedSkin,122)); c.restore();
    }
    c.save(); c.clip(bodyOutline);
    line(c,0,-62,407,-55,'rgba(233,247,242,.38)',3);
    line(c,39,-15,368,-15,'rgba(27,56,64,.4)',5);
    if(reflection!==null) {
      for (const d of [-26,0,26]) line(c,reflection+d-26,-124,reflection+d+14,-7,'rgba(240,255,252,.7)',4);
    }
    c.restore();
    const windowFill=glass ? gradient(c,-118,['#8daeb6','#3c6070','#294351'],42) : '#203a48';
    for(const window of [quarterLight,backGlass,frontGlass]) paintPath(c,window,windowFill,'#526d77',2);
    if(!glass) {
      line(c,102,-83,166,-113,'#38535e',2); line(c,192,-85,216,-111,'#38535e',2);
    } else {
      line(c,102,-82,144,-110,'#a4c2c7',2);
      line(c,224,-113,257,-84,'#91b4bd',2);
    }
    strokePath(c,door,'#46656d',1.7);
    line(c,10,-60,65,-69,'#dae9e7',1.6);
    line(c,307,-73,370,-59,'#c8dad7',2);
    line(c,119,-12,280,-12,'#9db1b3',2);
    for(const a of [151,258]) rect(c,a,-65,13,3,'#425d67',null,1.5);
    if(glass) {
      rect(c,8,-56,16,8,'#b86c57',dark,2);
      rect(c,377,-54,17,6,'#e4ebd6',dark,2);
      rect(c,387,-32,13,8,'#29404b',null,2);
      rect(c,279,-81,12,7,'#577a83',dark,2);
    }
    c.restore();
  }
  function track(c,x=82,w=734) {
    rect(c,x,333,w,12,metal(c,333,12,'#758e99','#304651'),seam,3);
    for(let i=x+14;i<x+w-4;i+=33) {
      circle(c,i,338,4.2,'#223944',edge,1); circle(c,i,338,1.3,'#9bb2bc');
    }
    for(const i of [x+17,x+w-27]) rect(c,i,345,12,14,'#334d5a',seam,1);
  }
  function hangerRail(c) {
    rect(c,127,78,658,13,metal(c,78,13,'#8099a4','#344f5c'),seam,3);
    line(c,133,83,779,83,edge,1);
    for(let x=147;x<780;x+=73) bolt(c,x,86,2);
  }
  function cart(c,x,y) {
    rect(c,x+6,y+21,398,10,metal(c,y+21,10,'#879aa1','#3f5864'),dark,2);
    for(const d of [59,347]) {
      rect(c,x+d,y+8,10,14,'#546e79',dark,1);
      rect(c,x+d-9,y+2,28,7,copper,dark,2);
      circle(c,x+d,y+31,5.5,graphite,edge,1.2);
    }
  }
  function robot(c,nx,ny) {
    const rx=nx+91, ry=100, ex=nx+92, ey=ny-38;
    rect(c,rx-22,88,45,13,'#415c69',edge,3);
    const links=[[rx,ry,ex,ey],[ex,ey,nx+18,ny-10]];
    c.save(); c.lineCap='round';
    for(const [ax,ay,bx,by] of links){
      line(c,ax,ay,bx,by,dark,18); line(c,ax,ay,bx,by,copper,12);
      line(c,ax-2,ay,bx-2,by,'#e4ae79',2);
    }
    for(const [a,b] of [[rx,ry],[ex,ey],[nx+18,ny-10]]) {
      circle(c,a,b,8,'#3f5963','#c8bda6',2); bolt(c,a,b,3);
    }
    line(c,nx+16,ny-9,nx+3,ny-1,'#a6b9c1',7);
    line(c,nx+2,ny,nx-4,ny+5,amber,4); c.restore();
  }
  function spray(c,x,y,dest,t) {
    c.save();
    const g=c.createLinearGradient(x,y,dest,258);
    g.addColorStop(0,'rgba(142,220,211,.09)');g.addColorStop(1,'rgba(142,220,211,.28)');
    c.fillStyle=g; c.beginPath();c.moveTo(x,y);c.lineTo(dest-19,269);c.lineTo(dest+20,269);c.closePath();c.fill();
    for(let i=0;i<23;i++) {
      const f=(i*.263+t*2.8)%1;
      const spread=Math.sin(i*28.1)*19*f;
      circle(c,x+(dest-x)*f+spread,y+(269-y)*f,1+f*.8,'rgba(195,245,232,.72)');
    }
    c.restore();
  }
  function cure(c,t) {
    rect(c,635,143,130,70,'#152c38',seam,5);
    const x=647, y=186, w=106;
    const path=new Path2D(); path.moveTo(x,y);
    for(let k=0;k<=w;k+=2) path.lineTo(x+k,y+Math.sin(k*.20)*(1-t)*5);
    strokePath(c,path,'#9ecbc3',2.7);
    line(c,x,y+9,x+w,y+9,edge,2);
    for(let i=0;i<5;i++) {
      const xx=x+6+i*22; line(c,xx,153,xx,163,amber,3);
      line(c,xx,167,xx,172+3*Math.sin(t*6+i),'#d58c52',1.3);
    }
  }
  studioDraw[3]=function(c,step,t) {
    const p=e(t), x=step===0?155+63*p:218, y=286;
    track(c); hangerRail(c); cart(c,x,y+8);
    const covered=step<2?0:step===2?405*p:405;
    const shine=step===4?48+p*298:null;
    body(c,x,y,{paint:covered,reflection:shine});
    if(step===0) {
      part(c,"Pretreated body",119,151,x+139,y-112);
      part(c,"Body skid",641,303,x+348,y+26);
    } else if(step<=2) {
      const aim=step===1?x+12:x+405*p;
      const nx=step===1?aim+115-78*p:aim+37;
      const ny=step===1?131+37*p:168+8*Math.sin(p*Math.PI);
      if(step===2) spray(c,nx-4,ny+5,aim,t);
      robot(c,nx,ny);
      if(step===1) part(c,"Spray distance",446,135,nx,ny);
      else part(c,"Paint edge",100,145,aim,253);
    } else if(step===3) {
      cure(c,p);
      for(let i=0;i<4;i++) {
        const xx=294+i*72, yy=156-9*Math.sin(t*Math.PI+i*.6);
        const heat=new Path2D(); heat.moveTo(xx,yy);
        heat.bezierCurveTo(xx-9,yy-9,xx+8,yy-18,xx,yy-28);
        strokePath(c,heat,'rgba(236,168,106,.72)',2.1);
      }
      part(c,"Film leveling",645,116,687,180);
    } else {
      part(c,"Reflection",678,165,x+shine,y-44);
      part(c,"Door gap",125,238,x+177,y-58);
    }
  };
  function chassis(c,x,y,rotation=0,assembled=false) {
    const frame=metal(c,y-14,28,'#96abb0','#405763');
    for(const wx of wheelXs) drawWheel(c,x+wx-6,y-7,27,rotation);
    rect(c,x+43,y-8,309,12,frame,graphite,3);
    rect(c,x+128,y-17,97,20,'#435f69',edge,4);
    for(let i=0;i<8;i++) line(c,x+138+i*10,y-14,x+138+i*10,y-3,'#8ea3a5',1.2);
    rect(c,x+252,y-27,44,32,metal(c,y-27,32,'#aabbd0','#526777'),dark,5);
    for(let i=0;i<4;i++) bolt(c,x+259+i*9,y-19,2);
    for(const wx of wheelXs) {
      const dir=wx===76?1:-1, sx=x+wx+dir*26;
      line(c,x+wx,y,sx+dir*23,y-4,edge,5);
      line(c,x+wx,y+7,sx+dir*17,y+1,'#4f717c',4);
      line(c,sx,y-4,sx-dir*6,y-23,'#849da8',4);
      for(let i=0;i<4;i++) line(c,sx-dir*6-5+(i*dir),y-22+i*4,sx-dir*6+7+(i*dir),y-20+i*4,copper,2.3);
      drawWheel(c,x+wx,y,32,rotation);
    }
    if(!assembled) {
      for(const wx of [123,275]) {
        rect(c,x+wx-7,y-15,14,7,'#9db2b8',dark,1);
        circle(c,x+wx,y-12,2.5,graphite);
      }
    }
  }
  function hoist(c,x,y) {
    for(const ax of [x+83,x+289]) {
      rect(c,ax-9,88,18,8,'#445f6a',seam,2);
      line(c,ax,97,ax,y-62,'#7f969c',2.3);
      line(c,ax,y-62,ax+7,y-6,copper,4);
      line(c,ax+7,y-6,ax+17,y-6,copper,4);
    }
  }
  function fastening(c,x,y,p) {
    rect(c,x,y,156,107,'#182f3b',seam,6);
    const cx=x+77, top=y+59;
    for(const [yy,fill] of [[top,'#a6c5c8'],[top+11,'#5e7984']]) {
      for(const k of [-1,1]) rect(c,cx+(k<0?-52:8),yy,44,9,fill,graphite,1);
    }
    dash(c,cx,y+10,cx,y+96);
    const by=top-43+33*p;
    rect(c,cx-4,by+5,8,32,metal(c,by,35,'#d3c3a0','#94795e'),graphite,1);
    rect(c,cx-12,by-3,24,9,amber,dark,2);
    for(let i=0;i<5;i++) line(c,cx-4,by+19+i*3,cx+4,by+16+i*3,copper,1);
    rect(c,cx-11,top+19,22,8,'#9caebb',graphite,2);
  }
  studioDraw[4]=function(c,step,t) {
    const p=e(t);
    const x=step===0?179+22*p:step===1?201+28*p:step===4?229+p*78:229;
    const cx=step===0?322-28*p:step===1?294-65*p:x;
    const wheelY=306;
    const bodyY=step<2?238:step===2?238+68*p:wheelY;
    track(c); hangerRail(c);
    if(step<4) hoist(c,x,bodyY);
    chassis(c,cx,wheelY,step===4?p*2.5:0,step>=3);
    if(step===1||step===2) {
      for(const i of [123,275]) {
        dash(c,x+i,bodyY-18,x+i,319,'#c49a63');
        line(c,cx+i-7,292,cx+i+7,292,amber,2);
      }
    }
    body(c,x,bodyY,{glass:step===4});
    if(step===0) {
      part(c,"Painted body",102,147,x+94,bodyY-71);
      part(c,"Chassis module",682,277,cx+254,286);
    } else if(step===1) {
      part(c,"Alignment",660,211,x+275,285);
      part(c,"Locating hole",90,282,cx+123,293);
    } else if(step===2) {
      part(c,"Body descends",121,165,x+116,bodyY-76);
      part(c,"Body gap",680,223,x+200,(bodyY+294)/2);
    } else if(step===3) {
      circle(c,x+275,294,9,'rgba(250,183,103,.12)',amber,1.5);
      dash(c,x+284,289,657,211,amber);
      fastening(c,652,128,p);
      part(c,"Bolt and hole",667,109,730,171);
    } else {
      part(c,"Assembled car",108,135,x+175,bodyY-119);
      part(c,"To inspection",716,249,x+399,bodyY-31);
    }
  };
  function lightTunnel(c) {
    for(const x of [150,668]) {
      rect(c,x-8,103,16,243,metal(c,103,243,'#6a8390','#344c58'),dark,3);
      rect(c,x-17,344,34,9,'#3e5864',seam,2);
      rect(c,x-3,117,6,160,'#cce4e4','#9cbabf',2);
    }
    rect(c,142,87,534,18,metal(c,87,18,'#79919c','#364e5a'),seam,3);
    for(let i=0;i<5;i++) {
      rect(c,170+i*98,101,66,4,'#dcece9',null,2);
    }
  }
  function roller(c,x,y,a) {
    circle(c,x,y,10,'#49727d',dark,1.5);
    circle(c,x,y,7.8,'#79a2ac','#a1bec5',1);
    line(c,x-6*Math.cos(a),y-6*Math.sin(a),x+6*Math.cos(a),y+6*Math.sin(a),'#385967',2.5);
  }
  function signal(c,pass) {
    rect(c,757,136,10,208,'#4a6571',seam,2);
    rect(c,744,343,38,10,'#48616c',seam,2);
    rect(c,742,112,40,57,'#273f4c',edge,7);
    circle(c,762,129,8,pass?'#344c50':amber,dark,2);
    circle(c,762,151,8,pass?'#91e3a5':'#344c50',dark,2);
    if(pass) circle(c,762,151,11,'rgba(146,238,163,.13)','#82ca91',1.1);
  }
  function readout(c,t) {
    rect(c,618,130,111,78,'#1c3340',seam,5);
    for(let i=0;i<3;i++) {
      const yy=148+i*19;
      rect(c,632,yy-3,8,7,'#6d8790',null,1);
      line(c,646,yy,711,yy,'#36505c',4);
      line(c,646,yy,646+65*e(Math.min(1,Math.max(0,t*3-i))),yy,amber,3);
    }
  }
  studioDraw[5]=function(c,step,t) {
    const p=e(t);
    const x=step===0?91+p*137:step===4?228+108*e(Math.max(0,(t-.28)/.72)):228;
    const y=299;
    lightTunnel(c); track(c);
    for(const offset of wheelXs) {
      for(const d of [-16,16]) roller(c,228+offset+d,335,step===2?t*13:0);
    }
    const rot=step===0?p*4:step===2?t*14:step===4?p*3:0;
    chassis(c,x,y,rot,true);
    body(c,x,y,{glass:true,reflection:step===1?44+p*314:null});
    signal(c,step===4&&t>.18);
    if(step===0) part(c,"Light tunnel",88,129,x+69,y-66);
    else if(step===1) {
      part(c,"Check reflection",468,140,x+44+p*314,y-48);
      part(c,"Door gap",95,232,x+180,y-50);
    } else if(step===2) {
      part(c,"Tire on rollers",114,275,x+61,331);
      rect(c,608,131,116,52,'#192f3b',seam,4);
      line(c,617,167,716,167,seam,1);
      const trace=new Path2D(); trace.moveTo(618,163);
      for(let i=0;i<99*t;i++) trace.lineTo(618+i,161-8*Math.sin(i*.18)-2*Math.cos(i*.39));
      strokePath(c,trace,cyan,2);
    } else if(step===3) {
      readout(c,p);
      part(c,"Test log",524,116,647,152);
    } else {
      part(c,t>.18?"Released":"On hold",650,76,762,151);
    }
  };
})();
