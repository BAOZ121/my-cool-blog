// Process cells share a fixed machine layout throughout their five instructional operations.
(() => {
  const P=formingParts, K=shopKit;
  const frame='#4c6878', navy='#294351', rail='#a8bcc4', teal='#4e9693';
  const gold='#e9b462', tool='#819bab', black='#354652', orange='#e38c42', yellow='#ce9b41';
  const ease=(t,a=0,b=1)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
  const mix=(a,b,t)=>a+(b-a)*t;
  function foot(g,x,z,h,w=.15){
    g.box(x,.055,z,w+.15,.10,w+.15,frame);
    g.box(x,h/2,z,w,h,w,frame);
  }
  function travelFrame(g,x0,x1,z0,z1,h){
    const m=(z0+z1)/2;
    for(const x of [x0,x1])for(const z of [z0,z1]){
      const sign=z===z0?1:-1;
      foot(g,x,z,h,.15);
      g.box(x,.35,z,.172,.55,.172,yellow);
      for(const y of [.23,.46])g.box(x,y,z,.178,.076,.178,navy);
      g.box(x,h-.16,z,.205,.24,.205,teal);
      g.rod([x,h-.47,z],[x,h-.08,z+sign*.44],.045,tool,6);
    }
    for(const z of [z0,z1])g.box((x0+x1)/2,h,z,x1-x0+.21,.18,.16,frame);
    // Runway rails follow the carriage along Z.
    for(const x of [x0,x1]){
      g.box(x,h,m,.096,.17,z1-z0+.20,frame);
      for(const y of [h-.084,h+.084])g.box(x,y,m,.22,.035,z1-z0+.20,tool);
      g.box(x,h+.12,m,.079,.045,z1-z0+.09,rail);
      for(const z of [z0,z1])g.box(x,h+.17,z,.113,.14,.064,orange);
    }
  }
  function overhead(g,x0,x1,y,z,finish){
    const mid=(x0+x1)/2;
    g.box(mid,y,z,x1-x0,.22,.16,finish);
    for(const side of [-1,1])g.box(mid,y+side*.112,z,x1-x0,.043,.28,finish);
    for(let i=0;i<=6;i++)g.box(mix(x0,x1,i/6),y,z,.034,.219,.217,finish);
    for(const x of [x0,x1]){
      g.box(x,y,z,.29,.155,.55,navy);
      for(const dz of [-.174,.174]){
        g.rod([x-.16,y-.047,z+dz],[x+.16,y-.047,z+dz],.09,tool,12);
        g.rod([x-.177,y-.047,z+dz],[x+.177,y-.047,z+dz],.047,navy,10);
      }
    }
  }
  function vacuum(g,x,y,z,width,span){
    g.box(x,y+.22,z,width+.18,.10,.109,teal);
    g.box(x,y+.266,z,.34,.089,.274,frame);
    g.rod([x,y+.29,z],[x,y+.325,z],.128,rail,14);
    for(const dx of [-width/2,width/2]){
      g.box(x+dx,y+.19,z,.075,.065,span+.15,rail);
      for(const dz of [-span/2,span/2]){
        g.tube([[x+dx*.38,y+.24,z],[x+dx*.88,y+.28,z+dz*.3],
          [x+dx,y+.242,z+dz],[x+dx,y+.209,z+dz]],.012,black,6);
        g.rod([x+dx,y+.219,z+dz],[x+dx,y+.047,z+dz],.026,teal,8);
        for(const h of [.077,.107,.137])
          g.rod([x+dx,y+h,z+dz],[x+dx,y+h+.014,z+dz],.04,rail,9);
        g.rod([x+dx,y+.063,z+dz],[x+dx,y+.024,z+dz],.054,black,12);
        g.rod([x+dx,y+.027,z+dz],[x+dx,y,z+dz],.084,black,12);
      }
    }
  }
  const rollerXs=[-2.1,-1.67,-1.24,-.81,-.38,.05,.48];
  const stripLevel=(x,start=1.209)=>{
    if(x<-3.14){
      const p=(x+4.80)/1.66;
      return mix(start,1.20,ease(p))-.082*Math.sin(p*Math.PI)**2;
    }
    if(x<-2.10)return mix(1.20,1.31,ease(x,-3.14,-2.10));
    if(x>.48)return 1.238;
    const amp=mix(.086,.014,(x+2.10)/2.58);
    return 1.224+amp*Math.cos((x+2.10)*Math.PI/.43);
  };
  function steelFixed(g){
    // Reserve coil and delivery cradle connect to the overhead loading bridge.
    travelFrame(g,-6.55,-3.65,-2.87,1.55,3.48);
    for(const x of [-6.25,-5.65]){
      g.box(x,.18,-1.82,.23,.34,1.66,frame);
      g.group(()=>g.box(0,0,0,.15,.17,1.34,tool),{x,y:.43,z:-1.82,rz:x<-6?-.58:.58});
    }
    P.coil(g,-5.95,1.21,-1.82,.72,1.16,0,true);
    P.headstock(g,-4.8,2,-1.17);
    P.drive(g,-4.8,2,-1.42,.62);
    g.box(-4.8,.81,-1.67,.52,1.6,.53,frame);
    g.box(-4.8,1.71,-1.67,.61,.25,.59,teal);
    // Pinch rolls and staggered levelling rolls operate at one continuous pass line.
    for(const z of [-.72,.72]){
      const side=Math.sign(z);
      g.box(-1.41,.76,z,4.09,.16,.14,navy);
      g.box(-1.41,.26,z,4.09,.16,.14,frame);
      for(const x of [-3.36,-2.23,-.85,.49])foot(g,x,z,.77);
      g.box(-3.14,1.14,z,.45,.98,.168,teal);
      for(const y of [.98,1.39])P.bearing(g,-3.14,y,z+side*.08,.17,side);
      for(const x of [-3.37,-2.91]){
        g.box(x,1.24,z,.065,1.04,.19,frame);
        g.rod([x,1.75,z],[x,1.82,z],.043,rail,6);
      }
      g.box(-3.14,1.68,z,.58,.13,.25,teal);
      g.rod([-3.14,1.72,z],[-3.14,1.94,z],.078,navy,12);
      g.box(-.81,.64,z,2.926,.27,.28,teal);
      g.box(-.81,.52,z,2.96,.05,.32,rail);
      g.box(-.81,1.85,z,2.96,.14,.23,teal);
      for(const x of [-2.31,.69]){
        g.box(x,1.31,z,.13,1.22,.25,frame);
        g.box(x,1.45,z+side*.133,.046,.70,.023,rail);
      }
      g.tube([[-2.31,.86,z+side*.145],[-2.31,.62,z+side*.26],
        [.69,.62,z+side*.26],[.69,.86,z+side*.145]],.023,black,8);
      for(const x of [-1.67,-.81,.05]){
        g.rod([x,1.56,z],[x,2.05,z],.071,rail,14);
        g.rod([x,1.78,z],[x,2.03,z],.122,frame,14);
        g.rod([x,2.02,z],[x,2.073,z],.087,tool,10);
      }
    }
    for(const y of [.98,1.39])g.rod([-3.14,y,-.71],[-3.14,y,.71],.18,tool,20);
    for(const [i,x] of rollerXs.entries()){
      const y=stripLevel(x)+(i%2?1:-1)*.218;
      g.rod([x,y,-.78],[x,y,.78],.201,rail,20);
      for(const z of [-.83,.83]){
        const support=i%2?1.80:.74;
        g.box(x,(support+y)/2,z,.228,Math.abs(y-support),.103,frame);
        g.box(x,y,z,.304,.28,.13,tool);
        P.bearing(g,x,y,z+Math.sign(z)*.064,.13,Math.sign(z));
      }
    }
    g.box(-.81,.68,-1.249,2.85,1.36,.564,navy);
    g.box(-.81,1.24,-1.24,2.85,.177,.58,teal);
    for(const x of [-2.1,-1.24,-.38,.48])P.drive(g,x,1.04,-1.51,.524);
    K.rollerBed(g,.72,1.45,0,1.209,1.35);
    for(const z of [-.90,.90]){
      foot(g,1.75,z,2.31,.213);
      g.box(1.75,1.21,z,.44,.44,.218,teal);
      g.box(1.75,1.86,z,.29,.88,.224,teal);
      g.box(1.75,1.90,z+Math.sign(z)*.117,.12,.54,.023,tool);
      g.rod([1.75,2.34,z],[1.75,2.46,z],.087,rail,6);
    }
    g.box(1.75,2.31,0,.47,.24,2.11,teal);
    for(const z of [-.57,.57]){
      g.rod([1.76,1.94,z],[1.76,2.56,z],.116,frame,16);
      g.rod([1.76,1.94,z],[1.76,2.012,z],.135,tool,16);
      g.rod([1.76,2.54,z],[1.76,2.62,z],.14,tool,16);
    }
    g.tube([[1.76,2.60,-.57],[1.76,2.68,-.49],[1.76,2.68,.49],[1.76,2.60,.57]],.035,black,8);
    g.box(1.75,1.115,0,.31,.18,1.63,navy);
    K.rollerBed(g,2.00,5.94,0,1.21,1.35);
    travelFrame(g,3.24,6.23,-2.89,1.24,2.92);
    for(const z of [-2.51,-1.55])g.box(4.76,.24,z,3.04,.42,.17,frame);
    for(let i=0;i<5;i++)g.box(4.76,.49+i*.033,-2.03,2.76,.028,1.13,i%2?tool:rail);
    K.fence(g,[-2.77,-2.70],[2.46,-2.70],1.26);
  }
  function steelMoving(g,s,t){
    const seat=s===0?ease(t,.02,.77):1, lift=s===0?0.16*(1-ease(t,.02,.19)):0;
    const cz=1.17*(1-seat),cy=2+lift;
    const feed=[-4.80,-4.8,-2.14,.74,4.53];
    const end=s>0&&s<4?mix(feed[s],feed[s+1],ease(t)):feed[s];
    const turn=(end+4.8)/.798,radius=.813-.029*(end+4.8)/9.33;
    P.loadingSaddle(g,-4.8,cz,s===0?ease(t,.77,.98):1,cy,.813);
    P.coil(g,-4.8,cy,cz,radius,1.18,turn);
    g.anchors[0]=[-4.8,cy+.31,cz+.46];
    P.mandrel(g,-4.8,2,.443,seat,turn);
    // Suspend the coil from the upper bore. Both telescopic hooks withdraw before the beam rises.
    const release=s===0?ease(t,.77,.88):1;
    const hoistY=cy+.97+.251*(s===0?ease(t,.88,.99):1);
    overhead(g,-6.55,-3.65,3.76,cz,yellow);
    g.box(-4.80,3.548,cz,.6,.228,.44,yellow);
    g.rod([-5.12,3.466,cz],[-4.49,3.466,cz],.105,navy,16);
    for(const x of [-4.98,-4.62]){
      g.rod([x,3.47,cz],[x,hoistY+.041,cz],.017,black,8);
      g.box(x,hoistY+.062,cz,.08,.154,.17,frame);
    }
    g.box(-4.80,hoistY,cz,.26,.146,1.236,yellow);
    for(const side of [-1,1]){
      const end=cz+side*(.666+.111*release);
      g.box(-4.80,hoistY,cz+side*.552,.146,.102,.54,frame);
      g.box(-4.8,hoistY-.333,end,.155,.779,.096,yellow);
      g.box(-4.8,hoistY-.77,end-side*.059,.132,.056,.202,orange);
      g.box(-4.80,hoistY-.72,end,.149,.094,.097,navy);
      g.rod([-4.90,hoistY-.03,end],[-4.70,hoistY-.03,end],.06,navy,12);
      for(let i=1;i<=3;i++)g.box(-4.934,hoistY,cz+side*i*.169,.014,.144,.073,navy);
    }
    const cut=s===4?ease(t,.01,.20)*(1-ease(t,.21,.41)):0;
    for(const z of [-.57,.57])g.rod([1.76,2.26,z],[1.76,1.76-.28*cut,z],.058,rail,12);
    P.shearHead(g,1.76,1.68-.28*cut,1.51);
    if(s>0&&end>-4.8){
      const pts=[],stop=s===4?1.76:end;
      for(let i=0;i<=96;i++){
        const x=mix(-4.80,stop,i/96);pts.push([x,stripLevel(x,2-radius+.023)]);
      }
      P.ribbon(g,pts,-.55,.55,.024,gold);
    }
    for(const [i,x] of rollerXs.entries()){
      const sign=i%2?1:-1, y=stripLevel(x)+sign*.218;
      const a=sign*turn*3.97;
      const px=x+Math.cos(a)*.078,py=y+Math.sin(a)*.078;
      g.rod([px,py,.959],[px,py,.978],.018,gold,8);
    }
    const slide=s===4?ease(t,.19,.51):0,side=s===4?ease(t,.56,.87):0;
    const z=-2.03*side,py=1.238+.33*(s===4?ease(t,.47,.60):0)-.905*(s===4?ease(t,.86,.99):0);
    const center=mix((4.53+1.76)/2,4.76,slide);
    if(s===4)g.box(center,py-.012,z,2.77,.024,1.10,gold);
    const gy=s===4?mix(1.76,1.238,ease(t,.22,.49))+(py-1.238):1.76;
    overhead(g,3.24,6.23,3.20,z,teal);
    g.box(4.76,2.99,z,.70,.2,.42,teal);
    g.rod([4.76,2.99,z],[4.76,2.28,z],.104,navy,16);
    g.rod([4.76,2.43,z],[4.76,gy+.24,z],.061,rail,14);
    for(const x of [4.52,5])g.rod([x,2.975,z],[x,gy+.236,z],.033,tool,12);
    vacuum(g,4.76,gy,z,1.72,.70);
    g.anchors[4]=[4.76,gy+.21,z];
  }
  workshopStations[0]={
    items:[{name:"Coil loader",at:[-4.8,2.34,.46]},{name:"Pinch rolls",at:[-3.14,1.4,.7]},
      {name:"Leveling rolls",at:[-.85,1.40,.80]},{name:"Cutoff shear",at:[1.76,1.75,0]},
      {name:"Vacuum stacker",at:[4.76,1.0,-2.03]}],fixed:steelFixed,moving:steelMoving
  };

  // A main draw press, adjacent trimming station and a side transfer shuttle share the same panel.
  const drawX=-1.22,trimX=3.12;
  function pressFixed(g){
    K.rollerBed(g,-6.77,-2.82,0,1.17,1.82);
    g.box(-6.88,.055,-1.20,.91,.11,.86,navy);
    for(const z of [-2.75,-1.86])g.box(-5.58,.22,z,2.9,.35,.15,frame);
    for(let j=0;j<7;j++)g.box(-5.58,.43+j*.037,-2.30,2.65,.031,1.58,j%2?rail:tool);
    g.group(()=>{P.pressStand(g);P.lowerDie(g)},{x:drawX});
    g.group(()=>{
      P.lowerDie(g);
      for(const z of [-1.11,1.11]){
        g.box(0,.45,z,3.05,.19,.20,frame);
        for(const x of [-1.33,1.33])foot(g,x,z,2.51);
      }
      for(const x of [-1.16,1.16]){
        g.box(x,2.53,0,.382,.236,2.38,teal);
        for(const z of [-.57,.57]){
          g.rod([x,2.31,z],[x,2.814,z],.111,frame,16);
          g.rod([x,2.794,z],[x,2.861,z],.129,tool,16);
        }
        g.tube([[x,2.86,-.57],[x,2.97,-.49],[x,2.97,.49],[x,2.86,.57]],.039,black,8);
      }
      for(const z of [-1.11,1.11])g.box(0,2.425,z,2.79,.146,.17,frame);
    },{x:trimX});
    for(const z of [-1.44,1.44]){
      g.box(.91,1.36,z,6.74,.1,.11,rail);
      for(const x of [-2.25,.94,4.1])foot(g,x,z,1.30,.105);
    }
    K.rollerBed(g,4.80,7.06,0,1.17,1.68);
    for(const x of [2.03,4.25]){
      g.group(()=>g.box(0,0,0,.65,.07,1.49,tool),{x,y:.53,z:-1.38,rx:-.40});
    }
    K.tote(g,3.12,0,-2.24,3.10,.40,.92,teal);
    // Hydraulic supply behind the forming press, with a reservoir, pump and lift lines.
    g.box(-1.22,.39,-2.15,1.45,.66,.70,teal);
    g.box(-1.22,.74,-2.15,1.51,.07,.76,rail);
    g.rod([-1.66,.99,-2.15],[-.98,.99,-2.15],.166,tool,16);
    for(let i=0;i<6;i++)g.box(-1.62+i*.095,.99,-2.15,.026,.34,.34,frame);
    g.box(-.78,.92,-2.15,.28,.27,.33,frame);
    for(const x of [-.83,-.69]){
      g.tube([[x,1.04,-2.15],[x,1.28,-2.02],[x,1.31,-1.30],[x,2.85,-1.23],[x,2.86,-.68]],.030,black,8);
    }
    K.fence(g,[-3.14,-3.08],[.51,-3.08],1.34);
  }
  function pressMoving(g,s,t){
    const p=s===2?ease(t):s===3?1-ease(t,.01,.48):0;
    const clear=s>=4?1:s===3?ease(t,.22,.50):0;
    const travel=.782*p-.34*clear;
    const hold=s===0?0:s===1?ease(t,.04,.97):s===3?1-ease(t,.20,.46):s===4?0:1;
    g.group(()=>{P.tool(g,travel);P.holder(g,hold,.40*clear)},{x:drawX});
    const pickup=s===0?ease(t,.15,.49):1;
    const loaderX=mix(-5.58,-5.39,pickup),loaderZ=mix(-2.30,0,pickup);
    const loaderY=s===0?.703+.74*ease(t,.01,.17)-.241*ease(t,.43,.55):1.202;
    const feed=s===0?mix(loaderX,drawX,ease(t,.55,.99)):drawX;
    const shuttle=s===3?ease(t,.55,.88):s===4?1:0;
    const exit=s===4?ease(t,.79,.99):0;
    const x=mix(feed,trimX,shuttle)+2.92*exit;
    const depth=s>=3?.397:Math.max(0,travel-.385);
    const raised=s===3?ease(t,.35,.55)*(1-ease(t,.87,.99)):
      s===4?ease(t,.62,.79)*(1-ease(t,.93,.99)):0;
    const lift=.50*raised+(s===4?.451*ease(t,.93,.99):0);
    g.group(()=>P.panel(g,depth,0,lift+loaderY-1.202,s===4),{x,z:s===0?loaderZ:0});
    const stroke=s===4?ease(t,.04,.36)*(1-ease(t,.39,.61)):0;
    g.group(()=>{
      for(const dx of [-1.16,1.16]){
        const y=2.05-.81*stroke;
        for(const z of [-.57,.57])g.rod([dx,2.47,z],[dx,y+.13,z],.055,rail,12);
        P.shearHead(g,dx,y+.116,1.75);
      }
      if(s===4){
        const drop=ease(t,.37,.91);
        for(const side of [-1,1])g.group(()=>g.box(0,0,0,.14,.023,1.65,gold),
          {x:side*(1.21+.35*drop),y:1.19-.83*drop,z:-.65*drop,rx:-.4*drop,rz:side*.5*drop});
      }
    },{x:trimX});
    const clampX=s<3?drawX:s===3?mix(drawX,trimX,shuttle):trimX;
    for(const sign of [-1,1]){
      g.box(clampX,1.37,sign*1.44,.99,.20,.17,teal);
      for(const j of [-.61,.61]){
        const jawY=1.17+lift;
        g.box(clampX+j,(1.36+jawY)/2,sign*1.38,.11,Math.abs(jawY-1.36)+.12,.09,frame);
        const jawZ=1.25-(s===3?.23*ease(t,.20,.36)*(1-ease(t,.90,.99)):0);
        g.box(clampX+j,jawY,sign*jawZ,.16,.064,.47,rail);
      }
    }
    // Solve the destacker to its cup centre; the free blank follows the pads until handoff.
    const back=s===0?ease(t,.55,.82):1;
    const vx=loaderX-.15*back,vz=loaderZ-.31*back,vy=loaderY+.32*back;
    P.armLinkage(g,-6.88,-1.20,[vx,vy+.32,vz],.11);
    vacuum(g,vx,vy,vz,1.48,.96);
    g.anchors[0]=[vx,vy+.22,vz];
  }
  workshopStations[1]={
    items:[{name:"Blank feeder",at:[-5.8,.8,-2.2]},{name:"Draw press",at:[drawX,1.60,0]},
      {name:"Transfer rails",at:[.92,1.39,1.44]},{name:"Trim die",at:[trimX,1.50,-.6]},
      {name:"Outfeed rollers",at:[5.98,1.17,0]}],fixed:pressFixed,moving:pressMoving
  };

  const bodyX=-.57, lineZ=-.15, workY=2.027,workZ=.48;
  function skid(g,x){
    for(const z of [-.47,.47]){
      g.box(x,.47,lineZ+z,3.90,.17,.15,frame);
      for(const dx of [-1.31,1.31]){
        g.rod([x+dx,.35,lineZ+z-.1],[x+dx,.35,lineZ+z+.1],.10,black,14);
        g.box(x+dx,.69,lineZ+z,.17,.42,.15,teal);
      }
    }
    for(const dx of [-1.47,1.47])g.box(x+dx,.48,lineZ,.16,.12,1.18,tool);
  }
  function weldFixed(g){
    K.track(g,-7.18,7.26,lineZ,.14,1.02);
    // Upstream skid with floor pan and crossmembers waiting for side framing.
    skid(g,-5.18);
    for(const z of [-.49,.49])g.box(-5.18,.96,lineZ+z,3.35,.17,.15,rail);
    for(const dx of [-1.39,-.50,.48,1.40])g.box(-5.18+dx,1.0,lineZ,.15,.12,1.1,tool);
    for(const side of [-1,1])g.box(-5.18,1.02,lineZ+side*.24,1.61,.058,.46,tool);
    // Local extraction manifold and branch hoods behind the welding fixtures.
    for(const x of [-2.74,2.55])foot(g,x,-2.40,3.24,.15);
    g.rod([-2.85,3.24,-2.40],[3.70,3.24,-2.40],.18,rail,16);
    g.rod([3.67,3.24,-2.40],[3.67,1.30,-2.40],.18,tool,16);
    g.box(3.67,.77,-2.40,.83,1.42,.71,teal);
    g.box(3.67,.091,-2.4,.92,.18,.79,navy);
    for(let i=0;i<8;i++)g.box(3.67,.36+i*.068,-2.029,.626,.034,.045,frame);
    g.box(3.67,1.146,-2.024,.57,.295,.046,rail);
    for(const z of [-2.69,-2.11])g.box(3.67,1.478,z,.86,.044,.085,frame);
    for(const y of [1.54,2.25,3.04])
      g.rod([3.67,y,-2.4],[3.67,y+.062,-2.4],.215,frame,16);
    for(const x of [-2.71,-1.941,-1.381,-.06,.96,1.56,2.56,3.40])
      g.rod([x,3.24,-2.40],[x+.053,3.24,-2.40],.208,frame,16);
    for(const x of [-1.66,1.26]){
      g.rod([x,3.24,-2.42],[x,2.94,-1.57],.108,tool,14);
      for(let j=0;j<7;j++)g.box(x-.41+j*.14,2.71,-1.475,.028,.038,.661,tool);
      for(const z of [-1.83,-1.12])g.box(x,2.69,z,1.071,.061,.042,rail);
      for(const dx of [-.501,.501])g.box(x+dx,2.69,-1.475,.044,.059,.73,rail);
      g.mesh([[x-.12,2.94,-1.66],[x+.12,2.94,-1.66],[x+.12,2.94,-1.45],[x-.12,2.94,-1.45],
        [x-.5,2.69,-1.83],[x+.5,2.69,-1.83],[x+.5,2.69,-1.12],[x-.5,2.69,-1.12]],
        [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[0,1,2,3]],frame);
    }
    K.fence(g,[-3.27,-2.99],[2.95,-2.99],1.33);
    K.track(g,-2.39,1.13,2.45,.08,.52);
    // Two-column pass sensor at the outfeed, open between the transmitter and receiver.
    for(const z of [-1.37,1.18]){
      foot(g,4.88,z,1.65,.10);g.box(4.88,1.58,z,.16,.19,.14,teal);
      g.box(4.88,1.58,z+(z<0?.08:-.08),.072,.074,.018,rail);
    }
  }
  function spotArm(g,baseX,headX,headZ,gap){
    P.armLinkage(g,baseX,2.45,[headX,workY+.03,headZ+.68],.28);
    g.group(()=>P.weldHead(g,0,0,gap,false),{x:headX,y:workY-1.55,z:headZ});
  }
  function weldMoving(g,s,t){
    const release=s===4?ease(t,.01,.35):0;
    const bodyTravel=s===4?4.90*ease(t,.31,.99):0,bx=bodyX+bodyTravel;
    skid(g,bx);
    const separate=s===0?.72*(1-ease(t,.04,.68)):0;
    g.group(()=>{
      P.shell(g,separate);
      // Horizontal roof/body flange at the exposed eave, accessible from both sides.
      g.box(.07,workY-.015,workZ-lineZ-.05,1.05,.029,.19,tool);
      g.box(.07,workY+.016,workZ-lineZ+.017+separate,1.03,.029,.12,rail);
    },{x:bx,z:lineZ});
    for(const x of [-.92,.63])g.group(()=>P.locator(g,x,s===0?ease(t,.67,.96):1-release),{x:bodyX,z:lineZ});
    const spots=[-.38,-.16,.06,.28,.5],clock=Math.min(4.999,t*5);
    let target=spots[0],gap=.19,retreat=.67,marked=0;
    if(s===1)retreat=.67*(1-ease(t));
    if(s===2){retreat=0;gap=.19*(1-ease(t,.02,.85));}
    if(s===3){
      const i=Math.floor(clock),phase=clock-i;
      target=mix(spots[Math.max(0,i-1)],spots[i],ease(phase,.03,.38));
      gap=.15*(1-ease(phase,.38,.70)*(1-ease(phase,.83,.99)));
      retreat=0;marked=i+Number(phase>.74);
    }
    if(s===4){target=spots[4];retreat=.67*release;marked=5;}
    for(let i=0;i<marked;i++){
      const x=bx+spots[i];
      g.rod([x,workY+.03,workZ],[x,workY+.035,workZ],.029,'#a88564',14);
    }
    spotArm(g,bodyX+target*.72,bodyX+target,workZ+retreat,gap);
    g.anchors[2]=[bodyX+target*.72,1.22,2.43];
    g.anchors[3]=[bodyX+target,workY,workZ+retreat];
    K.robot(g,{x:-.30,z:-2.17,yaw:-1.77,scale:.84,shoulder:1.20-.20*(1-release),
      elbow:-1.38,wrist:.54,tool:'weld'});
  }
  workshopStations[2]={
    items:[{name:"Floor pan skid",at:[-5.18,1.04,lineZ]},{name:"Side fixture",at:[-1.45,1.01,.69]},
      {name:"Welding robot",at:[-.65,1.22,2.43]},{name:"Weld gun",at:[-.64,workY,workZ]},
      {name:"Fume hood",at:[1.26,2.73,-1.52]},{name:"Exit inspection",at:[4.88,1.22,1.18]}],
    fixed:weldFixed,moving:weldMoving
  };
})();
