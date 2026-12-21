'use strict';

// Horizontal sections of a pressed panel. The corner arcs taper with the panel.
function logisticsPanel(g,levels,color){
  const vertices=[],faces=[];
  for(const [y,rear,front,width,r] of levels){
    for(const [cx,cz,sx,sz] of [[front-r,width-r,1,1],[rear+r,width-r,-1,1],
      [rear+r,-width+r,-1,-1],[front-r,-width+r,1,-1]]){
      const first=sx===sz;
      vertices.push([cx+(first?sx*r:0),y,cz+(first?0:sz*r)],
        [cx+.707*sx*r,y,cz+.707*sz*r],[cx+(first?0:sx*r),y,cz+(first?sz*r:0)]);
    }
  }
  const cap=Array.from({length:12},(_,i)=>i);
  faces.push(cap,cap.map(i=>vertices.length-1-i));
  for(let k=12;k<vertices.length;k+=12)for(let i=0;i<12;i++){
    const a=k+i,b=k+(i+1)%12;faces.push([a-12,a,b,b-12]);
  }
  g.mesh(vertices,faces,color);
}

// Turned profile from the inboard bead to the exposed rim. The wheel, tyre and
// nuts share one rotation, so the index of the studs follows the rolling radius.
function logisticsWheel(g,x,y,z,r,width,spin,side,hub='#c1ced0'){
  const small=r<.12,n=small?12:20;
  g.group(()=>{
    const v=[],rubber=[],alloy=[];
    const profile=small?[[.5,-.45],[1,-.45],[1,.48],[.54,.48],[.54,.52]]:
      [[.56,-.43],[.93,-.46],[1,-.32],[1,.32],[.94,.46],[.81,.50],[.59,.50],[.58,.52],[.49,.53],[.44,.38]];
    for(const [j,[rad,depth]] of profile.entries()){
      for(const [i,[cs,sn]] of StudioGeometry.directions(n).entries()){
        v.push([rad*cs,rad*sn,depth]);
        if(j>0){
          const a=j*n+i,b=j*n+(i+1)%n;
          (j>=profile.length-(small?1:3)?alloy:rubber).push([a-n,b-n,b,a]);
        }
      }
    }
    g.mesh(v,rubber,'#202d35');g.mesh(v,alloy,hub);
    g.rod([0,0,-.45],[0,0,small?.49:.38],.56,'#435560',n);
    g.rod([0,0,.37],[0,0,.59],.24,hub,10);
    if(!small){
      for(const [cs,sn] of StudioGeometry.directions(8)){
        g.box(cs*.351,sn*.351,.427,.093,.093,.101,'#afc2c7');
      }
      g.rod([0,0,.58],[0,0,.621],.156,'#718996',8);
    }
  },{x,y,z,rz:spin,scale:[r,r,width*side]});
}

