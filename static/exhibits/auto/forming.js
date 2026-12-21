// Sectional teaching views of coil preparation, sheet forming and resistance spot welding.
(() => {
  const {rect, path, line, circle, metal, e, part} = ink;
  const edge = '#172d3d', face = '#426375', bright = '#bfd9e3', dark = '#27434f';
  const amber = '#f0b761', highlight = '#ffe7ab', copper = '#d98e63', teal = '#72ccc1';
  const phase = (t, a, b) => e((t - a) / (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  function bolts(c, pts) {
    for (const [x, y] of pts) {
      circle(c, x, y, 3.8, '#253b47', '#a0b2b8', 1);
      line(c, x - 1.8, y + 1, x + 1.8, y - 1, '#a0b2b8', 1);
    }
  }
  function beam(c, x, y, w, h) {
    path(c, [[x,y],[x+10,y-8],[x+w+10,y-8],[x+w,y]], '#76909b', edge, 1);
    rect(c, x, y, w, h, metal(c, y, h, '#526f7d', '#28414e'), edge, 2);
    line(c, x+5, y+4, x+w-5, y+4, '#839dab', 1);
  }
  function roller(c, x, y, radius, rotation) {
    circle(c, x+5, y-3, radius, '#324954', '#8097a0', 1);
    circle(c, x, y, radius, metal(c, y-radius, 2*radius, '#bdd0d7', '#45677a'), '#213d4c', 2);
    circle(c, x, y, radius*.68, '#526f7d', '#a4c2cc', 1);
    for (let i=0;i<3;i++) {
      const angle = rotation + i*2*Math.PI/3;
      line(c, x+Math.cos(angle)*radius*.41, y+Math.sin(angle)*radius*.41,
        x+Math.cos(angle)*radius*.59, y+Math.sin(angle)*radius*.59, '#d6e6e8', 2);
    }
    circle(c, x, y, radius*.21, '#233b49', bright, 1);
  }
  function table(c, x, y, w, spin) {
    for (const q of [x+17, x+w-23]) {
      rect(c, q, y+14, 10, 349-y-14, dark, edge);
      rect(c, q-7, 346, 26, 6, face, edge);
    }
    beam(c, x, y+8, w, 15);
    for (let q=x+12;q<x+w-6;q+=29) roller(c, q, y+6, 6.5, spin);
  }
  function coil(c, x, y, r, rotation) {
    c.save();c.translate(x,y);c.scale(.89,1);
    circle(c, 18,-9,r, '#7593a3', bright, 1.2);
    path(c, [[0,-r],[18,-r-9],[28,-r+1],[28,r-14],[0,r]], metal(c,-r,2*r,'#b8cdd4','#35586a'));
    circle(c, 0,0,r, metal(c,-r,2*r,'#c4d6dc','#6c8a9b'), '#334d5a', 2);
    c.save();c.rotate(rotation);c.beginPath();
    const turns=6.7;
    for (let j=0;j<=380;j++) {
      const a=j/380*turns*Math.PI*2, rr=mix(r*.33,r-.9,j/380);
      const px=Math.cos(a)*rr, py=Math.sin(a)*rr;
      if (j===0)c.moveTo(px,py);else c.lineTo(px,py);
    }
    c.strokeStyle='#577589';c.lineWidth=1.7;c.stroke();
    line(c, 0,-r+3, 0,-r+12, amber, 4);c.restore();
    circle(c,0,0,r*.275,'#192d3b','#cfdee1',2);
    circle(c,0,0,r*.177,'#829aa7',edge,2);
    bolts(c,[[-6,-3],[6,3]]);c.restore();
  }
  function sheet(c, points, w=6) {
    path(c,points,null,'#634c33',w+2,false);
    path(c,points,null,amber,w,false);
    path(c,points.map(([x,y])=>[x,y-1.1]),null,highlight,1.5,false);
  }
  function uncoiler(c, step, t) {
    const seat=step===0?phase(t,.06,.88):1;
    const x=mix(323,228,seat), y=mix(160,181,seat);
    // Open-ended arbor and bearing pedestal; the roll travels onto the shaft.
    path(c,[[158,340],[184,197],[223,180],[262,340]],metal(c,180,164,'#8197a2','#304d5a'),edge);
    beam(c,154,338,124,13);
    path(c,[[212,171],[321,147],[329,163],[218,191]],'#718d9a',edge);
    circle(c,320,155,11,'#c2d1d4',edge);
    table(c,477,257,322,t*8);
    rect(c,423,165,60,95,'#344e5c',edge,5);
    roller(c,451,231,21,-t*5);roller(c,451,274,20,t*5);
    coil(c,x,y,72,step===1?-2.5*t:0);
    if(step===0){
      part(c,"Coil eye",98,77,x-14,y-6);
      part(c,"Mandrel",465,81,290,162);
      bolts(c,[[169,344],[265,344]]);
    }else{
      const reach=mix(268,656,phase(t,.02,.94)), pts=[];
      for(let u=0;u<=46;u++){
        const px=mix(228,reach,u/46);
        const flex=px<448?10*Math.sin(Math.PI*(px-228)/220)*(1-.6*t):0;
        pts.push([px,253+flex]);
      }
      sheet(c,pts);part(c,"Strip tip",591,132,reach,253);
      part(c,"Pinch rolls",385,96,448,215);
    }
  }
  function leveling(c,t) {
    const xs=[251,311,371,431,491,551,611], r=31, y=227;
    beam(c,205,303,460,27);
    for (const x of [232,619]) {
      rect(c,x,320,24,24,face,edge);beam(c,x-10,343,46,9);
    }
    const sheetY=x=>{
      if(x<251)return y+4*Math.cos((x-251)*Math.PI/60)+16*Math.sin((251-x)/43)*Math.min(1,(251-x)/95);
      if(x>611)return y+1;
      return y+(4-3*(x-251)/360)*Math.cos((x-251)*Math.PI/60);
    };
    for(let i=0;i<xs.length;i++) {
      const up=i%2===1, cy=sheetY(xs[i])+(up?-1:1)*(r+3);
      rect(c,xs[i]-12,up?132:cy,24,up?cy-132:304-cy,'#395663',edge,2);
      roller(c,xs[i],cy,r,up?t*6:-t*6);
    }
    beam(c,267,121,311,18);
    const end=mix(624,795,e(t)),pts=[];
    for(let j=0;j<=145;j++) {const x=mix(84,end,j/145);pts.push([x,sheetY(x)])}
    sheet(c,pts);
    // Surface marks travel with the strip; the alternating deflection decays towards the exit.
    for(let j=0;j<8;j++){const x=103+(j*97+t*172)%701;if(x<end-2)line(c,x-3,sheetY(x),x+3,sheetY(x),'#9c622f',2)}
    part(c,"Staggered rolls",280,67,371,253);part(c,"Leveled strip",676,127,end-14,sheetY(end));
  }
  function cutToLength(c,step,t) {
    const cut=step===4?phase(t,.03,.29)*(1-phase(t,.34,.65)):0;
    const move=step===4?phase(t,.35,.96)*93:0;
    table(c,142,245,285,t*6);table(c,460,245,349,t*6);
    beam(c,363,116,104,17);rect(c,380,132,22,86,'#536f7f',edge,2);
    rect(c,386,139,10,47+34*cut,metal(c,138,95,'#d7e5e9','#647d89'),edge);
    path(c,[[370,177+cut*36],[440,177+cut*36],[440,205+cut*36],[370,215+cut*36]],
      metal(c,177+cut*36,40,'#b2c7cd','#65808c'),edge);
    line(c,370,215+cut*36,440,205+cut*36,bright,2);
    roller(c,148,221,20,-t*5);roller(c,148,263,18,t*5);
    const end=step===3?mix(470,712,e(t)):712;
    sheet(c,[[99,243],[407,243]],5);
    const left=407+move, right=end+move;
    path(c,[[left,242],[left+20,227],[right+20,227],[right,242]],'#dba85d',highlight,1.2);
    sheet(c,[[left,243],[right,243]],5);
    if(step===3){part(c,"Steel strip",578,105,right-29,233);part(c,"Exit table",658,328,696,264)}
    else{part(c,"Cut to length",252,78,404,204+cut*36);part(c,"Sheet blank",616,129,right-60,234)}
  }
  studioDraw[0]=(c,step,t)=>{
    if(step<=1)uncoiler(c,step,t);
    else if(step===2)leveling(c,t);
    else cutToLength(c,step,t);
  };

  function drawnContour(depth,left=333,right=638) {
    return [[left,242],[381,242],[398,242+depth*.14],[418,242+depth*.84],
      [433,242+depth],[522,242+depth],[537,242+depth*.84],[557,242+depth*.14],[575,242],[right,242]];
  }
  function stamping(c,step,t) {
    const pull=step===2?e(t):step===3?1-phase(t,0,.54):0;
    const depth=step===3?55:Math.max(0,(pull*120)-65);
    const lift=step===3?30*phase(t,.48,.74):0;
    const take=step===3?147*phase(t,.66,.98):0;
    // Rigid frame remains in place while the ram, holder and sheet move independently.
    for(const x of [264,660]){
      beam(c,x,91,28,243);
      rect(c,x+6,108,8,198,metal(c,108,198,'#d5e3e7','#6c8a99'),edge);
      beam(c,x-10,331,54,18);
    }
    beam(c,247,75,449,34);
    bolts(c,[[262,90],[280,90],[664,90],[686,90]]);
    table(c,70,244,195,t*6);
    const dy=120*pull;
    for(const x of [405,535]) rect(c,x,109,20,22+dy,metal(c,109,147,'#ccdce1','#668797'),edge,2);
    // The narrow punch clears the die flanks at full insertion.
    const punch=[[375,112],[582,112],[582,124],[551,124],[531,174],[520,177],
      [434,177],[423,174],[403,124],[375,124]].map(([x,y])=>[x,y+dy]);
    path(c,punch,metal(c,122+dy,56,'#b4cbd2','#607c8b'),edge,2);
    line(c,436,176+dy,519,176+dy,bright,2);
    const bottom=drawnContour(58,312,647).map(([x,y])=>[x,y+5]);
    path(c,[...bottom,[647,323],[312,323]],metal(c,245,78,'#7694a2','#354f60'),edge,2);
    beam(c,303,322,352,20);
    const held=step===0?0:step===1?phase(t,.04,.95):step===3?1-phase(t,.23,.56):1;
    for(const x of [324,585]){
      const top=mix(188,218,held);
      rect(c,x+14,114,9,top-114,'#7d94a0',edge);
      rect(c,x,top,43,20,metal(c,top,20,'#98b9c1','#467981'),edge,3);
      line(c,x+2,top+20,x+41,top+20,teal,2);
    }
    const feed=step===0?mix(-217,0,e(t)):0;
    const pts=drawnContour(depth,333+depth*.24,638-depth*.24).map(([x,y])=>[x+feed+take,y-lift]);
    sheet(c,pts,4.5);
    if(step===0){part(c,"Feed table",85,142,172,242);part(c,"Die cavity",731,133,527,298)}
    if(step===1){part(c,"Blank holder",115,145,344,mix(188,218,held)+13);part(c,"Blank edge",701,191,606,242)}
    if(step===2){part(c,"Punch descends",105,145,428,167+dy);part(c,"Drawn profile",707,183,511,242+depth)}
    if(step===3){part(c,"Punch rises",107,157,435,173+dy);part(c,"Part transfer",692,130,528+take,242+depth-lift)}
  }
  function trimming(c,t) {
    const stroke=phase(t,.02,.42)*(1-phase(t,.51,.77)), drop=phase(t,.42,.90), transfer=phase(t,.61,.96)*65;
    beam(c,267,312,347,23);
    const contour=drawnContour(55,333,638);
    path(c,[...contour.map(([x,y])=>[x-25,y+5]),[613,312],[308,312]],
      metal(c,246,66,'#839fac','#344e60'),edge);
    beam(c,276,88,357,24);
    for(const x of [303,585]){
      rect(c,x+7,108,10,65+54*stroke,metal(c,108,117,'#d7e1e4','#758b99'),edge);
      path(c,[[x-8,157+54*stroke],[x+25,157+54*stroke],[x+25,184+54*stroke],[x-8,193+54*stroke]],
        metal(c,157+54*stroke,35,'#cbd7da','#728e9c'),edge);
    }
    sheet(c,contour.map(([x,y])=>[x-25+transfer,y-Math.sin(Math.PI*phase(t,.58,.95))*18]));
    c.save();c.translate(307-25*drop,242+66*drop);c.rotate(-.54*drop);sheet(c,[[-44,0],[0,0]],4);c.restore();
    c.save();c.translate(615+57*drop,242+69*drop);c.rotate(.54*drop);sheet(c,[[0,0],[38,0]],4);c.restore();
    part(c,"Trim blade",119,103,307,187+54*stroke);
    part(c,"Trim scrap",685,182,634+54*drop,240+75*drop);
  }
  studioDraw[1]=(c,step,t)=>step===4?trimming(c,t):stamping(c,step,t);

  function shell(c,x,y,scale,split=0) {
    c.save();c.translate(x,y);c.scale(scale,scale);
    // Stamped side aperture, sill and wheel housings. Cabin and wheel openings remain empty.
    const silhouette=new Path2D();
    silhouette.moveTo(0,90);silhouette.lineTo(15,64);silhouette.lineTo(98,47);silhouette.lineTo(155,5);
    silhouette.quadraticCurveTo(172,-3,252,0);silhouette.lineTo(319,42);silhouette.lineTo(373,49);
    silhouette.lineTo(384,79);silhouette.lineTo(378,97);silhouette.lineTo(346,97);
    silhouette.bezierCurveTo(342,44,277,44,276,97);silhouette.lineTo(103,97);
    silhouette.bezierCurveTo(101,44,39,44,33,97);silhouette.lineTo(0,97);silhouette.closePath();
    for(const pts of [[[109,47],[160,12],[182,10],[178,47]],[[193,10],[246,10],[301,45],[192,47]]]){
      silhouette.moveTo(...pts[0]);pts.slice(1).forEach(p=>silhouette.lineTo(...p));silhouette.closePath();
    }
    function skin(rear){
      c.save();c.translate(rear?split:0,rear?-split*.22:0);
      c.beginPath();c.rect(rear?192:-8,-9,rear?200:200,123);c.clip();
      c.fillStyle=metal(c,0,99,rear?'#adc0c9':'#c9d7dc','#557180');
      c.fill(silhouette,'evenodd');c.strokeStyle='#c9dbe0';c.lineWidth=2;c.stroke(silhouette);
      line(c,111,86,270,86,'#344d5b',4);
      line(c,108,55,272,55,'#d5e2e5',2);
      line(c,180,53,178,83,'#4e6c7c',2);
      for (const px of [119,147,198,226,253])circle(c,px,75,2.8,'#526975');
      c.restore();
    }
    skin(false);skin(true);c.restore();
  }
  function fixture(c,x,y,close) {
    rect(c,x-11,y+20,22,43,'#486675',edge);
    path(c,[[x-19,y+20],[x+25,y+20],[x+25,y+11],[x-19,y+11]],'#71919b',edge);
    c.save();c.translate(x-12,y+18);c.rotate(mix(-1.03,0,close));
    path(c,[[-6,0],[-6,-20],[7,-28],[35,-23],[35,-15],[7,-16],[7,0]],'#4c8f8d',edge);
    rect(c,26,-18,8,14,'#a4b5b5',edge);c.restore();
    circle(c,x-12,y+18,6,'#c1d2d6',edge);
  }
  function bodyTransfer(c,step,t){
    const align=step===0?phase(t,.02,.65):1, release=step===4?phase(t,.03,.42):0;
    const shift=step===4?132*phase(t,.39,.97):0, x=167+shift, y=153;
    table(c,139,304,632,t*7);
    beam(c,200+shift,283,390,13);
    for(const q of [230,505])path(c,[[q+shift,282],[q+shift,259],[q+14+shift,253],[q+22+shift,282]],face,edge);
    shell(c,x,y,1.12,(1-align)*60);
    fixture(c,310,255,step===0?phase(t,.55,.96):1-release);
    fixture(c,521,255,step===0?phase(t,.55,.96):1-release);
    if(step===0){part(c,"Body panel",605,85,x+220+(1-align)*57,y+70);part(c,"Locating fixture",103,207,305,265)}
    else{part(c,"Body in white",529,83,x+268,y+24);part(c,"Transfer skid",108,130,235+shift,277)}
  }
  function weldGun(c,x,axis,opening,pressed) {
    // Symmetric electrodes oppose each other across two sheet thicknesses.
    const top=axis-7-opening, low=axis+7+opening;
    const spine=119;
    path(c,[[x+16,top-57],[x+spine,top-57],[x+spine+21,top-35],[x+spine+21,low+37],
      [x+spine,low+58],[x+12,low+58],[x+12,low+40],[x+spine-8,low+40],[x+spine+1,low+30],
      [x+spine+1,top-28],[x+spine-9,top-38],[x+16,top-38]],
      metal(c,top-55,low-top+109,'#a9bdc3','#4a6878'),edge,2);
    for (const sign of [-1,1]) {
      const yy=sign===-1?top:low;
      path(c,[[x-13,yy+sign*66],[x+15,yy+sign*66],[x+15,yy+sign*30],[x+9,yy+sign*24],[x-9,yy+sign*24],[x-13,yy+sign*30]],
        metal(c,yy-65,130,'#718d9d','#334d60'),edge,1.5);
      path(c,[[x-9,yy+sign*25],[x+9,yy+sign*25],[x+9,yy+sign*14],[x+4,yy],[x-4,yy],[x-9,yy+sign*14]],
        metal(c,yy-24,48,'#ffcc8d','#ad684a'),edge,1);
      line(c,x-11,yy+sign*47,x+12,yy+sign*47,bright,1.5);
    }
    bolts(c,[[x+118,top-42],[x+118,low+43]]);
    if(pressed>.02){
      c.save();c.globalAlpha=pressed;
      c.beginPath();c.ellipse(x,axis,7,2.8,0,0,2*Math.PI);c.fillStyle=highlight;c.fill();c.restore();
    }
  }
  function lapJoint(c,step,t) {
    const closure=step===2?phase(t,.05,.70):0;
    const reach=step===1?phase(t,.02,.95):1,x=mix(619,485,reach),y=218;
    const opening=mix(31,0,closure);
    const base=752;
    path(c,[[base-6,312],[699,245],[x+143,y+12]],null,edge,36,false);
    path(c,[[base-6,312],[699,245],[x+143,y+12]],null,copper,25,false);
    circle(c,699,245,17,'#b87951',edge,2);circle(c,699,245,7,'#3a505c',bright,1);
    rect(c,720,310,61,32,face,edge,4);beam(c,709,342,82,10);
    for(const [a,b,level] of [[115,552,y-7],[350,583,y]]){
      path(c,[[a,level],[a+21,level-11],[b+21,level-11],[b,level]],'#a5bcc5',bright,1);
      rect(c,a,level,b-a,7,level===y?'#6f929e':'#c69352',edge);
    }
    weldGun(c,x,y,opening,phase(t,.66,.9)*closure);
    if(step===1){part(c,"Gun wrist",660,82,x+123,y-18);part(c,"Lap flange",228,133,429,y-4)}
    else{part(c,"Cu alloy tip",275,100,x,193-opening);part(c,"Sheet contact",241,299,x,y)}
  }
  function seam(c,t) {
    const xs=[276,359,442,525,608], clock=Math.min(4.999,t*5), idx=Math.floor(clock), cycle=clock-idx;
    const q=mix(xs[Math.max(0,idx-1)],xs[idx],phase(cycle,0,.32));
    const contact=phase(cycle,.32,.54)*(1-phase(cycle,.79,.99));
    // Plan view of a lap flange: only completed spots remain marked behind the head.
    path(c,[[116,162],[732,162],[756,187],[756,240],[141,240],[116,216]],metal(c,162,77,'#9db7c2','#617f91'),edge);
    path(c,[[143,216],[756,216],[777,239],[777,288],[166,288],[143,262]],metal(c,216,72,'#88a7b1','#415f70'),edge);
    line(c,144,217,755,217,bright,2);
    for(let i=0;i<xs.length;i++){
      const complete=i<idx||(i===idx&&cycle>.6);
      circle(c,xs[i],230,complete?6.5:4,complete?'#6f6961':'#718795',complete?'#d2a16c':'#acc4ca',1.3);
      if(complete)circle(c,xs[i],230,2.5,'#344653');
    }
    const tipY=230-(1-contact)*18;
    path(c,[[q-35,100],[q-14,92],[q+19,171],[q+11,177]],metal(c,94,93,'#c6d7dc','#5d788a'),edge);
    circle(c,q+8,172,13,face,bright,1.5);
    path(c,[[q+1,168],[q+14,169],[q+8,tipY-7],[q+4,tipY],[q-3,tipY],[q-5,tipY-7]],
      metal(c,168,64,'#e8ad7b','#ad684b'),edge);
    part(c,"Panel overlap",104,89,202,217);part(c,"Weld sequence",660,99,620,229);
  }
  studioDraw[2]=(c,step,t)=>{
    if(step===0||step===4)bodyTransfer(c,step,t);
    else if(step===3)seam(c,t);
    else lapJoint(c,step,t);
  };
})();
