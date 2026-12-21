(function () {
  'use strict';
  const C={frame:'#556c78',steel:'#90a4aa',light:'#c2d1ce',dark:'#263d47',rubber:'#28353a',
    shell:'#458d91',panel:'#748b90',guard:'#bda276',heat:'#d78e60',amber:'#e8b46b',blue:'#6d9cab',lamp:'#f0eada'};
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;
  function grouped(g,x,y,z,draw) {g.group(draw,{x,y,z});}
  function upright(g,x,z,h) {
    g.box(x,.055,z,.31,.11,.31,C.dark);
    g.box(x,h/2,z,.11,h,.115,C.steel);
    for(const a of [-1,1])for(const b of [-1,1])
      g.rod([x+a*.11,.11,z+b*.11],[x+a*.11,.131,z+b*.11],.022,C.light,6);
  }
  function beam(g,x0,x1,y,z,depth=.19) {
    const mid=(x0+x1)/2,w=x1-x0;
    g.box(mid,y,z,w,.18,.052,C.frame);
    for(const yy of [y-.10,y+.10])g.box(mid,yy,z,w,.042,depth,C.steel);
  }
  function safetyPosts(g,x,z) {
    g.box(x,.05,z,.26,.10,.26,C.dark);
    g.rod([x,.10,z],[x,.85,z],.06,C.guard,10);
    g.rod([x,.59,z],[x,.73,z],.062,C.dark,10);
  }
  function duct(g,pts,r) {
    g.tube(pts,r,C.steel,10);
    for(let i=1;i<pts.length;i++) {
      const a=pts[i-1],b=pts[i],n=b.map((v,k)=>v-a[k]),len=Math.hypot(...n);
      if(len<.28)continue;
      for(const f of [.12,.88]){
        const c=a.map((v,k)=>v+f*n[k]);
        g.rod(c.map((v,k)=>v-.019*n[k]/len),c.map((v,k)=>v+.019*n[k]/len),r+.027,C.frame,10);
      }
    }
  }
  function lamp(g,x,z,y,length) {
    g.box(x,y,z,.13,length,.13,C.frame);
    const s=Math.sign(z);
    for(const d of [-1,1]){
      g.box(x+d*.027,y,z-s*.072,.038,length-.07,.021,C.lamp);
      g.box(x,y+d*(length/2-.05),z,.145,.039,.152,C.dark);
    }
    for(let i=1;i<4;i++)g.box(x,y+length*(i*.25-.5),z-s*.086,.12,.016,.012,C.steel);
  }
  function skidBody(g,x,coverage) {
    grouped(g,x,.08,0,()=>{
      finishingParts.skid(g,0);
      finishingParts.shell(g,C.shell,coverage,false);
    });
  }
  function paintFilters(g) {
    for(const x of [-3.82,-2.97,-2.12,-1.27,-.42]){
      g.box(x,1.41,-2.35,.79,2.40,.12,C.frame);
      g.box(x,1.39,-2.276,.69,2.16,.037,'#a2b2af');
      for(let i=0;i<10;i++)g.box(x,.49+i*.19,-2.245,.62,.030,.031,'#687f84');
    }
    g.box(-2.12,2.75,-2.16,4.58,.36,.76,C.panel);
    g.box(-2.12,.15,-2.18,4.58,.24,.62,C.frame);
    for(const x of [-4.32,.11]){
      for(const z of [-1.75,1.53])upright(g,x,z,2.72);
      g.box(x,2.70,-.11,.104,.10,3.45,C.steel);
    }
    for(const z of [-1.75,1.53])g.box(-2.10,2.71,z,4.52,.104,.09,C.steel);
    // The front is a cutaway. The upper rail and extraction floor still show the booth boundary.
    for(const z of [-.95,.94]){
      g.box(-2.11,.072,z,4.45,.09,.28,C.dark);
      for(let i=0;i<18;i++)g.box(-4.21+i*.244,.126,z,.105,.018,.256,C.steel);
    }
    for(const x of [-3.45,-.90])lamp(g,x,-2.10,1.53,1.50);
  }
  function airUnit(g) {
    g.box(1.05,.915,-3.29,2.58,1.70,1.01,C.panel);
    g.box(1.05,.095,-3.29,2.68,.18,1.10,C.dark);
    for(const x of [.06,1.06,2.00]){
      g.box(x,.99,-2.765,.066,1.41,.024,C.light);
      g.box(x+.16,.92,-2.736,.032,.26,.031,C.dark);
    }
    g.rod([.59,1.12,-2.78],[.59,1.12,-2.69],.38,C.frame,20);
    g.ring([.59,1.12,-2.662],'z',.355,.31,.04,C.light,20);
    g.ring([.59,1.12,-2.575],'z',.357,.327,.032,C.frame,24);
    for(let j=-3;j<=3;j++)g.box(.59+j*.082,1.12,-2.573,.014,2*Math.sqrt(.34**2-(j*.082)**2),.018,C.steel);
    for(let j=0;j<6;j++)g.box(1.61,.46+j*.083,-2.763,.523,.037,.048,C.frame);
    g.box(1.6,1.33,-2.751,.376,.314,.087,C.dark);
    g.box(1.6,1.385,-2.701,.305,.128,.018,C.blue);
    for(let j=0;j<3;j++)g.box(1.495+j*.108,1.234,-2.70,.059,.041,.018,j===2?C.heat:C.light);
    duct(g,[[.86,1.77,-3.23],[.86,2.71,-3.23],[-1.6,2.71,-3.23],[-1.6,2.71,-2.50]],.24);
    for(const x of [-6.25,-5.62]){
      g.rod([x,.15,-2.71],[x,1.10,-2.71],.254,C.panel,16);
      g.rod([x,1.10,-2.71],[x,1.17,-2.71],.266,C.light,16);
      g.rod([x,.035,-2.71],[x,.16,-2.71],.262,C.dark,18);
      for(const y of [.32,.87,1.074])g.rod([x,y,-2.71],[x,y+.037,-2.71],.265,y>.99?C.dark:C.steel,18);
      g.box(x,.612,-2.452,.201,.256,.021,C.light);
      g.box(x,.666,-2.439,.171,.062,.011,x< -6?C.shell:C.heat);
      g.rod([x,1.17,-2.71],[x,1.39,-2.71],.095,C.frame,12);
      g.rod([x+.146,1.17,-2.656],[x+.146,1.312,-2.656],.026,C.frame,9);
      g.rod([x+.146,1.312,-2.695],[x+.146,1.312,-2.618],.069,C.dark,16);
      g.rod([x+.146,1.312,-2.618],[x+.146,1.312,-2.604],.055,C.lamp,16);
      g.rod([x+.146,1.312,-2.598],[x+.179,1.336,-2.598],.007,C.heat,6);
      g.tube([[x,1.34,-2.71],[x+.20,1.42,-2.71],[x+.26,.25,-2.42],[-4.4,.25,-2.42]],.033,C.rubber,7);
    }
  }
  function fan(g,t) {
    const x=.59,y=1.12,z=-2.634;
    g.rod([x,y,z-.02],[x,y,z+.025],.075,C.steel,10);
    for(let i=0;i<5;i++)g.group(()=>g.box(.145,.034,0,.205,.074,.035,C.dark),{x,y,z,rz:t*4+i*Math.PI*2/5});
  }
  function oven(g) {
    const x0=1.02,x1=3.92;
    g.box((x0+x1)/2,1.13,-1.64,x1-x0,2.18,.21,C.panel);
    for(const x of [x0,x1]){
      for(const z of [-1.58,1.45])upright(g,x,z,2.62);
      g.box(x,2.58,-.04,.22,.17,3.19,C.frame);
    }
    for(const z of [-1.60,1.44])beam(g,x0,x1,2.54,z);
    for(const x of [1.36,2.04,2.72,3.40]){
      g.box(x,1.18,-1.49,.56,1.50,.100,C.dark);
      for(let i=0;i<6;i++)g.box(x,.61+i*.22,-1.43,.44,.056,.033,C.heat);
    }
    duct(g,[[2.64,2.11,-1.69],[2.64,2.47,-1.93],[3.68,2.47,-1.93],[3.68,1.56,-3.15]],.15);
  }
  workshopStations[3]={
    items:[
      {name:"Paint robot",at:[-2.08,.86,1.80]},
      {name:"Paint supply",at:[-5.9,1.08,-2.71]},
      {name:"Booth filters",at:[.64,1.28,-2.68]},
      {name:"Curing oven",at:[2.65,1.37,-1.40]},
      {name:"Finish lights",at:[5.5,1.65,-1.24]}
    ],
    fixed(g) {
      paintFilters(g);airUnit(g);oven(g);
      for(const z of [-.47,.47])beam(g,-7,7,.148,z,.12);
      for(const z of [-1.80,1.80])shopKit.track(g,-4.36,.24,z,.025,.41);
      for(const z of [-1.24,1.24])for(const x of [4.72,6.05]){
        lamp(g,x,z,1.31,1.88);g.box(x,.24,z,.10,.48,.10,C.frame);g.box(x,.063,z,.29,.105,.25,C.dark);
      }
      for(const x of [-6.74,6.82])safetyPosts(g,x,1.58);
    },
    moving(g,step,t) {
      const p=smooth(t);
      const bodyX=step===0?mix(-5.23,-2.04,p):step<=2?-2.04:step===3?mix(-2.04,2.50,p):mix(2.50,5.38,p);
      const coverage=step<2?-1.82:step===2?mix(-1.78,1.78,p):1.84;
      skidBody(g,bodyX,coverage);fan(g,t);
      for(const s of [-1,1]) {
        let ax=step===0?-3.95:step===1?mix(-3.95,-3.76,p):step===2?mix(-3.76,-.32,p):-.32;
        const lift=step===1?1-p:step===2?.19*Math.sin(t*Math.PI):step===0?1:0;
        if(s===1)g.anchors[0]=[ax,1.14,1.80];
        const z=s*1.80,tip=finishingParts.sprayPose(g,ax,z,s,lift);
        if(step===2)finishingParts.mist(g,tip,[ax,.82,s*finishingParts.frontWidth(ax-bodyX)],t);
      }
    }
  };
  function overhead(g) {
    beam(g,-6.91,6.91,3.18,0,.33);
    for(const x of [-5.82,0,5.79]) {
      upright(g,x,-2.48,3.40);
      g.box(x,3.37,-1.10,.135,.145,2.76,C.steel);
      g.rod([x,2.69,-2.46],[x,3.34,-1.67],.054,C.frame,8);
    }
    g.box(0,3.23,-.21,13.72,.056,.043,C.heat);
  }
  function handler(g,x,h,zDelta=0) {
    for(const dx of [-.64,.64]) {
      const a=x+dx;
      for(const z of [-.145,.145]) {
        g.rod([a,3.25,z-.039],[a,3.25,z+.039],.093,C.dark,14);
        g.rod([a,3.25,z-.062],[a,3.25,z+.062],.048,C.light,12);
        g.box(a,3.162,z,.072,.175,.026,C.frame);
      }
      g.box(a,3.07,0,.37,.16,.43,C.panel);
      g.box(a,2.91,0,.14,.16,1.94,C.frame);
      for(const s of [-1,1]){
        const z=s*(.93+zDelta);
        g.box(a,2.91,s*.80,.209,.167,.22,C.guard);
        g.rod([a-.115,2.87,s*.918],[a+.115,2.87,s*.918],.071,C.dark,12);
        g.rod([a,2.89,s*.92],[a,h+.28,z],.030,C.steel,8);
        const dy=Math.max(.13,(2.89-h-.28)*.52);
        g.rod([a,2.89,s*.92],[a,2.89-dy,mix(s*.92,z,dy/(2.89-h-.28))],.058,C.frame,12);
        g.rod([a,h+.28,z],[a,h,z],.043,C.guard,8);
        g.box(a,h+.279,z,.165,.131,.139,C.heat);
        g.rod([a,h,z],[a,h,s*(.54+zDelta)],.048,C.guard,8);
        g.box(a,h,s*(.565+zDelta),.162,.049,.131,C.dark);
      }
    }
  }
  function scissor(g,cx,height) {
    const h=height-.09;
    g.box(cx,.099,0,2.98,.11,1.15,C.frame);
    for(const z of [-.46,.46]){
      g.rod([cx-.81,.145,z],[cx+.81,h,z],.058,C.guard,8);
      g.rod([cx+.81,.145,z],[cx-.81,h,z],.058,C.guard,8);
      g.rod([cx,(h+.145)*.5,z-.061],[cx,(h+.145)*.5,z+.061],.083,C.steel,10);
      g.rod([cx-.52,.13,z],[cx+.13,h-.008,z],.064,C.dark,8);
      g.rod([cx-.52,.13,z],[cx-.21,mix(.13,h-.008,.31/.65),z],.081,C.blue,12);
      for(const s of [-1,1])for(const y of [.145,h]){
        g.rod([cx+s*.81,y,z-.092],[cx+s*.81,y,z+.092],.063,C.frame,12);
        g.rod([cx+s*.81,y,z-.099],[cx+s*.81,y,z+.099],.031,C.light,6);
      }
    }
    g.box(cx,height-.065,0,3.0,.13,1.53,C.panel);
    for(const s of [-1,1]){
      g.box(cx,height-.071,s*.771,2.93,.08,.02,C.dark);
      for(let i=0;i<12;i++)g.group(()=>g.box(0,0,0,.113,.079,.018,C.amber),
        {x:cx-1.348+i*.245,y:height-.071,z:s*.785,rz:.33});
    }
    for(const wx of [-1.04,1.04])for(const s of [-1,1]){
      g.box(cx+wx,height+.013,s*.665,.50,.025,.29,C.dark);
    }
  }
  function supplyCart(g,x,z,variant) {
    for(const xx of [-.57,.57])for(const zz of [-.32,.32]){
      g.rod([x+xx,.105,z+zz-.036],[x+xx,.105,z+zz+.036],.095,C.rubber,10);
      g.box(x+xx,.20,z+zz,.069,.12,.07,C.steel);
    }
    g.box(x,.266,z,1.45,.11,.93,C.frame);
    for(const xx of [-.65,.65])for(const zz of [-.396,.396])g.box(x+xx,.79,z+zz,.047,1.09,.05,C.steel);
    g.box(x,.80,z,1.43,.070,.89,C.panel);
    if(variant) {
      for(const yy of [.34,.85])for(const dx of [-.33,.33])
        shopKit.tote(g,x+dx,yy,z,.55,.28,.67,'#627f89');
    } else {
      for(const yy of [.38,.91])for(const dx of [-.41,.02,.45]){
        g.rod([x+dx,yy,z-.24],[x+dx,yy+.063,z+.21],.071,C.dark,10);
        g.ring([x+dx,yy+.084,z+.23],'z',.139,.066,.056,C.steel,12);
      }
    }
  }
  function liftCell(g) {
    overhead(g);
    shopKit.track(g,-3.20,5.35,0,.015,.99);
    for(const x of [4.82,6.52])supplyCart(g,x,-1.93,x>5.8);
    supplyCart(g,-5.38,1.96,true);
    shopKit.cabinet(g,-5.26,-2.11,0);
    shopKit.fence(g,[3.76,-2.78],[6.98,-2.78],1.14);
    for(const x of [-1.25,1.25])safetyPosts(g,x,1.77);
    // Suspended tool balancer and socket hose at the side of the marriage deck.
    upright(g,2.40,-1.76,2.35);
    g.box(1.94,2.35,-1.76,1.01,.095,.112,C.steel);
    g.rod([1.53,2.13,-1.84],[1.53,2.13,-1.68],.18,C.blue,12);
    g.tube([[1.53,2.07,-1.75],[1.53,1.15,-1.75],[1.39,.93,-1.71],[1.25,1.03,-1.63]],.026,C.rubber,7);
    g.rod([1.25,1.03,-1.63],[1.25,1.26,-1.62],.059,C.steel,8);
  }
  workshopStations[4]={
    items:[
      {name:"Overhead rail",at:[-3.09,3.2,0]},
      {name:"Body carrier",at:[-.64,2.63,.91]},
      {name:"Chassis lift",at:[.05,.30,.47]},
      {name:"Tool balancer",at:[1.53,2.1,-1.76]},
      {name:"Parts cart",at:[5.62,.82,-1.93]}
    ],
    fixed:liftCell,
    moving(g,step,t) {
      const p=smooth(t), liftProgress=step<2?0:step===2?p:step===4?1-smooth(t/.38):1;
      const carX=step===0?mix(-3.42,-1.50,p):step===1?mix(-1.50,0,p):step===4?3.50*smooth((t-.39)/.61):0;
      const modX=step===0?mix(2.89,1.62,p):step===1?mix(1.62,0,p):0;
      const height=.24+.46*liftProgress;
      const chassisX=step===4?carX:modX,chassisY=height-.022;
      const shellY=step<=1?1.38:step===2?mix(1.38,.678,p):chassisY;
      scissor(g,chassisX,height);
      grouped(g,chassisX,chassisY,0,()=>finishingParts.chassis(g,0));
      grouped(g,carX,shellY,0,()=>finishingParts.shell(g,C.shell,undefined,true));
      const open=step===4?smooth(t/.21):0;
      const hangerY=step===4?mix(.996,2.06,smooth(t/.40)):shellY+.318;
      handler(g,step===4?0:carX,hangerY,open*.46);
      g.anchors[1]=[(step===4?0:carX)-.64,(hangerY+3.1)/2,.91+open*.46];
      g.anchors[2]=[chassisX,height,.47];
      if(step===3)grouped(g,0,chassisY,0,()=>finishingParts.fasteners(g,p));
      const z=1.93;
      shopKit.robot(g,{x:-1.34,y:.028,z,scale:.70,yaw:1.13,shoulder:.92,elbow:-2.02,wrist:.42+(step===3?p*.32:0),tool:'grip'});
    }
  };
  function inspectionLane(g) {
    const laneHeight=.235;
    for(const s of [-1,1]) {
      // Leave openings at the two axles so the driven rollers remain visible through the deck.
      for(const [left,right] of [[-6.835,-.585],[.045,1.495],[2.125,6.835]]){
        const x=(left+right)/2;
        g.box(x,laneHeight/2,s*.665,right-left,laneHeight,.62,C.frame);
        g.box(x,laneHeight+.008,s*.665,right-left,.016,.59,C.panel);
      }
      for(const x of [-.27,1.81])for(const cheek of [-1,1]) {
        g.box(x,.136,s*.665+cheek*.235,.626,.248,.12,C.frame);
      }
      g.box(0,laneHeight+.014,s*.99,13.70,.028,.052,C.guard);
    }
    g.box(-.23,.022,0,8.96,.043,.68,C.dark);
    for(const x of [-3.5,-2.46,-1.42,-.38,.66,1.70,2.74,3.78])
      g.box(x,.066,0,.064,.071,.64,'#47606a');
    for(const x of [-2.98,2.96]) {
      for(const z of [-.30,.30])g.box(x,.105,z,.62,.15,.031,C.frame);
      for(let i=0;i<7;i++)g.box(x-.27+i*.09,.182,0,.043,.025,.62,C.steel);
    }
    for(const x of [-3.93,-2.41,-.88]) {
      for(const s of [-1,1]){
        const z=s*1.14;
        upright(g,x,z,1.91);
        g.rod([x,1.84,z],[x,2.27,s*.78],.056,C.steel,8);
        g.rod([x,2.27,s*.78],[x,2.27,s*.30],.056,C.steel,8);
        g.rod([x,2.213,s*.78],[x,2.213,s*.32],.038,C.lamp,8);
        lamp(g,x,z,1.14,1.20);
      }
    }
  }
  function consoleBay(g) {
    g.box(3.68,.50,-2.36,1.76,.93,.80,C.frame);
    g.box(3.68,1.01,-2.34,1.88,.115,.95,C.panel);
    for(const x of [3.28,4.08]) {
      g.box(x,1.27,-2.52,.088,.48,.081,C.dark);
      g.box(x,1.57,-2.49,.67,.44,.094,C.frame);
      g.box(x,1.57,-2.429,.592,.367,.032,'#263f49');
      for(let j=0;j<3;j++)g.box(x,1.46+j*.096,-2.409,.53,.012,.008,'#4d6774');
      g.box(x,1.08,-2.111,.51,.036,.193,C.dark);
      for(let j=0;j<4;j++)g.box(x,1.101,-2.181+j*.046,.462,.009,.022,C.steel);
      g.chamferBox(x+.315,1.086,-2.089,.081,.046,.131,.018,C.dark);
    }
    for(const x of [3.0,3.52,4.05])g.box(x,.53,-1.949,.41,.67,.032,C.panel);
    g.box(5.50,1.01,-2.79,.50,1.95,.61,C.panel);
    g.box(5.50,1.46,-2.471,.34,.36,.023,C.dark);
    for(let i=0;i<6;i++)g.box(5.50,.35+i*.10,-2.463,.36,.026,.018,C.frame);
    duct(g,[[-.65,2.56,-.94],[-.65,2.56,-2.20],[5.46,2.56,-2.20],[5.46,2.56,-2.78],[5.46,1.98,-2.78]],.123);
    g.ring([-.65,2.50,-.90],'x',.264,.12,.20,C.frame,16);
  }
  function extraction(g,k) {
    // Route the flexible drop behind the rear corner before approaching the outlet.
    const z=mix(-1.06,-.395,k),y=mix(1.23,.56,k);
    const pts=[[-.64,2.39,-.98],[-.695,2.09,-1.12],[-.878,1.71,-1.153],
      [-1.145,y+.36,z-.105],[-1.218,y+.144,z-.041],[-1.174,y,z],[-1.10,y,z]];
    g.tube(pts,.073,C.rubber,12);
    for(let j=1;j<pts.length;j++){
      const p=pts[j-1],q=pts[j],n=Math.ceil(Math.hypot(...p.map((v,i)=>v-q[i]))/.078);
      const at=t=>p.map((v,i)=>mix(v,q[i],t/n));
      for(let r=0;r<n;r++)g.rod(at(r+.18),at(r+.44),.081,C.frame,10);
    }
    g.rod([-1.13,y,z],[-1.055,y,z],.084,C.steel,12);
    g.ring([-1.021,y,z],'x',.105,.066,.108,C.dark,16);
  }
  function resultColumn(g,pass) {
    const x=3.01,z=1.28;
    g.box(x,.055,z,.28,.10,.28,C.dark);
    g.rod([x,.10,z],[x,1.27,z],.048,C.steel,10);
    g.rod([x,1.27,z],[x,1.44,z],.091,pass?C.frame:C.amber,12);
    g.rod([x,1.45,z],[x,1.61,z],.091,pass?'#7fc398':C.frame,12);
    g.rod([x,1.61,z],[x,1.64,z],.092,C.dark,12);
  }
  workshopStations[5]={
    items:[
      {name:"Light tunnel",at:[-2.41,1.63,1.14]},
      {name:"Test rollers",at:[1.81,.29,.66]},
      {name:"Inspection pit",at:[2.93,.17,.04]},
      {name:"Exhaust hose",at:[-.77,1.11,-.88]},
      {name:"Test console",at:[3.68,1.59,-2.43]},
      {name:"Signal tower",at:[3.01,1.49,1.28]}
    ],
    fixed(g) {
      inspectionLane(g);consoleBay(g);
      shopKit.fence(g,[3.84,1.76],[6.85,1.76],.87);
      for(const x of [-5.93,6.69])safetyPosts(g,x,-1.44);
    },
    moving(g,step,t) {
      const p=smooth(t);
      const carX=step===0?mix(-5.03,-2.53,p):step===1?mix(-2.53,.77,p):step===4?mix(.77,4.91,smooth((t-.22)/.78)):.77;
      const rot=-carX/.335-(step===2?4*Math.PI*t:0);
      // Tyres sit on the deck initially, then ride over the raised roller pair.
      const dx=Math.abs(carX-.77);
      const carY=Math.max(.216,.225+Math.sqrt(Math.max(0,.417**2-(dx-.148)**2))-.37);
      grouped(g,.77,.139,0,()=>finishingParts.rollers(g,step===2?t:0));
      grouped(g,carX,carY,0,()=>studioVehicle(g,{color:C.shell,rotation:rot}));
      const k=step===2?smooth(t/.16):step===3?1:step===4?1-smooth(t/.18):0;
      extraction(g,k);resultColumn(g,step===4&&t>.22);
      if(step===1) {
        const xx=mix(1.33,-1.33,p),w=finishingParts.frontWidth(xx);
        for(const s of [-1,1]){
          g.rod([carX+xx,carY+finishingParts.skirt(xx)+.022,s*(w-.043)],
            [carX+xx+.018,carY+finishingParts.belt(xx)-.088,s*(w+.007)],.017,'#dfefeb',6);
        }
      }
      for(const [i,dx] of [[0,3.28],[1,4.08]])for(let j=0;j<3;j++) {
        const v=step<2?.1:step===2?.27+.20*Math.sin(t*8+j+i):step===3?.24+.72*smooth(t*3-j):.92;
        g.box(dx-.245+.23*v,1.46+j*.096,-2.393,.46*v,.021,.013,step===4?C.blue:C.amber);
      }
    }
  };
})();