(() => {
  'use strict';
  const steel='#8aa2ad', graphite='#344a57', silver='#c3ced0', amber='#efaa59', black='#26343b';
  const cargo='#60969d', brass='#b17e53', lit='#91dfbd';
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{const q=clamp(x);return q*q*(3-2*q)};
  const phase=(t,a,b)=>ease((t-a)/(b-a));
  const mix=(a,b,t)=>a+(b-a)*t;
  const paint='#b6d2d3', accent='#387a87', glass='#274758', lamp='#fff6d6', stop='#dc5e45';
  const quad=(g,a,b,c,d,color)=>g.mesh([a,b,c,d],[[0,1,2,3]],color);
  function profile(g,sections,material){
    const v=sections.flatMap(([x,b,t,wb,wt])=>[[x,b,-wb],[x,b,wb],[x,t,wt],[x,t,-wt]]);
    const f=[[3,2,1,0]];
    for(let k=0;k<v.length-4;k+=4)for(let i=0;i<4;i++){
      const j=(i+1)%4;f.push([k+i,k+j,k+j+4,k+i+4]);
    }
    f.push([v.length-4,v.length-3,v.length-2,v.length-1]);g.mesh(v,f,material);
  }
  const hinge=-.42,foot=-1.89,height=.51;
  function extendRamp(g,u){
    const angle=mix(-1.40,Math.atan2(height,hinge-foot),u);
    const length=Math.hypot(hinge-foot,height);
    g.group(()=>{
      for(const z of [-.27,.27]){
        // The running surface meets the hinge at (0,0) and the ground at the far end.
        g.group(()=>{
          profile(g,[[-length,0,0,.11,.11],[-length+.16,-.045,0,.11,.11],[0,-.045,0,.11,.11]],steel);
          for(let j=.087;j<length-.04;j+=.12){
            g.box(-j,.001,0,.031,.004,.15,graphite);
            g.box(-j-.031,.003,0,.016,.006,.19,silver);
          }
          const edge=Math.sign(z)*.115;
          g.box(-length/2+.075,.002,edge,length-.15,.066,.019,steel);
          g.box(-length/2+.075,.034,edge,length-.15,.012,.031,amber);
          g.box(-length/2+.088,-.044,0,length-.18,.012,.05,graphite);
          for(let i=0;i<3;i++)g.box(-.25-.49*i,-.049,.053,.195,.009,.05,i%2?silver:stop);
        },{z});
      }
      for(let j=.13;j<length-.18;j+=.32)g.box(-j,-.038,0,.034,.022,.57,graphite);
    },{x:hinge,y:height,rz:angle});
    g.rod([hinge,height-.015,-.47],[hinge,height-.015,.47],.026,brass,12);
    for(const s of [-1,1]){
      // Gas strut between the stationary headboard and moving side rail.
      const z=s*.47;
      const a=[hinge+.085,1.17,z],b=[hinge-.36*Math.cos(angle),height-.36*Math.sin(angle),z];
      const end=a.map((v,i)=>mix(v,b[i],.33/Math.hypot(b[0]-a[0],b[1]-a[1])));
      g.rod(a,end,.025,graphite,8);g.rod(end,b,.014,silver,8);
      for(const [x,y] of [a,b,[hinge,height-.015]]){
        g.rod([x,y,s*.39],[x,y,s*.487],.033,steel,8);
        g.rod([x,y,s*.486],[x,y,s*.505],.018,amber,6);
      }
    }
  }
  const carScale=.41, radius=.335*carScale, base=2.08*carScale;
  const track=[[ -4,0],[foot,0],[hinge,height],[3.1,height]];
  function axleHeight(x){
    let h=-Infinity;
    for(let i=1;i<track.length;i++){
      const [a,b]=track[i-1],[c,d]=track[i],m=(d-b)/(c-a),n=Math.hypot(1,m);
      const contact=x+radius*m/n;
      if(contact>=a&&contact<=c)h=Math.max(h,b+(x-a)*m+radius*n);
    }
    for(const [a,b] of track)if(Math.abs(x-a)<=radius)h=Math.max(h,b+Math.sqrt(radius**2-(x-a)**2));
    return h;
  }
  function sedan(g,x,y,angle,color,spin){
    g.group(()=>g.group(()=>studioVehicle(g,{color,rotation:spin,compact:true}),{
      x:1.04*carScale,y:-.37*carScale,scale:carScale
    }),{x,y,rz:angle});
  }
  function climbingCar(g,rear){
    const y=axleHeight(rear);let low=rear,high=rear+base;
    for(let i=0;i<19;i++){
      const m=(low+high)/2;if(Math.hypot(m-rear,axleHeight(m)-y)<base)low=m;else high=m;
    }
    sedan(g,rear,y,Math.atan2(axleHeight(high)-y,high-rear),cargo,-rear/radius);
  }
  function deckRails(g,x0,x1,y){
    const len=x1-x0;
    for(const z of [-.27,.27]){
      g.box(x0+len/2,y-.026,z,len,.052,.23,steel);
      for(let x=x0+.08;x<x1-.03;x+=.13)g.box(x,y-.001,z,.038,.003,.15,graphite);
    }
    for(const s of [-1,1]){
      g.box(x0+len/2,y-.05,s*.43,len,.092,.05,accent);
      g.box(x0+len/2,y-.006,s*.43,len,.013,.061,silver);
      for(let x=x0+.12,i=0;x<x1-.06;x+=.153,i++){
        g.box(x,y-.06,s*.459,.14,.021,.009,i%2===0?stop:silver);
      }
    }
    for(let x=x0+.07;x<x1;x+=.37)g.box(x,y-.060,0,.05,.043,.89,steel);
  }
  function cab(g){
    const lower=[.46,1.973,2.942,.428,.073],cowl=[.862,1.979,2.925,.428,.081];
    const header=[1.228,2.007,2.844,.407,.078];
    logisticsPanel(g,[lower,[.61,1.965,2.948,.435,.084],cowl],paint);
    logisticsPanel(g,[cowl,header],glass);
    logisticsPanel(g,[header,[1.27,2.004,2.880,.430,.076],[1.312,2.009,2.865,.424,.082],
      [1.389,2.048,2.724,.398,.092],[1.426,2.12,2.584,.351,.091]],paint);
    // Visor, ribbed fairing, door tracks and windscreen gasket.
    g.box(2.859,1.229,0,.068,.037,.748,black);
    for(const z of [-.25,0,.25])g.box(2.343,1.427,z,.397,.014,.044,silver);
    g.box(2.928,.871,0,.022,.027,.699,black);
    for(const s of [-1,1]){
      const p=(x,y,z)=>[x,y,s*z];
      quad(g,p(2.051,.856,.431),p(2.294,.856,.431),p(2.313,1.232,.411),p(2.077,1.232,.411),paint);
      quad(g,p(2.052,.862,.432),p(2.144,.862,.432),p(2.157,1.228,.412),p(2.078,1.228,.412),accent);
      g.tube([p(2.285,.48,.434),p(2.292,.622,.438),p(2.294,.86,.431),p(2.312,1.221,.410)],.007,graphite,5);
      quad(g,p(2.785,.856,.43),p(2.885,.856,.421),p(2.79,1.238,.397),p(2.726,1.238,.412),paint);
      g.rod(p(2.783,.856,.432),p(2.728,1.234,.408),.013,graphite,7);
      g.box(2.416,.80,s*.435,.133,.049,.023,graphite);
      g.box(2.423,.805,s*.448,.095,.015,.012,silver);
      g.box(2.451,.591,s*.438,.819,.079,.012,accent);
      g.box(2.41,.658,s*.439,.741,.015,.010,accent);
      g.box(2.792,.591,s*.45,.062,.024,.014,amber);
      for(let j=0;j<4;j++)g.box(2.113,.734+j*.03,s*.436,.156,.013,.015,graphite);
      g.tube([p(2.75,1.146,.409),p(2.769,1.146,.529),p(2.772,.852,.529),p(2.786,.841,.424)],.014,black,7);
      g.box(2.767,1.024,s*.527,.062,.191,.108,graphite);
      g.box(2.733,1.025,s*.527,.011,.172,.087,'#9eb6b8');
      g.box(2.769,.894,s*.527,.057,.049,.102,black);
      g.box(2.859,1.272,s*.308,.036,.019,.052,amber);
      // Stepped access and swept wheel arch.
      g.box(2.151,.323,s*.35,.372,.273,.114,graphite);
      for(const y of [.208,.328,.448]){
        g.box(2.151,y,s*.403,.37,.03,.106,steel);
        g.box(2.151,y+.009,s*.452,.348,.019,.019,silver);
      }
      g.box(2.35,.282,s*.418,.043,.291,.123,accent);
      const arc=(a,r,z)=>p(2.61+Math.cos(a)*r,.196+Math.sin(a)*r,z);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
        quad(g,arc(a,.248,.494),arc(b,.248,.494),arc(b,.214,.494),arc(a,.214,.494),graphite);
        quad(g,arc(a,.248,.494),arc(b,.248,.494),arc(b,.248,.32),arc(a,.248,.32),accent);
      }
      g.box(2.359,.154,s*.409,.021,.122,.16,black);
    }
    // Cab frame, lower bumper, grille stack and lamps.
    g.box(2.403,.333,0,1.021,.281,.638,graphite);
    logisticsPanel(g,[[.173,2.857,2.924,.412,.031],[.213,2.857,2.973,.443,.052],
      [.41,2.857,2.972,.45,.054],[.48,2.857,2.944,.428,.043]],accent);
    g.box(2.953,.639,0,.023,.319,.504,black);
    for(const y of [.514,.569,.624,.679,.734,.792])g.box(2.967,y,0,.016,.016,.477,y>.70?silver:steel);
    g.box(2.974,.344,0,.026,.155,.476,black);
    g.box(2.991,.349,0,.012,.063,.198,silver);
    for(const s of [-1,1]){
      g.box(2.977,.36,s*.319,.024,.149,.145,graphite);
      g.box(2.991,.395,s*.314,.011,.044,.112,lamp);
      g.box(2.991,.342,s*.304,.011,.034,.089,silver);
      g.box(2.991,.328,s*.366,.011,.061,.017,amber);
      g.rod([2.936,.88,s*.18],[2.91,.994,s*.18-.13],.009,black,5);
      g.rod([2.912,.982,s*.18-.143],[2.905,1.011,s*.18+.112],.009,graphite,5);
    }
  }
  function truck(g,open,travel){
    const roof=1.39;
    for(const z of [-.31,.31])g.box(.99,.39,z,2.90,.09,.08,graphite);
    for(const x of [-.10,.32,1.76,2.61]){
      g.rod([x,.196,-.40],[x,.196,.40],.055,graphite,8);
      for(const s of [-1,1])logisticsWheel(g,x,.196,s*.405,.196,.134,-travel/.196,s);
    }
    for(const s of [-1,1]){
      for(const x of [hinge+.06,.65,1.60]){
        g.box(x,(roof+height)/2,s*.44,.058,roof-height,.053,accent);
        g.box(x,.845,s*.469,.026,.65,.009,steel);
        for(const y of [height,roof-.071]){
          g.box(x,y,s*.468,.102,.091,.022,steel);
          g.rod([x,y,s*.477],[x,y,s*.493],.021,graphite,6);
        }
      }
      for(const x of [-.31,.66]){
        g.rod([x,height,s*.45],[x+.36,.98,s*.45],.026,graphite,8);
        g.rod([x+.36,.98,s*.45],[x+.604,roof-.078,s*.45],.017,silver,8);
      }
      g.box(.833,.29,s*.352,.514,.19,.162,black);
      g.box(.833,.274,s*.44,.525,.168,.049,accent);
      for(const y of [.24,.297])g.box(.833,y,s*.466,.46,.021,.013,silver);
      g.rod([1.13,.271,s*.354],[1.53,.271,s*.354],.108,silver,14);
      for(const x of [1.19,1.47])g.rod([x-.014,.271,s*.354],[x+.014,.271,s*.354],.112,graphite,14);
      g.box(-.33,.285,s*.405,.028,.243,.139,black);
      g.box(-.403,.36,s*.34,.088,.069,.178,black);
      g.box(-.452,.36,s*.303,.018,.045,.084,stop);
      g.box(-.452,.36,s*.381,.018,.045,.047,amber);
    }
    deckRails(g,hinge,1.91,height);deckRails(g,hinge,1.69,roof);
    cab(g);
    extendRamp(g,open);
    sedan(g,.18,roof+radius,0,'#97a7a7',0);
    strap(g,.18+base,roof,1);
  }
  function strap(g,x,deckY,u){
    const p=phase(u,.22,.88);
    const wrap=radius+.005, start=.38;
    const anchor=(wrap+(radius-.005)*Math.sin(start))/Math.cos(start);
    for(const s of [-1,1]){
      const z=s*.664*carScale;
      const chock=x+.048+.27*(1-phase(u,.01,.45));
      profileAt(g,chock,deckY,z,[[0,0,.001,.048,.048],[.092,0,.087,.048,.048]],amber);
      g.box(chock+.046,deckY+.009,z,.10,.018,.11,brass);
      g.rod([chock+.066,deckY+.031,z-.049],[chock+.066,deckY+.031,z+.049],.012,graphite,8);
      // Run webbing over the tyre crown with tangent leads to both tiedowns.
      const points=[[x-anchor,deckY+.005,z]];
      for(let i=0;i<=10;i++){
        const angle=start+(Math.PI-2*start)*i/10;
        points.push([x-wrap*Math.cos(angle),deckY+radius+wrap*Math.sin(angle),z]);
      }
      points.push([x+anchor,deckY+.005,z]);
      for(let j=0;j<points.length-1;j++){
        const fraction=clamp(p*(points.length-1)-j);
        if(!fraction)break;
        const a=points[j],b=a.map((v,i)=>mix(v,points[j+1][i],fraction));
        for(const [l,r,c] of [[-.039,-.023,amber],[-.023,.023,'#cf7728'],[.023,.039,amber]]){
          quad(g,[a[0],a[1],z+l],[a[0],a[1],z+r],[b[0],b[1],z+r],[b[0],b[1],z+l],c);
        }
      }
      if(p>.98)g.group(()=>{
        g.box(0,0,0,.069,.019,.094,silver);
        g.rod([0,.012,-.055],[0,.012,.055],.011,graphite,8);
        g.box(0,.023,0,.04,.014,.077,steel);
      },{x:x+anchor-.07*Math.tan(start),y:deckY+.075,z,rz:start-Math.PI/2});
    }
  }
  function profileAt(g,x,y,z,shape,color){g.group(()=>profile(g,shape,color),{x,y,z})}
  studioModels[6]=(g,step,t,showWorkshop=false)=>{
    const travel=step===4?.39*phase(t,.39,.98):0;
    if(showWorkshop){
      g.anchors[1]=[.73+travel,1.40,0];
      g.anchors[2]=[.16+base+travel,height+radius,.664*carScale];
    }
    const open=step===0?0:step===1?phase(t,.03,.96):step===4?1-phase(t,0,.37):1;
    // Leave the overhang clear until the loading rails have settled.
    const waiting=-3.11;
    const rear=step===0?mix(-3.41,waiting,phase(t,.02,.94)):step===1?waiting:step===2?mix(waiting,.16,ease(t)):.16;
    g.group(()=>{
      truck(g,open,travel);climbingCar(g,rear);
      if(step>=3)strap(g,rear+base,height,step===4?1:t);
    },{x:travel});
    if(step===0||showWorkshop){
      // Clear the lane before the transporter ramp starts to unfold.
      const arrived=step>0||t>.8;
      const angle=step>0?.08:mix(1.15,.08,phase(t,.19,.80));
      g.box(-2.56,.26,-.79,.086,.52,.09,steel);
      g.group(()=>{g.box(0,.32,0,.048,.64,.055,amber);
        for(let j=.12;j<.6;j+=.17)g.box(0,j,0,.052,.072,.058,silver);
      },{x:-2.56,y:.50,z:-.79,rx:angle});
      g.box(-2.57,.57,-.79,.13,.10,.12,arrived?lit:amber);
    }
  };

  const stationXs=[-2.57,-1.69,-.81], heights=[.54,1.14,1.73];
  const slot=-.81, shelf=1.14, storedZ=-.235, entry=.14, belt=.76, trackZ=.75;
  const strokes={
    '0':'abcedf','1':'bc','2':'abged','3':'abgcd','4':'fgbc','P':'abfge','B':'fgecd'
  };
  function mark(g,str,x,y,z,size,color){
    const parts={a:[0,1,1,.16],b:[.49,.52,.16,.92],c:[.49,-.49,.16,.92],
      d:[0,-1,1,.16],e:[-.49,-.49,.16,.92],f:[-.49,.52,.16,.92],g:[0,0,1,.16]};
    [...str].forEach((ch,i)=>{for(const c of strokes[ch]||''){
      const [dx,dy,w,h]=parts[c];
      g.box(x+(i-(str.length-1)/2)*size*1.55+dx*size,y+dy*size,z,w*size,h*size,.008,color);
    }});
  }
  function carton(g,x,y,z,type,target=false){
    const w=.55,h=.36,d=.48;
    const board=target?'#cd9254':'#b19b80',crease=target?'#91653c':'#827360';
    g.box(x,y+(h-.014)/2,z,w,h-.014,d,board);
    for(const dx of [-1,1])g.box(x+dx*.139,y+h-.007,z,.272,.014,d,board);
    g.box(x,y+h+.002,z,.071,.008,d+.005,'#dfc496');
    g.box(x,y+h+.006,z,.005,.002,d,'#c4a676');
    for(const s of [-1,1]){
      g.box(x,y+h-.047,z+s*d*.501,.070,.095,.008,'#dfc496');
      g.box(x+.05,y+.148,z+s*(d/2+.006),.32,.135,.009,'#e5e0cd');
      g.box(x+s*.276,y+h-.016,z,.005,.005,.474,crease);
      g.box(x+s*.276,y+.012,z,.005,.005,.474,crease);
      const zz=z+s*(d/2+.003);
      // Up arrows and baseline printed on the corrugate.
      for(const dx of [-.225,-.17]){
        g.box(x+dx,y+.139,zz,.012,.086,.004,crease);
        g.mesh([[x+dx-.024,y+.169,zz],[x+dx+.024,y+.169,zz],[x+dx,y+.208,zz]],[[0,1,2]],crease);
      }
      g.box(x-.197,y+.084,zz,.117,.009,.004,crease);
    }
    mark(g,type,x+.05,y+.146,z+d/2+.015,.045,'#2e4249');
    g.box(x+.278,y+.145,z,.008,.141,.233,'#ebe9da');
    for(let i=0;i<9;i++)g.box(x+.284,y+.145,z-.09+i*.022,.005,.096,i%3===0?.016:.009,graphite);
    if(target){
      g.box(x+.15,y+h+.003,z+.01,.166,.006,.23,'#f2ead5');
      for(let i=0;i<10;i++)g.box(x+.088+i*.014,y+h+.008,z+.018,i%3===0?.010:.005,.004,.141,black);
      g.box(x+.15,y+h+.008,z-.08,.114,.004,.013,graphite);
    }
  }
  function rack(g){
    const rows=[['P12','P41','P20'],['P24','P41',''],['P14','P23','P02']];
    for(const x of [-3.00,-2.13,-1.25,-.37])for(const z of [-.63,.14]){
      g.box(x,1.04,z,.056,2.08,.058,steel);
      g.box(x,.031,z,.132,.062,.135,graphite);
      g.box(x,.155,z,.083,.195,.085,amber);
      g.box(x,.257,z,.086,.024,.087,black);
      g.box(x,2.084,z,.062,.028,.066,graphite);
      if(z>0)for(let y=.18;y<2.0;y+=.16)g.box(x,y,z+.031,.024,.05,.006,graphite);
    }
    for(let j=0;j<3;j++){
      const y=heights[j];
      for(const z of [-.63,.14]){
        g.box(-1.685,y-.101,z,2.67,.085,.073,'#bc7747');
        g.box(-1.685,y-.139,z,2.67,.014,.083,amber);
        for(const x of [-3,-2.13,-1.25,-.37])g.box(x,y-.103,z,.081,.116,.089,graphite);
      }
      for(let i=0;i<3;i++){
        const x=stationXs[i];
        // Two longitudinal slots admit the lifting tines beneath the carton.
        for(const [offset,w] of [[-.296,.224],[0,.213],[.296,.224]])g.box(x+offset,y-.029,-.239,w,.058,.815,steel);
        if(rows[j][i])carton(g,x,y,storedZ,rows[j][i]);
        if(j===1){
          g.box(x,y-.100,.182,.29,.081,.012,'#e4d5af');
          mark(g,'B0'+(i+1),x,y-.10,.193,.030,graphite);
        }
      }
    }
    for(const x of [-3,-2.13,-1.25,-.37]){
      for(const y of [.43,1.04,1.63,2.04])g.box(x,y,-.245,.042,.044,.775,steel);
      g.rod([x,.072,-.606],[x,1.03,.14],.014,graphite,6);
      g.rod([x,1.03,.14],[x,2.065,-.606],.014,graphite,6);
    }
    for(const x of [-2.98,-1.25]){
      g.rod([x,.16,-.66],[x+.85,1.99,-.66],.019,graphite,7);
      g.rod([x,1.99,-.664],[x+.85,.16,-.664],.019,graphite,7);
    }
  }
  function stacker(g,x,y,z){
    const mastZ=1.36;
    for(const end of [-2.96,.49]){
      g.box(end,1.20,mastZ,.07,2.4,.09,steel);
      g.box(end,.027,mastZ,.20,.054,.21,graphite);
      g.box(end,.191,mastZ,.116,.285,.138,amber);
      g.box(end,.226,mastZ,.118,.061,.141,black);
      g.box(end,2.333,mastZ,.116,.153,.142,accent);
      for(const s of [-1,1])g.box(end+s*.037,1.30,mastZ,.014,2.07,.13,silver);
    }
    g.box(-1.235,2.38,mastZ,3.55,.12,.13,steel);
    g.box(-1.235,2.43,mastZ-.077,3.55,.026,.035,silver);
    g.box(-1.235,2.335,mastZ+.077,3.55,.022,.034,graphite);
    g.box(x,2.364,mastZ,.34,.218,.20,accent);
    for(const dx of [-.126,.126]){
      g.rod([x+dx,2.443,mastZ-.109],[x+dx,2.443,mastZ+.109],.057,graphite,12);
      g.rod([x+dx,2.443,mastZ-.12],[x+dx,2.443,mastZ+.12],.031,silver,8);
      g.box(x+dx,1.353,mastZ,.047,1.80,.075,steel);
      g.box(x+dx,1.353,mastZ+.042,.019,1.784,.017,graphite);
    }
    // The suspension belts follow the carriage and wind onto the overhead drum.
    g.rod([x-.092,2.272,mastZ],[x+.092,2.272,mastZ],.077,graphite,12);
    for(const dx of [-.047,.047]){
      g.box(x+dx,(2.272+y)/2,mastZ+.074,.032,2.272-y,.011,black);
      g.rod([x+dx-.022,2.272,mastZ],[x+dx+.022,2.272,mastZ],.08,steel,12);
    }
    g.box(x,2.369,mastZ+.148,.154,.127,.104,graphite);
    for(let i=-2;i<=2;i++)g.box(x+.03*i,2.369,mastZ+.202,.013,.095,.014,steel);
    g.box(x,.474,mastZ,.297,.057,.106,accent);
    g.box(x,y-.032,mastZ,.456,.137,.176,accent);
    g.box(x,y+.027,mastZ+.097,.417,.033,.026,amber);
    for(const dx of [-.125,.125])g.rod([x+dx,y-.046,mastZ+.068],[x+dx,y-.046,mastZ+.11],.036,graphite,10);
    const tip=z-.265;
    for(const dx of [-.146,.146]){
      g.box(x+dx,y-.018,(mastZ+tip)/2,.062,.036,mastZ-tip,steel);
      g.box(x+dx,y-.048,(mastZ+.43)/2,.084,.031,mastZ-.43,graphite);
      g.box(x+dx,y-.017,tip+.021,.064,.035,.045,amber);
    }
  }
  function rollers(g,x0,x1,y,z,spin,count){
    for(const s of [-1,1]){
      // The two entry slots leave room for the stacker's sliding blades.
      const start=count===16&&s===1?.407:x0-.05;
      const span=x1+.05-start;
      g.box(start+span/2,y-.078,z+s*.34,span,.105,.044,graphite);
      g.box(start+span/2,y-.024,z+s*.34,span,.014,.055,steel);
      if(start>.40&&count===16)g.box(.127,y-.112,z+s*.34,.569,.051,.044,graphite);
    }
    const entryRollers=[-.106,.087,.191,.388];
    for(let i=0;i<count;i++){
      const x=count===16?(entryRollers[i]??mix(.501,x1,(i-4)/(count-5))):mix(x0,x1,i/(count-1));
      g.rod([x,y-.043,z-.322],[x,y-.043,z+.322],.043,steel,12);
      g.group(()=>g.box(0,.041,0,.013,.008,.54,silver),{x,y:y-.043,z,rz:spin});
      for(const s of [-1,1]){
        g.rod([x,y-.043,z+s*.316],[x,y-.043,z+s*.377],.017,silver,6);
        if(count===16&&s===1&&i<4)g.box(x,y-.063,z+.34,.044,.083,.049,graphite);
      }
    }
  }
  function lineTable(g,spin){
    rollers(g,-.11,1.85,belt,trackZ,spin,16);
    for(const x of [-.075,.91,1.82])for(const s of [-1,1]){
      const z=trackZ+s*.32;
      g.box(x,.344,z,.047,.69,.05,steel);g.box(x,.025,z,.123,.05,.111,graphite);
    }
    for(const s of [-1,1]){
      g.box(.872,.25,trackZ+s*.32,1.90,.047,.041,steel);
      g.rod([-.065,.253,trackZ+s*.32],[.91,.644,trackZ+s*.32],.017,graphite,6);
    }
    g.box(1.625,.579,trackZ+.353,.276,.14,.147,accent);
    g.rod([1.624,.577,trackZ+.395],[1.624,.577,trackZ+.53],.072,graphite,10);
    for(let i=0;i<4;i++)g.rod([1.624,.577,trackZ+.437+.022*i],[1.624,.577,trackZ+.445+.022*i],.082,steel,10);
  }
  function scanner(g,x,active,pass){
    for(const s of [-1,1])g.box(x,1.099,trackZ+s*.373,.068,.81,.064,steel);
    g.box(x,1.495,trackZ,.077,.077,.81,steel);
    g.box(x,1.412,trackZ,.171,.107,.16,graphite);
    g.rod([x,1.327,trackZ],[x,1.362,trackZ],.067,steel,12);
    g.rod([x,1.322,trackZ],[x,1.333,trackZ],.048,active?lit:'#72a4b1',12);
    g.tube([[x+.077,1.422,trackZ],[x+.12,1.422,trackZ],[x+.12,1.519,trackZ],[x+.028,1.519,trackZ]],.012,black,6);
    for(const s of [-1,1]){
      g.box(x,1.467,trackZ+s*.372,.093,.101,.083,accent);
      g.box(x,.812,trackZ+s*.372,.104,.132,.105,accent);
      g.box(x,.836,trackZ+s*.313,.059,.039,.016,active?lit:amber);
    }
    g.box(x,1.57,trackZ+.374,.065,.086,.068,pass?lit:amber);
    if(active)g.box(x,belt+.374,trackZ,.014,.007,.46,'#89e1c6');
  }
  function orderBoard(g,done){
    g.box(.72,.88,-.61,.063,1.76,.08,steel);g.box(.72,.022,-.61,.24,.044,.27,graphite);
    g.box(.72,1.65,-.61,.77,.50,.10,graphite);
    g.box(.72,1.65,-.554,.70,.43,.012,'#1e323d');
    mark(g,'P42',.64,1.72,-.541,.067,'#d6d8c6');mark(g,'B03',.62,1.54,-.541,.044,amber);
    g.box(.967,1.73,-.540,.073,.073,.018,done?lit:'#b48257');
  }
  function trolley(g,x,spin,latch){
    rollers(g,x-.42,x+.42,belt,trackZ,spin,8);
    for(const dx of [-.34,.34])for(const s of [-1,1]){
      const z=trackZ+s*.272;
      logisticsWheel(g,x+dx,.095,z,.095,.07,-spin,s);
      g.box(x+dx,.183,z,.067,.141,.052,graphite);
      g.box(x+dx,.467,z,.044,.475,.042,steel);
    }
    for(const s of [-1,1]){
      const z=trackZ+s*.272;
      g.box(x,.234,z,.77,.048,.032,steel);
      g.rod([x-.34,.24,z],[x+.34,.673,z],.021,graphite,7);
    }
    for(const z of [trackZ-.29,trackZ+.29])g.rod([x+.46,.69,z],[x+.46,1.18,z],.022,steel,8);
    g.rod([x+.46,1.18,trackZ-.29],[x+.46,1.18,trackZ+.29],.026,steel,8);
    g.group(()=>g.box(0,.074,0,.025,.148,.56,amber),{x:x-.42,y:belt-.028,z:trackZ,rz:mix(Math.PI/2,0,latch)});
  }
  studioModels[7]=(g,step,t,showWorkshop=false)=>{
    let x=slot,y=shelf,z=storedZ;
    if(step===0){
      x=mix(entry,slot,phase(t,.18,.54));y=mix(belt,shelf+.075,phase(t,0,.19))-.075*phase(t,.85,.99);
      z=mix(trackZ,storedZ,phase(t,.53,.84));
    }else if(step===2){
      x=mix(slot,entry,phase(t,.57,.83));y=shelf+.075*phase(t,.10,.24)-(shelf+.075-belt)*phase(t,.82,1);
      z=mix(storedZ,trackZ,phase(t,.24,.56));
    }else if(step===3){x=mix(entry,1.63,ease(t));y=belt;z=trackZ}
    else if(step===4){x=mix(1.63,2.39,phase(t,0,.52))+.39*phase(t,.67,.99);y=belt;z=trackZ}
    rack(g);lineTable(g,step>=3?-x/.043:0);
    const located=mix(stationXs[0],slot,phase(t,.04,.84));
    if(showWorkshop)g.anchors[2]=[step===1?located:step>=3?entry:x,1.34,.91];
    if(step===0||step===2)stacker(g,x,y,z);
    if(showWorkshop&&step>=3)stacker(g,entry,belt-.07,1.13);
    if(step===1){
      stacker(g,located,shelf-.075,.58);
      g.box(located,shelf+.22,.84,.037,.040,1.06,steel);
      g.box(located,shelf+.22,.290,.15,.10,.105,graphite);
      g.box(located,shelf+.22,.233,.093,.041,.017,t>.82?lit:amber);
      g.box(located,shelf+.021,.177,.38,.025,.018,t>.82?lit:amber);
    }
    if(showWorkshop||step>=3)scanner(g,1.00,step===3&&Math.abs(x-1)<.27,step===4||x>1.27);
    if(step===4)trolley(g,2.39+.39*phase(t,.67,.99),x/.095,phase(t,.52,.65));
    else if(showWorkshop)trolley(g,2.39,0,0);
    carton(g,x,y,z,'P42',true);orderBoard(g,step<3?t>.83:step===3?x>1.27:t>.61);
  };
})();
