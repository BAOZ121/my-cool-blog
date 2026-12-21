// Dimensions and motions are illustrative. All rails, dies, sheets and jaws are closed 3D solids.
const formingParts = (() => {
  const frame='#466678', dark='#233b4c', steel='#92aaba', edge='#c0d2db', brass='#e6ac5d';
  const amber='#f8c278', teal='#538f91', rubber='#324754', copper='#ca8357';
  const mix=(a,b,t)=>a+(b-a)*t;
  function ramp(t,start=0,end=1){
    const u=Math.max(0,Math.min(1,(t-start)/(end-start)));return u*u*(3-2*u);
  }
  function post(g,x,z,top,w=.13){
    g.box(x,.052,z,w+.19,.09,w+.16,frame);g.box(x,top/2,z,w,top,w,dark);
  }
  function pin(g,x,y,z,r=.036){
    g.rod([x,y,z],[x,y+.033,z],r,edge,6);
  }
  function axle(g,x,y,z,r,width,color,turn=0){
    g.rod([x,y,z-width/2],[x,y,z+width/2],r,color,24);
    for(const side of [-1,1]){
      const end=z+side*width/2;
      g.rod([x,y,end],[x,y,end+side*.053],r*.48,dark,14);
      g.rod([x,y,end+side*.052],[x,y,end+side*.074],r*.24,steel,8);
      g.rod([x+Math.cos(turn)*r*.65,y+Math.sin(turn)*r*.65,end],
        [x+Math.cos(turn)*r*.65,y+Math.sin(turn)*r*.65,end+side*.008],r*.11,brass,8);
    }
  }
  // A ribbon has two faces, two edges and capped ends (constant sheet thickness).
  function ribbon(g,samples,z0,z1,thickness,color){
    const verts=[],faces=[];
    if(samples.length===2){
      const [a,b]=samples,n=Math.max(1,Math.ceil(Math.abs(b[0]-a[0])/.18));
      samples=Array.from({length:n+1},(_,i)=>[mix(a[0],b[0],i/n),mix(a[1],b[1],i/n)]);
    }
    for(const [x,y] of samples)verts.push([x,y,z0],[x,y,z1],[x,y-thickness,z1],[x,y-thickness,z0]);
    for(let i=0;i<samples.length-1;i++)for(let side=0;side<4;side++){
      const a=4*i+side,b=4*i+(side+1)%4;
      faces.push([a,a+4,b+4,b]);
    }
    const n=verts.length;faces.push([0,1,2,3],[n-1,n-2,n-3,n-4]);g.mesh(verts,faces,color);
  }
  function bed(g,x0,x1,y,width,spin,spacing=.36){
    const mid=(x0+x1)*.5,len=x1-x0;
    const n=Math.ceil((len-.24)/spacing);
    for(const z of [-width/2,width/2]){
      const side=Math.sign(z);
      g.box(mid,y-.09,z,len,.14,.115,frame);
      g.box(mid,y-.025,z,len,.028,.129,steel);
      g.box(mid,.222,z,len-.18,.065,.059,frame);
      for(const sign of [-1,1]){
        const x=mid+sign*(len/2-.12);
        post(g,x,z,y-.12,.095);
        g.rod([x,.225,z],[mid+sign*.032,y-.158,z],.026,steel,6);
        for(const dx of [-.086,.086])pin(g,x+dx,.094,z+side*.075,.025);
      }
      for(let j=0;j<=n;j++){
        const x=x0+.12+j*(len-.24)/n;
        g.box(x,y-.085,z+side*.061,.135,.117,.024,dark);
        bearing(g,x,y-.079,z+side*.072,.052,side);
      }
    }
    for(let j=0;j<=n;j++){
      const x=x0+.12+j*(len-.24)/n;
      axle(g,x,y-.061,0,.061,width-.07,steel,spin);
      for(const side of [-1,1]){
        const z=(width*.5-.17)*side;
        g.rod([x,y-.061,z],[x,y-.061,z+side*.039],.062,rubber,12);
      }
    }
    const x=x1-.41,z=-width/2-.12;
    g.box(x,y-.149,z,.402,.27,.194,frame);
    drive(g,x,y-.16,z-.08,.369);
  }
  // Wound strip has one continuous spiral on each cut face, plus a rolled steel bore.
  function coil(g,x,y,z,r,width,turn=0,banded=false){
    const core=.253,segments=56,turns=banded?8:11;
    g.ring([x,y,z],'z',r,core,width,'#b3c4ce',segments);
    for(const side of [-1,1]){
      const end=z+side*(width/2+.002);
      const v=[],f=[];
      for(let i=0;i<=segments*turns;i++){
        const [c,s]=StudioGeometry.directions(segments)[i%segments];
        const dx=c*Math.cos(turn)-s*Math.sin(turn),dy=s*Math.cos(turn)+c*Math.sin(turn);
        const rad=core+.019+(r-core-.037)*i/(segments*turns);
        v.push([x+rad*dx,y+rad*dy,end],[x+(rad+.010)*dx,y+(rad+.010)*dy,end]);
        const j=i*2;if(i)f.push([j-2,j-1,j+1,j]);
      }
      g.mesh(v,f,'#647e8f');
      g.ring([x,y,end],'z',core+.018,core-.004,.013,frame,32);
      for(const a of [turn+.43,turn+3.57]){
        g.group(()=>{
          g.box(r-.061,0,0,.108,.034,.009,brass);
          g.box(r-.089,.039,0,.052,.018,.009,dark);
        },{x,y,z:end,rz:a});
      }
    }
    if(banded)for(const dz of [-.30,.30]){
      g.ring([x,y,z+dz],'z',r+.009,r-.002,.055,frame,40);
      g.box(x,y+r+.012,z+dz,.12,.018,.071,brass);
    }
  }
  function bearing(g,x,y,z,r,side=1){
    g.rod([x,y,z],[x,y,z+side*.051],r,teal,16);
    g.rod([x,y,z+side*.05],[x,y,z+side*.066],r*.77,dark,16);
    g.rod([x,y,z+side*.066],[x,y,z+side*.082],r*.48,edge,12);
    g.rod([x,y,z+side*.082],[x,y,z+side*.096],r*.25,frame,6);
  }
  function headstock(g,x,y,z){
    g.box(x,.075,z,1.26,.15,.55,dark);
    g.box(x,y*.49,z,.84,y*.89,.37,teal);
    for(const s of [-1,1]){
      const sx=x+s*.44;
      g.box(sx,y*.49,z,.098,y*.89,.46,frame);
      g.rod([sx,.16,z],[sx,.22,z],.046,steel,6);
      g.rod([x+s*.24,y-.24,z+.19],[x+s*.24,y-.24,z+.245],.034,edge,6);
    }
    g.box(x,y-.17,z,.95,.41,.46,teal);
    g.rod([x,y,z-.26],[x,y,z+.24],.39,teal,32);
    bearing(g,x,y,z+.237,.35);
    g.box(x,y*.39,z+.192,.57,y*.35,.027,frame);
    for(let i=0;i<6;i++)g.box(x,y*(.28+.044*i),z+.216,.43,.026,.035,steel);
    for(const side of [-1,1])for(const dz of [-.18,.18])pin(g,x+side*.55,.15,z+dz);
  }
  function mandrel(g,x,y,reach,seat,turn){
    // The three segmented shoes remain inside the bore while the jaws open.
    g.rod([x,y,-.77],[x,y,reach],.147,steel,28);
    for(let j=0;j<3;j++){
      const a=j*Math.PI*2/3+turn,rr=.179+.037*seat;
      g.group(()=>{
        g.box(rr-.04,0,0,.107,.153,reach*2,frame);
        g.box(rr,0,0,.048,.137,reach*2+.02,steel);
        g.box(rr-.001,0,reach+.009,.043,.091,.011,brass);
      },{x,y,rz:a});
    }
    bearing(g,x,y,reach,.138);
  }
  function drive(g,x,y,z,depth=.52){
    // Finned motor, reduction case, terminal box and fan end bell.
    g.rod([x,y,z],[x,y,z-depth],.147,teal,20);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      g.group(()=>g.box(.147,0,0,.031,.024,depth*.62,frame),{x,y,z:z-depth*.55,rz:a});
    }
    for(const dz of [.12,.89])
      g.rod([x,y,z-depth*dz],[x,y,z-depth*dz-.045],.168,frame,20);
    g.box(x,y+.168,z-depth*.43,.19,.089,.17,teal);
    bearing(g,x,y,z-depth,.138,-1);
    g.box(x,y-.16,z-depth*.55,.32,.05,depth*.84,frame);
  }
  function shearHead(g,x,y,width){
    g.box(x,y,0,.20,.196,width,teal);
    g.box(x,y-.111,0,.119,.045,width,frame);
    g.box(x,y-.155,0,.069,.066,width-.02,edge);
    for(const side of [-1,1]){
      g.box(x+side*.104,y+.011,0,.014,.119,width-.046,brass);
      for(let i=-4;i<=4;i++){
        const z=i*width*.105;
        g.mesh([[x+side*.113,y-.048,z-.066],[x+side*.113,y-.048,z+.009],
          [x+side*.113,y+.070,z+.071],[x+side*.113,y+.070,z-.004]],[[0,1,2,3]],dark);
      }
    }
  }
  function loadingSaddle(g,x,z,retracted,cy=1.56,r=.77){
    // Show the handoff to the expanding mandrel. Both support rolls clear the
    // outgoing strip before the reel starts to feed.
    const y=cy-Math.sqrt((r+.098)**2-.269**2)-.304*retracted;
    const top=y-.066;
    for(const dx of [-.32,.32]){
      g.box(x+dx,.04,.59,.135,.071,2.76,dark);
      g.box(x+dx,.087,.59,.077,.027,2.76,steel);
      for(const dz of [-.351,.351]){
        const p=x+dx,q=z+dz;
        g.rod([p-.087,.166,q],[p+.087,.166,q],.072,frame,16);
        g.rod([p-.104,.166,q],[p+.104,.166,q],.033,edge,8);
      }
    }
    g.box(x,.235,z,.962,.103,.936,frame);
    g.box(x,.304,z,.782,.061,.82,teal);
    for(const dx of [-.269,.269]){
      const xx=x+dx;
      g.rod([xx,.312,z],[xx,top,z],.097,steel,16);
      for(const dz of [-.322,.322])
        g.rod([xx,.313,z+dz],[xx,top,z+dz],.035,edge,10);
      const sleeve=Math.min(.57,top-.014);
      g.rod([xx,.312,z],[xx,sleeve,z],.119,frame,16);
      g.rod([xx,sleeve-.043,z],[xx,sleeve,z],.135,dark,16);
      axle(g,xx,y,z,.098,.764,rubber);
      for(const side of [-1,1]){
        const p=z+side*.4;
        g.box(xx,y-.061,p,.227,.243,.071,brass);
        bearing(g,xx,y,p+side*.035,.065,side);
      }
    }
    g.box(x,top,z,.901,.095,.896,teal);
    for(const side of [-1,1]){
      g.box(x,top-.062,z+side*.44,.863,.051,.026,dark);
      for(let i=-3;i<=3;i++)g.box(x+i*.113,top-.062,z+side*.455,.061,.05,.01,brass);
    }
  }
  function reel(g,step,t){
    const seat=step===0?ramp(t,.03,.741):1;
    const z=(1-seat)*.75,x=-1.98,y=1.56;
    const turn=step===1?t*4.1:0,r=step===1?mix(.77,.741,t):.77;
    loadingSaddle(g,x,z,step===0?ramp(t,.76,.985):1);
    headstock(g,x,y,-1.05);
    drive(g,x,y,-1.25);
    coil(g,x,y,z,r,.99,turn);
    mandrel(g,x,y,.46,seat,turn);
    bed(g,-.50,2.90,.83,1.24,turn, .39);
    for(const zz of [-.68,.68]){
      g.box(-.34,.91,zz,.30,.71,.121,teal);
      for(const x of [-.506,-.174])g.box(x,.972,zz,.05,.749,.162,frame);
      g.box(-.34,1.335,zz,.435,.12,.196,teal);
      g.rod([-.34,1.384,zz],[-.34,1.554,zz],.072,steel,14);
      g.rod([-.34,1.540,zz],[-.34,1.589,zz],.093,frame,6);
      for(const y of [1,.653])bearing(g,-.34,y,zz+Math.sign(zz)*.058,.117,Math.sign(zz));
    }
    axle(g,-.34,1.00,0,.152,1.30,steel,-turn);
    axle(g,-.34,.653,0,.155,1.30,steel,turn);
    if(step===1){
      const length=mix(.30,4.28,ramp(t,.015,.99)),pts=[];
      for(let j=0;j<=42;j++){
        const u=j/42,px=x+u*length,span=Math.min(1,(px-x)/1.64);
        const py=mix(y-r+.020,.850,ramp(span))-.089*Math.sin(Math.PI*span)**2*(1-.51*t);
        pts.push([px,py]);
      }
      ribbon(g,pts,-.46,.46,.021,brass);
    }
  }
  function leveler(g,t){
    const stations=[-1.92,-1.30,-.68,-.06,.56,1.18,1.8],cy=1.31;
    const wave=x=>{
      if(x<stations[0])return cy+.08+.14*Math.sin((stations[0]-x)*3.55);
      if(x>1.8)return cy+.022;
      return cy+mix(.08,.022,(x+1.92)/3.72)*Math.cos((x+1.92)*Math.PI/.62);
    };
    for(const z of [-.85,.85]){
      g.box(-.06,.69,z,4.38,.2,.13,frame);
      for(const x of [-2.05,1.91])post(g,x,z,.64);
      for(const x of [-2.24,2.117]){
        g.box(x,1.42,z,.14,1.64,.233,teal);
        g.box(x,1.42,z+Math.sign(z)*.12,.067,1.40,.027,steel);
      }
      g.box(-.06,2.08,z,4.514,.20,.25,teal);
      for(const x of [-1.30,-.06,1.18]){
        g.rod([x,1.58,z],[x,2.134,z],.067,edge,16);
        g.rod([x,1.95,z],[x,2.318,z],.121,frame,14);
        g.rod([x,2.313,z],[x,2.365,z],.082,steel,8);
      }
    }
    for(const [i,x] of stations.entries()){
      const sign=i%2?1:-1,r=.299;
      const y=wave(x)+sign*(r+.014);
      axle(g,x,y,0,r,1.78,i%2?steel:'#7896a5',sign*t*5);
      for(const z of [-.90,.90]){
        const support=i%2?1.99:.68;
        g.box(x,(support+y)/2,z,.244,Math.abs(y-support),.14,frame);
        g.box(x,y,z,.31,.30,.142,teal);pin(g,x,y+.154,z);
        bearing(g,x,y,z+Math.sign(z)*.073,.135,Math.sign(z));
      }
    }
    const end=mix(1.94,3.14,ramp(t)),pts=[];
    for(let j=0;j<=85;j++){const px=mix(-3.11,end,j/85);pts.push([px,wave(px)])}
    ribbon(g,pts,-.63,.63,.021,brass);
    for(let j=0;j<7;j++){
      const x=-3.0+(j*.84+1.43*t)%6.06;
      if(x<end-.04)g.box(x,wave(x)+.002,.55,.026,.008,.13,amber);
    }
  }
  function blanking(g,step,t){
    const y=1.16;
    bed(g,-3,-.24,y,1.58,t*7);bed(g,.22,3.10,y,1.58,t*7);
    for(const z of [-.91,.91]){
      post(g,-.11,z,2.1,.15);
      const sign=Math.sign(z);
      g.box(-.11,1.32,z,.245,1.37,.164,teal);
      g.box(-.11,1.41,z+sign*.09,.095,1.07,.023,steel);
      for(const y of [.72,1.87,2.09]){
        g.box(-.11,y,z,.293,.126,.204,frame);
        for(const x of [-.196,-.024])g.rod([x,y,z+sign*.104],[x,y,z+sign*.133],.028,edge,6);
      }
    }
    g.box(-.11,2.13,0,.34,.23,1.96,frame);
    for(const y of [2.02,2.246])g.box(-.11,y,0,.399,.045,2.061,steel);
    for(let i=-3;i<=3;i++)g.box(-.112,2.13,i*.241,.403,.181,.037,teal);
    for(const z of [-.59,.59]){
      g.tube([[-.1,2.334,z],[.012,2.404,z],[.116,2.345,z],[.116,2.244,z]],.017,dark,9);
      g.rod([-.10,2.31,z],[-.10,2.355,z],.126,frame,16);
    }
    const cut=step===4?ramp(t,.00,.32)*(1-ramp(t,.37,.68)):0;
    for(const z of [-.59,.59])
      g.rod([-.10,2.12,z],[-.10,1.63-.20*cut,z],.058,steel,16);
    shearHead(g,-.10,1.55-.20*cut,1.52);
    for(const z of [-.59,.59]){
      g.rod([-.1,1.91,z],[-.1,2.33,z],.112,teal,16);
      g.rod([-.1,1.89,z],[-.1,1.94,z],.127,frame,16);
    }
    g.box(-.14,1.10,0,.22,.12,1.72,dark);
    const end=step===3?mix(.10,1.85,ramp(t)):1.85;
    const shift=step===4?ramp(t,.38,.97)*.94:0;
    ribbon(g,[[-2.94,y+.028],[-.10,y+.028]],-.66,.66,.025,brass);
    ribbon(g,[[-.10+shift,y+.028],[end+shift,y+.028]],-.66,.66,.025,brass);
  }
  studioModels[0]=(g,step,t)=>{
    if(step<=1)reel(g,step,t);else if(step===2)leveler(g,t);else blanking(g,step,t);
  };

  // Rings of matching rounded rectangles define the punch, die pocket and the two sheet surfaces.
  function roundedLoop(rx,rz,r,y,dx=0){
    const loop=[];
    for(let quadrant=0;quadrant<4;quadrant++){
      const a=quadrant*Math.PI/2;
      const x=(quadrant===0||quadrant===3?1:-1)*(rx-r);
      const z=(quadrant<2?1:-1)*(rz-r);
      for(let j=0;j<=5;j++){
        const angle=a+j*Math.PI/10;loop.push([dx+x+r*Math.cos(angle),y,z+r*Math.sin(angle)]);
      }
    }
    return loop;
  }
  function bridge(g,a,b,color){
    const n=a.length,faces=[];
    for(let j=0;j<n;j++){const k=(j+1)%n;faces.push([j,k,n+k,n+j])}
    g.mesh([...a,...b],faces,color);
  }
  function cap(g,loop,color){
    const middle=loop.reduce((s,p)=>s.map((v,j)=>v+p[j]/loop.length),[0,0,0]);
    g.mesh([middle,...loop],loop.map((_,i)=>[0,i+1,1+(i+1)%loop.length]),color);
  }
  // A second shallow draw in the pocket leaves a reinforcing bead around the panel floor.
  function pocket(g,rim,amount,metal,wall,center){
    const level=rim[0][1],cx=rim.reduce((sum,p)=>sum+p[0]/rim.length,0);
    const land=roundedLoop(.63,.29,.117,level,cx);
    const taper=roundedLoop(.555,.213,.094,level-amount,cx);
    const valley=roundedLoop(.495,.153,.067,level-amount,cx);
    const island=roundedLoop(.42,.091,.065,level,cx);
    bridge(g,rim,land,metal);bridge(g,land,taper,wall);
    bridge(g,taper,valley,metal);bridge(g,valley,island,wall);cap(g,island,center);
  }
  function lowerDie(g){
    const outer=roundedLoop(1.46,.98,.13,1.17),base=roundedLoop(1.46,.98,.13,.52);
    const lip=roundedLoop(1.00,.64,.20,1.17),bottom=roundedLoop(.76,.41,.16,.76);
    bridge(g,outer,base,frame);cap(g,base,dark);
    bridge(g,outer,lip,steel);
    bridge(g,lip,bottom,'#6b8c9a');pocket(g,bottom,.063,steel,frame,steel);
    for(const side of [-1,1]){
      g.box(0,1.102,side*.984,2.65,.12,.043,steel);
      g.box(0,.56,side*.984,2.66,.092,.066,teal);
      for(let i=-3;i<=3;i++){
        const x=i*.392;
        g.box(x,.82,side*.993,.089,.45,.083,teal);
        g.rod([x,1.098,side],[x,1.098,side*1.023],.039,dark,6);
      }
      for(const x of [-1.31,1.31])pin(g,x,1.17,side*.84);
    }
  }
  function panel(g,depth,dx,dy,trimmed=false){
    const top=1.202+dy,shrink=depth*.19;
    const outer=roundedLoop((trimmed?1.21:1.34)-shrink,.872-shrink*.45,.12,top,dx);
    const lip=roundedLoop(.976,.62,.187,top,dx),bottom=roundedLoop(.748,.398,.15,top-depth,dx);
    const underside=a=>a.map(([x,y,z])=>[x,y-.023,z]);
    bridge(g,outer,lip,brass);bridge(g,lip,bottom,brass);
    const a=underside(outer),b=underside(lip),d=underside(bottom);
    bridge(g,a,b,brass);bridge(g,b,d,brass);bridge(g,outer,a,amber);
    const bead=.059*ramp(depth,.29,.397);
    if(bead>.0001){
      pocket(g,bottom,bead,amber,brass,amber);pocket(g,d,bead,brass,copper,brass);
    }else{cap(g,bottom,brass);cap(g,d,brass)}
  }
  function tool(g,travel){
    const top=1.985-travel;
    const shoulder=roundedLoop(.932,.573,.162,top),bottom=roundedLoop(.724,.377,.145,top-.398);
    bridge(g,shoulder,bottom,steel);
    // A short-stroke insert forms the bead once the punch reaches the pocket.
    const extension=.054*ramp(travel,.675,.782);
    if(extension>.0001)pocket(g,bottom,extension,edge,steel,edge);else cap(g,bottom,edge);
    bridge(g,shoulder,roundedLoop(.932,.573,.162,top+.124),frame);
    g.box(0,top+.214,0,2.20,.18,1.51,teal);
    g.box(0,top+.144,0,2.23,.047,1.55,steel);
    for(const x of [-.71,.71]){
      g.rod([x,2.77,0],[x,top+.304,0],.107,edge,20);
      g.rod([x,top+.304,0],[x,top+.352,0],.186,dark,20);
    }
    for(const side of [-1,1])for(let j=-3;j<=3;j++){
      g.rod([j*.308,top+.236,side*.755],[j*.308,top+.236,side*.775],.037,edge,6);
    }
  }
  function holder(g,closed,extraLift){
    const y=mix(1.46,1.207,closed)+extraLift;
    const outer=roundedLoop(1.32,.855,.105,y),inner=roundedLoop(1.018,.667,.18,y);
    const upper=a=>a.map(([x,py,z])=>[x,py+.10,z]);
    bridge(g,outer,inner,steel);bridge(g,upper(outer),upper(inner),teal);
    bridge(g,outer,upper(outer),frame);bridge(g,inner,upper(inner),frame);
    for(const x of [-1.23,1.23])for(const z of [-.73,.73]){
      g.rod([x,y+.1,z],[x,2.67,z],.036,steel,12);
      g.rod([x,y+.1,z],[x,y+.164,z],.08,brass,12);
      g.rod([x,2.17,z],[x,2.72,z],.082,teal,12);
      for(let i=0;i<3;i++)g.rod([x,2.16+.05*i,z],[x,2.19+.05*i,z],.092,frame,12);
    }
  }
  function pressStand(g){
    for(const x of [-1.68,1.68])for(const z of [-1.15,1.15]){
      post(g,x,z,2.83,.231);
      g.box(x,.39,z,.361,.69,.373,teal);
      g.box(x,1.70,z,.29,1.93,.298,teal);
      g.box(x,1.72,z+Math.sign(z)*.152,.133,1.62,.022,frame);
      g.box(x-Math.sign(x)*.147,1.73,z,.023,1.86,.135,edge);
      for(const y of [.73,2.58])g.box(x,y,z,.342,.134,.34,steel);
    }
    for(const z of [-1.14,1.14]){
      g.box(0,2.888,z,3.72,.385,.354,teal);
      g.box(0,.43,z,3.6,.21,.28,frame);
      for(const y of [2.72,3.062])g.box(0,y,z,3.75,.056,.381,steel);
      for(const x of [-1.69,-1.2,-.72,0,.72,1.2,1.69]){
        g.box(x,2.88,z,.078,.305,.405,frame);
        g.rod([x,2.89,z+Math.sign(z)*.196],[x,2.89,z+Math.sign(z)*.22],.052,edge,6);
      }
    }
    for(const x of [-1.66,-1.23,0,1.23,1.66]){
      g.box(x,2.812,0,.30,.227,2.30,frame);
      g.box(x,.45,0,.29,.18,2.3,frame);
    }
    g.box(0,2.77,0,1.98,.183,.578,steel);
    for(const x of [-.71,.71]){
      g.rod([x,2.86,0],[x,3.285,0],.22,teal,20);
      for(const y of [2.865,3.265])g.rod([x,y,0],[x,y+.063,0],.253,frame,20);
      for(const side of [-1,1])pin(g,x+side*.17,3.33,0,.027);
      g.tube([[x,3.137,0],[x,3.137,-.61],[x,3.04,-.78],[x,2.824,-.78]],.039,rubber,8);
    }
  }
  function form(g,step,t){
    pressStand(g);lowerDie(g);
    const p=step===2?ramp(t):step===3?1-ramp(t,.02,.63):0;
    const clearance=step===3?ramp(t,.31,.66):0;
    const travel=.782*p-.32*clearance;
    const depth=step===3?.397:Math.max(0,travel-.385);
    const advance=step===0?mix(-1.65,0,ramp(t)):step===3?1.28*ramp(t,.76,.99):0;
    const lift=step===3?.49*ramp(t,.48,.76):0;
    if(step===0)bed(g,-3.15,-1.53,1.173,1.62,t*5,.33);
    tool(g,travel);
    const clamp=step===0?0:step===1?ramp(t,.07,.91):step===3?1-ramp(t,.26,.52):1;
    holder(g,clamp,.40*clearance);panel(g,depth,advance,lift);
  }
  function trim(g,t){
    const stroke=ramp(t,.025,.40)*(1-ramp(t,.49,.75))-.73*ramp(t,.51,.77),drop=ramp(t,.44,.97);
    for(const z of [-1.02,1.02]){
      g.box(0,.52,z,3.02,.19,.20,frame);
      for(const x of [-1.32,1.32])post(g,x,z,2.04);
    }
    lowerDie(g);
    for(const x of [-1.16,1.16]){
      g.box(x,2.04,0,.25,.19,2.14,frame);
      for(const z of [-.61,.61])g.rod([x,2.05,z],[x,1.72-.37*stroke,z],.049,steel,16);
      g.box(x,1.63-.37*stroke,0,.115,.19,1.70,steel);
      g.box(x,1.502-.37*stroke,0,.053,.08,1.66,edge);
    }
    const up=.49*ramp(t,.69,.86),dx=.72*ramp(t,.85,.99);
    panel(g,.397,dx,up,true);
    for(const side of [-1,1]){
      g.group(()=>g.box(0,0,0,.148,.024,1.66,brass),{
        x:side*(1.212+.65*drop),y:1.193-.83*drop,z:.2*drop,rz:-side*.83*drop,rx:.36*drop});
    }
  }
  studioModels[1]=(g,step,t)=>step===4?trim(g,t):form(g,step,t);

  function sideFrame(g,side,separation,color){
    // The side pressing retains open door apertures, inward returns on the
    // wheelhouses and a flanged roof rail. Everything travels with that side.
    const z=side*(.668+separation),y=.66+separation*.32;
    function flange(path,width,depth,paint=color){
      const v=[],faces=[];
      for(const [x,h,d=0] of path){
        const yy=y+h,zz=z-side*d;
        v.push([x,yy,zz],[x,yy+width,zz],[x,yy+width,zz-side*depth],[x,yy,zz-side*depth]);
      }
      for(let j=0;j<path.length-1;j++)for(let k=0;k<4;k++){
        const a=j*4+k,b=j*4+(k+1)%4;faces.push([a,b,b+4,a+4]);
      }
      const n=v.length;faces.push([0,3,2,1],[n-4,n-3,n-2,n-1]);g.mesh(v,faces,paint);
    }
    for(const q of [-1,1]){
      const axleX=q<0?-1.12:1.16;
      const arch=[],lip=[];
      for(let j=0;j<=20;j++){
        const a=Math.PI*j/20;
        arch.push([axleX+.421*Math.cos(a),.225+.421*Math.sin(a),-.009]);
        lip.push([axleX+.417*Math.cos(a),.225+.417*Math.sin(a),-.012]);
      }
      flange(arch,.103,.155,steel);flange(lip,.033,.031,edge);
      flange([[q*.55,.726],[q*1.12,.716],[q*1.49,.689,.037],[q*1.87,.548,.135]],.104,.103);
      flange([[q*1.53,.223],[q*1.64,.21,.045],[q*1.86,.218,.132]],.365,.071,steel);
      flange([[q*.56,.193],[q*.687,.199]],.539,.105);
      for(const h of [.35,.53,.66])g.rod([q*.621,y+h,z],[q*.621,y+h,z+side*.008],.026,frame,10);
      flange([[q*1.52,.60,.045],[q*1.69,.55,.066],[q*1.83,.49,.104]],.027,.011,edge);
    }
    flange([[-.717,.143],[.731,.143]],.138,.125);
    flange([[-.695,.162,-.007],[.694,.162,-.007]],.039,.026,steel);
    // Pillars taper into the roof. Horizontal samples make the wall thickness
    // of each stamped member visible through the side openings.
    function pillar(rings){
      const v=[],faces=[];
      for(const [x,h,d,w] of rings){
        const zz=z-side*d;
        v.push([x-w,y+h,zz],[x+w,y+h,zz],[x+w,y+h,zz-side*.072],[x-w,y+h,zz-side*.072]);
      }
      for(let j=0;j<rings.length-1;j++)for(let k=0;k<4;k++){
        const a=j*4+k,b=j*4+(k+1)%4;faces.push([a,b,b+4,a+4]);
      }
      const n=v.length;faces.push([0,3,2,1],[n-4,n-3,n-2,n-1]);g.mesh(v,faces,color);
    }
    pillar([[-.649,.71,0,.103],[-.638,.845,.021,.081],[-.366,1.29,.136,.054],[-.275,1.382,.16,.073]]);
    pillar([[.039,.261,0,.094],[.049,.72,.005,.051],[.074,1.34,.156,.051]]);
    pillar([[.647,.635,0,.095],[.834,.798,.022,.171],[.623,1.209,.112,.114],[.446,1.372,.158,.083]]);
    flange([[-.356,1.301,.148],[-.194,1.339,.157],[.39,1.339,.157],[.559,1.26,.134]],.051,.101);
    g.rod([.049,y+.84,z-side*.02],[.049,y+.84,z-side*.008],.018,frame,9);
    for(let j=-4;j<=4;j++)g.rod([j*.14,y+.185,z-side*.002],[j*.14,y+.185,z+side*.016],.011,dark,8);
  }
  function shell(g,splitSide){
    sideFrame(g,-1,0,steel);sideFrame(g,1,splitSide,edge);
    for(const z of [-.45,.45]){
      g.box(0,.883,z,3.38,.185,.14,frame);
      g.box(0,.973,z,3.34,.032,.159,steel);
      for(const x of [-1.12,1.16]){
        g.rod([x,.96,z*.75],[x,1.34,z*.75],.136,steel,16);
        g.rod([x,1.34,z*.75],[x,1.381,z*.75],.145,edge,16);
        g.rod([x,1.38,z*.75],[x,1.385,z*.75],.074,frame,12);
      }
      g.box(.0,1.0,z,.96,.075,.17,steel);
    }
    for(const x of [-1.61,-.55,.48,1.57])g.box(x,.96,0,.14,.125,1.13,steel);
    for(const x of [-.27,.035,.39])g.box(x,1.998,0,.085,.076,.96,edge);
    const roof=[[-.496,2.035],[-.36,2.056],[0,2.078],[.36,2.056],[.496,2.035]];
    foldedStrip(g,roof,-.28,.405,steel);
    for(const x of [-1.83,1.77]){
      g.box(x,1.085,0,.12,.144,1.01,steel);
      for(const z of [-.36,-.18,0,.18,.36])
        g.rod([x,1.085,z],[x+Math.sign(x)*.066,1.085,z],.036,dark,10);
    }
    g.box(.0,.996,0,1.04,.045,.94,steel);
    for(const x of [-.28,.29])g.box(x,1.05,0,.076,.068,.95,edge);
    foldedStrip(g,[[-.14,1.041],[-.075,1.147],[.075,1.147],[.14,1.041]],-.544,.54,frame);
    g.box(1.08,1.026,0,1.01,.058,.53,steel);
    g.ring([1.08,1.06,0],'y',.251,.215,.039,frame,20);
  }
  function locator(g,x,closed){
    for(const side of [-1,1]){
      const z=side*.88;
      g.box(x,.54,z,.16,.53,.17,frame);g.box(x,.76,z-side*.10,.19,.095,.38,teal);
      g.group(()=>{
        g.box(0,.105,0,.09,.28,.10,teal);
        g.box(0,.244,-side*.095,.09,.075,.26,teal);
        g.box(0,.205,-side*.19,.07,.07,.083,dark);
      },{x,y:.748,z,rx:side*mix(.94,0,closed)});
    }
  }
  function bodySkid(g,step,t){
    const shift=step===4?1.0*ramp(t,.30,.99):0;
    for(const z of [-.56,.56]){
      g.box(.1,.20,z,5.8,.14,.145,frame);
      for(const x of [-2.4,.15,2.62])post(g,x,z,.16);
    }
    g.group(()=>{
      for(const z of [-.50,.50]){
        g.box(0,.40,z,3.76,.14,.17,steel);
        for(const x of [-1.31,1.24]){
          axle(g,x,.303,z,.097,.17,dark,t*7);
          g.box(x,.667,z,.15,.41,.13,teal);
        }
      }
      for(const x of [-1.4,1.4])g.box(x,.43,0,.12,.1,1.18,steel);
      shell(g,step===0?.75*(1-ramp(t,.03,.72)):0);
    },{x:-.32+shift});
    for(const x of [-1.03,.52])locator(g,x,step===0?ramp(t,.69,.98):1-ramp(t,.05,.32));
  }
  function foldedStrip(g,profile,x0,x1,color){
    // Seal a continuous constant-thickness extrusion along X.
    const v=[],f=[];
    for(const [z,y] of profile)v.push([x0,y,z],[x1,y,z],[x1,y-.034,z],[x0,y-.034,z]);
    for(let i=0;i<profile.length-1;i++)for(let k=0;k<4;k++){
      const a=4*i+k,b=4*i+(k+1)%4;f.push([a,b,b+4,a+4]);
    }
    const n=v.length;f.push([0,3,2,1],[n-4,n-3,n-2,n-1]);g.mesh(v,f,color);
  }
  function armLinkage(g,baseX,baseZ,wrist,baseY){
    // Two-link inverse kinematics in the arm's vertical plane. The wrist is also
    // the tool attachment, so the gun and suction cups stay level through a sweep.
    const dx=wrist[0]-baseX,dz=wrist[2]-baseZ,h=wrist[1]-baseY-.86;
    const d=Math.hypot(dx,dz),r=Math.hypot(d,h),a=1.22,b=1.06;
    const angle=u=>Math.acos(Math.max(-1,Math.min(1,u)));
    const shoulder=Math.atan2(h,d)+angle((a*a+r*r-b*b)/(2*a*r));
    const elbow=-angle((r*r-a*a-b*b)/(2*a*b));
    shopKit.robot(g,{x:baseX,y:baseY,z:baseZ,yaw:-Math.atan2(dz,dx),
      shoulder,elbow,wrist:-shoulder-elbow,tool:null});
  }
  function weldHead(g,x,z,opening,withArm=true){
    const lineY=1.55;
    for(const sign of [-1,1]){
      const tip=lineY+sign*(.034+opening);
      const shoulder=tip+sign*.17,upper=tip+sign*.37;
      g.rod([x,upper,z],[x,upper,z+.61],.075,steel,16);
      g.rod([x,upper+sign*.04,z],[x,shoulder,z],.082,steel,16);
      g.rod([x,shoulder,z],[x,tip+sign*.046,z],.054,copper,16);
      g.rod([x,tip+sign*.046,z],[x,tip,z],.033,brass,16);
      g.rod([x,shoulder,z],[x,shoulder+sign*.075,z],.094,frame,16);
      g.rod([x,tip+sign*.046,z],[x,tip+sign*.079,z],.06,'#dc996d',16);
      g.rod([x,upper,z+.48],[x,upper,z+.625],.117,teal,16);
      g.box(x,upper,z+.459,.198,.134,.093,frame);
      g.tube([[x,shoulder+sign*.11,z],[x,upper+sign*.075,z+.069],
        [x,upper+sign*.108,z+.27],[x,upper+sign*.095,z+.429],
        [x,upper,z+.46]],.022,copper,8);
      g.tube([[x+.077,upper,z+.55],[x+.163,upper-sign*.06,z+.55],
        [x+.172,lineY+sign*.17,z+.586],[x+.062,lineY,z+.62]],.027,rubber,8);
    }
    g.rod([x,lineY-.404-opening,z+.62],[x,lineY+.404+opening,z+.62],.079,edge,18);
    g.rod([x,lineY-.26,z+.62],[x,lineY+.26,z+.62],.119,frame,18);
    for(const dy of [-.266,.222])g.rod([x,lineY+dy,z+.62],[x,lineY+dy+.043,z+.62],.127,teal,18);
    g.rod([x,lineY+.03,z+.58],[x,lineY+.03,z+.713],.108,teal,16);
    if(withArm){
      shopKit.track(g,-.63,2.70,1.95,0,.50);
      armLinkage(g,x+1.15,1.95,[x,1.58,z+.68],.199);
    }
  }
  function welding(g,step,t){
    for(const z of [-1.05,-.40]){
      g.box(-.12,.92,z,4.27,.15,.15,frame);
      for(const x of [-1.99,1.79])post(g,x,z,.93);
    }
    for(const x of [-1.62,1.43]){
      g.box(x,1.16,-.72,.15,.37,.24,teal);
      g.box(x,1.33,-.77,.20,.09,1.0,teal);
    }
    // Two independent flanges overlap along X at z=0; electrodes approach on opposite sides.
    foldedStrip(g,[[-1.22,1.40],[-.94,1.40],[-.64,1.55],[.14,1.55]],-2.07,1.66,steel);
    foldedStrip(g,[[-.16,1.584],[.20,1.584],[.31,1.71],[.43,1.71]],-1.82,1.92,'#a1bbc4');
    let x=-.47,z=0,opening=.205,completed=0;
    const spots=[-1.20,-.66,-.12,.42,.96];
    if(step===1)z=.70*(1-ramp(t,.02,.95));
    if(step===2)opening*=1-ramp(t,.04,.78);
    if(step===3){
      const clock=Math.min(4.999,t*5),i=Math.floor(clock),beat=clock-i;
      x=mix(spots[Math.max(0,i-1)],spots[i],ramp(beat,.025,.40));
      opening*=1-ramp(beat,.42,.70)*(1-ramp(beat,.82,.99));
      completed=i+Number(beat>=.73);
      for(let j=0;j<completed;j++){
        g.rod([spots[j],1.583,0],[spots[j],1.590,0],.045,'#756459',16);
        g.ring([spots[j],1.592,0],'y',.045,.030,.003,'#b69475',18);
      }
    }
    weldHead(g,x,z,opening);
  }
  studioModels[2]=(g,step,t)=>{
    if(step===0||step===4)bodySkid(g,step,t);else welding(g,step,t);
  };
  return {ribbon, coil, bearing, drive, headstock, mandrel, loadingSaddle, shearHead, pressStand, lowerDie, tool, holder, panel, shell, locator, weldHead, armLinkage};
})();
