(function () {
  'use strict';
  const steel='#8eabb3', alloy='#b8c9cd', graphite='#293e4b', dark='#182b34';
  const rail='#587481', rubber='#26343b', amber='#e6a45b', copper='#aa734b';
  const teal='#458d91', bare='#a8b9bf', glassBlue='#254b61';
  const wheelX=[-1.04,1.04], wheelY=.37, wheelR=.335,archR=.383;
  const end=1.73, chrome='#c6d9db', trim='#182832',rubberBlack='#151f27';
  const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
  const quad=(g,a,b,c,d,color)=>g.mesh([a,b,c,d],[[0,1,2,3]],color);
  const mix=(a,b,k)=>a+(b-a)*k;
  function frontWidth(x) {
    const tail=Math.max(0,-x-1.39)/.34,nose=Math.max(0,x-1.31)/.42;
    return .742-.118*tail**2-.164*nose**2;
  }
  function belt(x) {
    return .949-.035*x-.38*Math.max(0,x-.97)**2-.62*Math.max(0,-x-1.26)**2;
  }
  function skirt(x) {
    const d=Math.abs(Math.abs(x)-1.04);
    return d<archR?wheelY+Math.sqrt(archR**2-d**2):.293;
  }

  // Loft successive sections. Keep the wheel-centre, track and rolling radius shared by
  // the assembly fixture, dynamometer and delivery ramp.
  function skinXs(n) {
    const xs=[-end,-1.69,-1.63,-1.55,-1.46,-1.31,-1.18,-.56,-.33,-.155,.06,.32,.51,.62,.92,1.17,1.46,1.55,1.62,1.68,end];
    for(const wx of wheelX) {
      for(let i=0;i<=n;i++)xs.push(wx+archR*Math.cos(Math.PI*i/n)*.99999);
      for(const s of [-1,1])xs.push(wx+s*(archR+.004));
    }
    return xs.sort((a,b)=>a-b);
  }
  const detailedXs=skinXs(18), compactXs=skinXs(10);
  function skinSection(x,s) {
    const low=skirt(x),h=belt(x),w=frontWidth(x);
    const flare=.025*ease((low-.294)/.20);
    return [[x,low,s*(w+flare-.027)],
            [x,mix(low,h,.14),s*(w+flare-.007)],
            [x,mix(low,h,.28),s*(w+flare-.008)],
            [x,mix(low,h,.58),s*(w+flare-.003)],
            [x,mix(low,h,.79),s*(w+flare)],
            [x,mix(low,h,.89),s*(w+.002)],
            [x,mix(low,h,.956),s*(w-.016)],
            [x,h,s*(w-.064)]];
  }
  function strip(g,a,b,color) {
    for(let j=1;j<a.length;j++)quad(g,a[j-1],b[j-1],b[j],a[j],color);
  }
  function deck(x,s){
    const w=frontWidth(x)-.064,h=belt(x);
    return [[x,h,s*w],[x,h+.023,s*w*.86],[x,h+.026,s*w*.73],[x,h+.042,s*w*.67],[x,h+.055,0]];
  }
  function body(g,material,glazed,compact) {
    const xs=compact?compactXs:detailedXs;
    for(const s of [-1,1]){
      const panels=xs.map(x=>skinSection(x,s));
      const shade=i=>material((xs[i]+xs[i+1])*.5);
      g.loft(panels.map(row=>row.slice(0,5)),shade);
      g.loft(panels.map(row=>row.slice(4)),shade);
      for(const range of [xs.filter(x=>x<=-1.31),xs.filter(x=>x>=.92)]){
        const deckShade=i=>material((range[i]+range[i+1])*.5);
        const sections=range.map(x=>deck(x,s));
        g.loft(sections.map(row=>row.slice(0,3)),deckShade);
        g.loft(sections.map(row=>row.slice(2)),deckShade);
      }
      for(let i=1;i<xs.length;i++){
        const a=panels[i-1],b=panels[i];
        const inside=([x,y,z])=>[x,y,z-s*.231];
        quad(g,a[0],b[0],inside(b[0]),inside(a[0]),glazed?rubberBlack:rail);
        if(glazed&&b[0][1]>.32){
          const inner=([x,y])=>[x,.301,s*.495];
          quad(g,inside(a[0]),inside(b[0]),inner(b[0]),inner(a[0]),rubberBlack);
        }
      }
      // Pressed return lip and black moulding wrap the actual wheel opening.
      for(const wx of wheelX){
        let previous;
        const segments=compact?10:18;
        for(let i=0;i<=segments;i++) {
          const phi=Math.PI*i/segments,cs=Math.cos(phi),sn=Math.sin(phi);
          const x=wx+archR*cs,r=archR+.035;
          const bridge=[[x,wheelY+sn*archR,s*.711],
                        [x,wheelY+sn*archR,s*.759],
                        [wx+cs*r,wheelY+sn*r,s*.768],
                        [wx+cs*(r+.012),wheelY+sn*(r+.012),s*.737]];
          if(previous)strip(g,previous,bridge,glazed?graphite:material(x));
          previous=bridge;
        }
      }
      g.box(0,.316,s*.697,1.303,.079,.077,glazed?graphite:material(0));
      if(glazed)g.box(0,.31,s*.739,1.22,.018,.009,alloy);
      if(!compact) {
        // Follow the pressed shoulder, then taper into the sill. The rear seam
        // runs round the wheel cut-out instead of crossing it.
        for(const [u,v] of [[-.155,-.131],[.604,.561]]){
          const points=[];
          for(let i=7;i>=0;i--){
            const x=mix(v,u,ease((i-1)/5));
            const p=skinSection(x,s)[i];p[2]+=s*.004;points.push(p);
          }
          g.tube(points,.0058,glazed?trim:rail,5);
        }
        const rearGap=[[-.944,.982,.68],[-.927,.972,.728],[-.898,.952,.75],[-.87,.938,.763],[-.833,.912,.773],
                       [-.746,.827,.774],[-.69,.753,.773],[-.652,.665,.751],[-.608,.467,.74],[-.579,.351,.737]];
        g.tube(rearGap.map(([x,y,z])=>[x,y,s*z]),.0058,glazed?trim:rail,5);
        for(const x of [-.543,-.045]) {
          const h=belt(x)-.094;
          g.chamferBox(x,h,s*.744,.141,.038,.022,.009,glazed?trim:rail);
          if(glazed)g.chamferBox(x,h+.004,s*.756,.12,.024,.017,.007,chrome);
        }
      }
    }
    for(const x of [-end,end]) {
      const a=skinSection(x,1),b=skinSection(x,-1);
      strip(g,a,b,material(x));
      const pts=[...deck(x,1),...deck(x,-1).reverse().slice(1)];
      for(let i=1;i<pts.length;i++)
        quad(g,[x,belt(x),pts[i-1][2]],pts[i-1],pts[i],[x,belt(x),pts[i][2]],material(x));
    }
  }
  // x, edge height, half width of roof, crown. The pillars and glass follow
  // the same sections, leaving the window openings clear before assembly.
  const roof=[
    [-1.31,belt(-1.31),.678,.055],[-1.18,1.086,.625,.054],
    [-.96,1.228,.59,.048],[-.79,1.301,.554,.043],
    [-.66,1.329,.546,.041],[-.44,1.343,.543,.040],[-.19,1.345,.542,.04],
    [-.117,1.344,.542,.04],[.06,1.334,.544,.042],[.234,1.311,.549,.044],
    [.345,1.275,.561,.047],[.52,1.187,.587,.053],[.71,1.068,.627,.057],
    [.92,belt(.92),.678,.055]
  ];
  function roofSection([x,y,w,h],s) {
    if(x===-1.31||x===.92)return deck(x,s);
    return [[x,y,s*w],[x,y+h*.47,s*w*.86],[x,y+h*.68,s*w*.73],[x,y+h*.82,s*w*.62],[x,y+h,0]];
  }
  function cabin(g,material,glazed,compact) {
    for(const s of [-1,1]) {
      for(const [first,last,glass] of [[0,3,true],[3,10,false],[10,13,true]]){
        if(glass&&!glazed)continue;
        const span=roof.slice(first,last+1);
        const top=span.map(section=>roofSection(section,s));
        g.loft(top,i=>glass?glassBlue:material((span[i][0]+span[i+1][0])*.5));
        if(glass&&!compact)for(const line of [top[0],top.at(-1)])g.tube(line,.008,trim,6);
      }
      let a=roofSection(roof[0],s);
      for(let i=1;i<roof.length;i++){
        const x=roof[i][0],x0=roof[i-1][0],b=roofSection(roof[i],s);
        const mid=(x+x0)/2,c=material(mid),screen=i<=3||i>=11;
        const pillar=i===7||i===4;
        const side=([xx,yy,ww])=>{
          const h=belt(xx),gap=yy-h,base=frontWidth(xx)-.064;
          return [[xx,h,s*base],[xx,h+Math.min(.019,gap*.13),s*(base-.004)],
                  [xx,yy-Math.min(.038,gap*.28),s*(ww+.009)],[xx,yy,s*ww]];
        };
        const low=side(roof[i-1]),high=side(roof[i]);
        const post=i<3||i===13||pillar;
        quad(g,low[0],high[0],high[1],low[1],glazed?chrome:c);
        if(glazed||post)quad(g,low[1],high[1],high[2],low[2],post?(glazed&&pillar?trim:c):glassBlue);
        quad(g,low[2],high[2],b[0],a[0],c);
        if(screen||!compact)g.rod(a[0],b[0],screen?.021:.014,c,7);
        if(glazed&&!compact&&!post)g.rod(low[2],high[2],.009,trim,6);
        a=b;
      }
      if(glazed){
        // Mirror stalk, split cap, reflective inset and repeater.
        g.rod([.562,.935,s*.676],[.50,.978,s*.774],.022,trim,8);
        g.chamferBox(.501,1.004,s*.805,.106,.089,.161,.029,trim);
        g.chamferBox(.522,1.019,s*.805,.092,.074,.162,.027,material(.52));
        g.box(.447,1.003,s*.805,.008,.053,.115,'#a8c0c8');
        if(!compact) {
          g.box(.562,1.009,s*.834,.011,.013,.078,'#f8ddac');
          g.tube([[.896,.971,s*.54],[.87,1.005,s*.23],[.864,1.023,0]],.009,trim,6);
        }
      }
    }
    if(glazed&&!compact) {
      g.chamferBox(-.822,1.342,0,.134,.039,1.037,.014,material(-.81));
      g.box(-.891,1.343,0,.008,.017,.43,'#e85644');
      g.mesh([[-.64,1.37,0],[-.53,1.44,0],[-.477,1.38,-.026],[-.477,1.38,.026]],
        [[0,1,2],[0,3,1],[1,3,2],[0,2,3]],trim);
    }
  }
  function fascia(g,material,glazed,compact){
    for(const s of [-1,1]){
      // Wrap both optics round the rounded corners. The black recess remains
      // visible before the lighting modules are fitted.
      for(const dir of [-1,1]){
        const tail=dir<0, y=tail?.745:.62;
        const contour=tail?
          [[1.741,.214,.00],[1.743,.498,.012],[1.727,.638,.032],[1.653,.703,.047],[1.49,.755,.054]]:
          [[1.74,.214,0],[1.745,.461,.011],[1.723,.602,.043],[1.646,.676,.085],[1.495,.733,.114]];
        const at=([x,z,h],offset,dy)=>[dir*(x+offset),y+h+dy,s*(z+offset)];
        const band=(a,b,height,thickness,c,offset)=>{
          quad(g,at(a,offset,height),at(b,offset,height),at(b,offset,height+thickness),at(a,offset,height+thickness),c);
        };
        for(let j=1;j<contour.length;j++){
          const a=contour[j-1],b=contour[j];
          for(const dy of [-.056,.048])
            quad(g,at(a,0,dy),at(b,0,dy),at(b,-.055,dy),at(a,-.055,dy),trim);
          band(a,b,-.056,.104,trim,0);
          if(glazed){
            band(a,b,-.03,.046,tail?'#bd3039':'#9ab4bf',.004);
            band(a,b,.017,.022,tail?'#ff5343':'#efffff',.008);
            if(!compact&&j===1)for(let i=0;i<3;i++)
              g.box(dir*1.751,y-.006,s*(.271+i*.069),.011,.034,.049,tail?'#ff6a51':'#edffff');
          }
        }
        if(glazed&&!compact){
          const x=dir*(end+.013),z=s*(tail?.515:.457);
          g.mesh([[x,.357,z-s*.083],[x,.362,z+s*.046],[x,.531,z+s*.041],[x,.485,z-s*.055]],[[0,1,2,3]],trim);
          g.box(x+dir*.006,.431,z,.011,.093,.013,tail?'#ec6043':steel);
        }
      }
      if(glazed){
        g.box(-end-.011,.769,s*.112,.019,.021,.226,'#da3c38');
        if(!compact){
          g.ring([-1.694,.315,s*.395],'x',.054,.042,.122,alloy,16);
          g.rod([-1.65,.315,s*.395],[-1.72,.315,s*.395],.042,rubberBlack,16);
        }
      }
    }
    for(const d of [-1,1]){
      const x=d*(end+.008);
      g.chamferBox(x,.328,0,.074,.089,d<0?1.13:1.06,.026,glazed?graphite:rail);
      if(glazed)g.box(x+d*.038,.333,0,.012,.014,.67,chrome);
    }
    g.mesh([[1.747,.37,-.32],[1.747,.37,.32],[1.747,.546,.376],[1.747,.546,-.376]],[[0,1,2,3]],trim);
    if(glazed){
      for(let j=0;j<(compact?2:4);j++)g.box(1.753,.402+j*.032,0,.008,.012,.616+j*.021,rail);
      g.box(1.744,.644,0,.02,.053,.45,trim);
      g.rod([1.755,.643,0],[1.766,.643,0],.033,chrome,14);
      g.chamferBox(-1.743,.59,0,.033,.121,.411,.015,graphite);
      for(const d of [-1,1])g.box(d*1.765,d<0?.59:.483,0,.017,.078,.294,alloy);
    }
  }
  function shell(g,color,coverage,glazed,compact=false) {
    const material=x=>coverage===undefined||x<=coverage?color:bare;
    body(g,material,glazed,compact);
    cabin(g,material,glazed,compact);
    fascia(g,material,glazed,compact);
    g.box(0,.357,0,1.36,.068,1.28,glazed?graphite:rail);
    for(const z of [-.43,.43])g.box(-.02,.312,z,1.46,.076,.09,rail);
    if(!glazed||!compact){
      for(const x of [-.54,0,.52])g.box(x,.407,0,.048,.052,1.28,glazed?dark:steel);
      for(const s of [-1,1]){
        g.box(s*.719,.617,0,.057,.572,1.01,material(s*.719));
        g.box(s*1.416,.352,0,.52,.077,.905,rail);
        for(const z of [-.455,.455])g.box(s*1.068,.435,z,.694,.089,.094,steel);
      }
      if(!glazed) {
        g.chamferBox(0,.444,0,1.36,.146,.213,.04,material(0));
        for(const s of [-1,1])for(const j of [0,1,2])
          g.box(0,.394,s*(.214+j*.139),1.36,.013,.039,steel);
      }
    }
  }
  function wheel(g,x,y,z,rot,compact) {
    const sign=Math.sign(z);
    g.group(()=>{
      if(compact) {
        g.rod([0,0,-.088],[0,0,.088],wheelR,rubberBlack,18);
        g.rod([0,0,.088],[0,0,.094],.217,alloy,16);
        g.rod([0,0,.094],[0,0,.097],.188,graphite,16);
        for(let i=0;i<5;i++)g.group(()=>g.box(.095,0,.099,.20,.039,.011,chrome),{rz:i*2*Math.PI/5});
        return;
      }
      // A revolved shoulder, tread channels and rolled sidewalls, ending at
      // the rim flange. No coplanar tyre caps to hide the brake disc.
      const section=[[-.069,.205],[-.092,.235],[-.094,.291],[-.079,.323],[-.064,wheelR],
                     [-.031,wheelR],[-.028,.328],[-.024,wheelR],[.024,wheelR],[.028,.328],[.031,wheelR],
                     [.064,wheelR],[.079,.323],[.094,.291],[.092,.235],[.07,.205]];
      const dirs=StudioGeometry.directions(32);
      const rings=section.map(([d,r])=>dirs.map(([cs,sn])=>[r*cs,r*sn,d]));
      for(let j=1;j<rings.length;j++) {
        const c=[6,7,9,10].includes(j)?'#0b141a':rubberBlack;
        const a=rings[j-1],b=rings[j];
        for(let i=0;i<dirs.length;i++) {
          const n=(i+1)%dirs.length;
          quad(g,a[i],a[n],b[n],b[i],c);
        }
      }
      g.ring([0,0,0],'z',.218,.191,.162,graphite,28);
      g.ring([0,0,.084],'z',.222,.199,.014,chrome,28);
      g.rod([0,0,.025],[0,0,.032],.166,rail,24);
      g.rod([0,0,-.071],[0,0,.096],.064,graphite,16);
      g.rod([0,0,.096],[0,0,.102],.036,alloy,16);
      for(let i=0;i<5;i++)g.group(()=>{
        for(const s of [-1,1]){
          const points=[[.041,0,.093],[.139,s*.008,.096],[.203,s*.053,.083],
                        [.195,s*.078,.083],[.106,s*.031,.096],[.049,s*.026,.093]];
          g.mesh(points,[[0,1,4,5],[1,2,3,4]],chrome);
          strip(g,points,points.map(([a,b,c])=>[a,b,c-.017]),rail);
        }
        g.rod([.048,0,.093],[.048,0,.104],.009,steel,6);
      },{rz:i*2*Math.PI/5});
    },{x,y,z,rz:rot,scale:[1,1,sign]});
    if(!compact)g.chamferBox(x-.132,y,z+sign*.048,.067,.126,.039,.016,'#c16340');
  }
  function chassis(g,rot=0,compact=false) {
    if(compact){
      g.box(0,.315,0,2.9,.091,.93,graphite);
      for(const x of wheelX)for(const s of [-1,1])wheel(g,x,wheelY,s*.664,rot,true);
      return;
    }
    for(const s of [-1,1])g.box(0,.304,s*.386,2.80,.098,.104,rail);
    g.box(-.075,.342,0,1.28,.157,.67,graphite);
    for(const x of [-.52,-.32,-.12,.08,.28,.48])g.box(x,.422,0,.024,.026,.64,steel);
    g.chamferBox(.961,.484,0,.519,.348,.597,.035,'#879fa3');
    g.chamferBox(.967,.665,0,.439,.099,.506,.028,graphite);
    for(const x of [.82,.89,.96,1.03,1.10])g.box(x,.713,0,.031,.015,.38,alloy);
    g.rod([.904,.706,.164],[.904,.735,.164],.037,amber,12);
    g.box(1.417,.502,0,.093,.363,.811,graphite);
    for(let j=0;j<9;j++)g.box(1.464,.375+j*.031,0,.009,.013,.735,steel);
    for(const s of [-1,1]){
      g.tube([[1.402,.6,s*.333],[1.299,.603,s*.333],[1.236,.533,s*.368],[1.115,.523,s*.285]],.024,rubber,8);
      g.tube([[.79,.565,s*.28],[.694,.533,s*.301],[.593,.36,s*.276],[-.66,.337,s*.278],[-.91,.373,s*.18]],.021,amber,8);
      g.tube([[-1.23,.29,s*.143],[-1.445,.25,s*.29],[-1.57,.305,s*.395],[-1.68,.314,s*.395]],.033,steel,8);
      for(const x of [-.51,-.19,.13,.45])g.rod([x,.245,s*.385],[x,.264,s*.385],.026,alloy,6);
    }
    g.box(-1.243,.295,0,.25,.127,.42,steel);
    g.tube([[-1.2,.301,0],[-.967,.222,0],[.496,.222,0],[.75,.29,0]],.038,rail,10);
    // Ribbed undertrays, heat shield and bolted subframes remain visible from below.
    for(const s of [-1,1]){
      g.chamferBox(-.044,.262,s*.208,1.217,.037,.238,.011,'#526673');
      for(let j=0;j<7;j++)g.box(-.583+j*.16,.237,s*.211,.023,.016,.179,rail);
      for(const x of [-.68,.586]){
        g.rod([x,.285,s*.391],[x+Math.sign(x)*.345,.258,s*.224],.037,rail,10);
        g.rod([x,.217,s*.381],[x,.275,s*.381],.046,alloy,6);
      }
      for(const x of wheelX){
        const hub=[x,.272,s*.54];
        for(const dx of [-.183,.183])g.rod(hub,[x+dx,.253,s*.31],.027,alloy,9);
        g.rod([x,.245,s*.522],[x,.349,s*.522],.056,steel,10);
      }
    }
    g.chamferBox(1.041,.278,0,.624,.052,.506,.017,rail);
    for(let j=0;j<6;j++)g.box(.812+j*.089,.248,0,.035,.025,.373,steel);
    g.rod([-.344,.222,0],[-.201,.222,0],.061,alloy,16);
    for(const x of [-.51,.43])g.box(x,.232,0,.04,.031,.84,steel);
    for(const x of wheelX) {
      g.rod([x,.37,-.71],[x,.37,.71],.048,rail,10);
      g.box(x,.338,0,.19,.119,1.02,graphite);
      g.rod([x,.384,-.184],[x,.384,.151],.126,steel,16);
      for(const s of [-1,1]) {
        g.rod([x-.20,.34,s*.35],[x,.37,s*.64],.034,steel,8);
        g.rod([x+.20,.34,s*.35],[x,.37,s*.64],.034,steel,8);
        const foot=[x,.389,s*.544],cap=[x-.046,.68,s*.451];
        g.rod(foot,cap,.029,alloy,10);
        g.rod(foot,[x-.018,.513,s*.505],.043,graphite,10);
        const winding=[];
        for(let j=0;j<=32;j++){
          const t=j/32,a=t*Math.PI*8;
          winding.push([x-.013-.033*t+.059*Math.cos(a),.47+.195*t,s*(.518-.063*t)+.059*Math.sin(a)]);
        }
        g.tube(winding,.009,amber,5);
        g.rod([x-.042,.661,s*.458],cap,.081,graphite,12);
        wheel(g,x,wheelY,s*.664,rot,false);
      }
    }
  }
  function vehicle(g,{color=teal,wheels=true,glass=true,rotation=0,compact=false}={}) {
    if(wheels)chassis(g,rotation,compact);
    shell(g,color,undefined,glass,compact);
  }
  globalThis.studioVehicle=vehicle;
  globalThis.finishingParts={shell,chassis,skid,rollers,fasteners,mist,sprayPose,skirt,belt,frontWidth};
  function bed(g,w=2.45,z=.47) {
    for(const s of [-1,1]){
      g.box(0,.079,s*z,w*2,.093,.104,rail);
      for(const x of [-w+.12,0,w-.12]) g.box(x,.035,s*z,.19,.065,.23,graphite);
    }
  }
  function skid(g,x) {
    for(const s of [-1,1]){
      g.box(x,.209,s*.47,3.0,.092,.085,steel);
      for(const wx of [-.62,.62]){
        g.box(x+wx,.25,s*.47,.14,.097,.132,copper);
      }
      for(const wx of [-1.25,1.25]) g.rod([x+wx,.144,s*.47-.04],[x+wx,.144,s*.47+.04],.06,graphite,10);
    }
  }
  function sprayPose(g,x,z,side,phase) {
    const shoulder=1.26+.18*phase,elbow=-2.48+.17*phase;
    const scale=.79,y=.226;
    g.box(x,.203,z,.652,.079,.565,rail);
    for(const d of [-1,1])g.box(x+d*.223,.164,z,.117,.089,.568,dark);
    shopKit.robot(g,{x,z,y,scale,yaw:side*Math.PI/2,shoulder,elbow,wrist:.89,tool:'spray'});
    const d=scale*(1.22*Math.cos(shoulder)+1.06*Math.cos(shoulder+elbow)+.40*Math.cos(shoulder+elbow+.89));
    const yy=y+scale*(.86+1.22*Math.sin(shoulder)+1.06*Math.sin(shoulder+elbow)+.40*Math.sin(shoulder+elbow+.89));
    // An umbilical travels with the carriage; the service loop stays above its base.
    g.tube([[x-.23,.28,z],[x-.31,.58,z+side*.11],[x-.19,1.21,z+side*.13],[x+.03,1.39,z-side*.20]],.035,rubber,7);
    return [x,yy,z-side*d];
  }
  function mist(g,from,to,t) {
    for(let i=0;i<62;i++){
      const p=(t*5+i*.381966)%1,r=.163*p*Math.sqrt((i%11+1)/11),a=i*2.4;
      const x=mix(from[0],to[0],p)+Math.sin(a)*r;
      const y=mix(from[1],to[1],p)+Math.cos(a)*r;
      const z=mix(from[2],to[2],p),d=.007+p*.008;
      g.box(x,y,z,d,d,d,i%3?'#70b5b3':'#d5f8f3');
    }
  }
  function lampBar(g,x,z) {
    g.box(x,.10,z,.29,.14,.28,graphite);
    g.box(x,.88,z,.077,1.48,.077,rail);
    g.box(x,1.28,z,.17,.79,.09,steel);
    for(let i=0;i<4;i++) g.box(x,1.00+i*.18,z+(z>0?-.053:.053),.109,.12,.018,'#f3dfb0');
  }
  studioModels[3]=(g,step,t)=>{
    const p=ease(t), center=step===0?-.56+.5*p:-.06;
    bed(g);
    skid(g,center);
    const sweep=-end+2*end*p;
    const coverage=step<2?-end-.1:step===2?sweep:end+.1;
    g.group(()=>shell(g,teal,coverage,false),{x:center,y:-.016});
    if(step===1||step===2) {
      const nx=step===1?-2.07+.28*p:sweep+center;
      shopKit.track(g,-2.41,2.03,1.8,.025,.41);
      const tip=sprayPose(g,nx,1.8,1,step===1?1-p:.19*Math.sin(p*Math.PI));
      if(step===2)mist(g,tip,[nx,.747,frontWidth(sweep)],t);
    } else if(step===3) {
      // A movable side-bank exposes the painted surface during the heat/levelling demonstration.
      const xx=-1.45+2.90*p;
      for(const s of [-1,1]) {
        g.box(xx,.10,s*1.09,.42,.15,.34,graphite);
        g.box(xx,.87,s*1.09,.36,1.40,.09,rail);
        for(let i=0;i<6;i++)g.box(xx,.41+i*.184,s*1.023,.265,.052,.056,i%2===0?'#e8a263':'#d9895a');
      }
    } else if(step===4) {
      const xx=-1.41+2.82*p;
      lampBar(g,xx,.99); lampBar(g,xx,-.99);
      for(const s of [-1,1]) {
        const y=skirt(xx);
        if(y<belt(xx)-.05)g.rod([xx,y+.022,s*(frontWidth(xx)-.040)],[xx+.022,belt(xx)-.084,s*(frontWidth(xx)+.010)],.015,'#d5e4dd',6);
      }
    }
  };
  function lift(g,x,y) {
    for(const s of [-1,1]) {
      const a=x+s*.66,z=s*1.06;
      g.box(a,.097,z,.25,.16,.25,graphite);
      g.box(a,.63,z,.1,1.05,.1,rail);
      g.box(a,(1.13+y)/2,z,.064,Math.abs(y-1.13)+.09,.064,steel);
      g.rod([a,y,z],[a,y,s*.55],.044,amber,10);
    }
  }
  function fasteners(g,p) {
    for(const x of [-.55,.55])for(const z of [-.48,.48]) {
      g.ring([x,.342,z],'y',.080,.037,.038,alloy,12);
      const by=.125+.16*p;
      g.rod([x,by,z],[x,by+.132,z],.03,steel,12);
      g.rod([x,by-.037,z],[x,by+.012,z],.061,amber,6);
      g.box(x,by-.039,z,.066,.007,.008,graphite);
    }
  }
  studioModels[4]=(g,step,t)=>{
    const p=ease(t);
    const bx=step===0?-.85+.51*p:step===1?-.34+.34*p:step===4?.46*p:0;
    const cx=step===0?.79-.47*p:step===1?.32*(1-p):bx;
    const liftY=step<2?.80:step===2?.80*(1-p):0;
    g.group(()=>chassis(g,step===4?p*1.4:0),{x:cx});
    if(step<4)lift(g,bx,liftY+.32);
    g.group(()=>shell(g,teal,undefined,step===4),{x:bx,y:liftY});
    if(step===1||step===2) {
      for(const xx of [-.55,.55])for(const zz of [-.48,.48]) {
        g.rod([cx+xx,.39,zz],[cx+xx,.53,zz],.024,amber,10);
        g.ring([bx+xx,liftY+.34,zz],'y',.071,.036,.032,alloy,12);
      }
    }
    if(step===3) {
      fasteners(g,p);
      // Enlarged, open sided section shows the pin, its through-hole and the seated head.
      g.group(()=>{
        const yf=.79,by=.15+.28*p;
        g.box(0,.165,0,.59,.10,.54,graphite);
        for(const s of [-1,1])g.box(0,.35,s*.211,.50,.32,.046,rail);
        g.ring([0,.555,0],'y',.263,.073,.088,rail,22);
        g.ring([0,.645,0],'y',.263,.077,.090,teal,22);
        g.rod([0,by+.085,0],[0,by+.38,0],.058,alloy,12);
        g.group(()=>g.rod([0,-.034,0],[0,.037,0],.109,amber,6),{y:by+.064,ry:p*Math.PI*1.25});
        g.ring([0,yf-.08,0],'y',.10,.067,.050,steel,12);
      },{x:2.38,y:0,z:.45,scale:1.25});
    }
  };
  function inspectFrame(g) {
    // Separate open portals leave the overhead perspective clear.
    for(const x of [-1.56,1.56])for(const s of [-1,1]) {
      const z=s*1.035;
      g.box(x,.068,z,.21,.11,.22,graphite);
      g.box(x,1.05,z,.068,1.90,.073,rail);
      g.box(x,1.19,z-s*.052,.046,1.42,.035,'#d1e0dc');
      for(const h of [.52,.91,1.31,1.72])g.box(x,h,z-s*.036,.077,.025,.103,graphite);
      for(const d of [-.068,.068])g.rod([x+d,.124,z],[x+d,.138,z],.017,steel,6);
      g.box(x,2,z,.095,.109,.104,graphite);
      g.rod([x,2.00,z],[x,2.14,s*.77],.039,steel,8);
      g.rod([x,2.14,s*.77],[x,2.14,s*.44],.031,alloy,8);
      g.box(x,2.094,s*.591,.056,.035,.341,'#ffefbf');
    }
  }
  function rollers(g,t) {
    for(const x of wheelX)for(const s of [-1,1]) {
      const z=s*.664;
      g.box(x,.031,z,.62,.057,.36,rail);
      for(const side of [-1,1]){
        const edge=z+side*.156;
        g.box(x,.061,edge,.604,.108,.026,graphite);
        g.box(x,.121,edge,.604,.015,.028,amber);
      }
      for(const d of [-.148,.148]) {
        g.rod([x+d,.086,z-.142],[x+d,.086,z+.142],.082,steel,16);
        for(const side of [-1,1]){
          const edge=z+side*.149;
          g.rod([x+d,.086,edge-side*.022],[x+d,.086,edge+side*.025],.043,rail,12);
          g.rod([x+d,.086,edge+side*.025],[x+d,.086,edge+side*.034],.022,alloy,6);
        }
        const a=t*4*Math.PI*wheelR/.082;
        for(let i=0;i<3;i++){
          const q=a+i*Math.PI*2/3;
          const xx=x+d+Math.cos(q)*.079, yy=.086+Math.sin(q)*.079;
          g.rod([xx,yy,z-.131],[xx,yy,z+.131],.008,graphite,6);
        }
      }
    }
  }
  function status(g,pass,record) {
    const x=2.19,z=-.79;
    g.box(x,.068,z,.35,.114,.33,graphite);
    g.box(x,.83,z,.083,1.47,.08,steel);
    g.box(x,1.56,z,.21,.36,.16,graphite);
    for(const s of [-1,1]) {
      g.rod([x,1.64,z+s*.082],[x,1.64,z+s*.096],.052,pass?rail:amber,12);
      g.rod([x,1.50,z+s*.082],[x,1.50,z+s*.096],.052,pass?'#87d49d':rail,12);
    }
    if(record!==null) {
      const dx=x-.35;
      g.box(dx,1.06,z,.56,.39,.079,graphite);
      for(let i=0;i<3;i++) {
        const v=ease(record*3-i),y=1.16-i*.10;
        for(const s of [-1,1]){
          g.box(dx,y,z+s*.043,.42,.019,.011,rail);
          if(v>.001)g.box(dx-.21+v*.21,y,z+s*.052,.42*v,.020,.016,amber);
        }
      }
    }
  }
  studioModels[5]=(g,step,t)=>{
    const p=ease(t);
    const x=step===0?-.86+.86*p:step===4?1.00*ease((t-.24)/.76):0;
    const rot=step===0||step===4?-x/wheelR:step===2?-t*4*Math.PI:0;
    inspectFrame(g); rollers(g,step===2?t:0);
    g.group(()=>vehicle(g,{rotation:rot}),{x,y:.106});
    if(step===1){
      const xx=-1.45+2.90*p;
      for(const s of [-1,1]) {
        const bottom=skirt(xx)+.121,upper=belt(xx)+.102,w=frontWidth(xx);
        g.rod([xx,bottom,s*(w-.046)],[xx+.02,upper-.077,s*(w+.003)],.014,'#d4eee7',6);
        g.rod([xx,upper-.075,s*w],[xx+.018,upper,s*(w-.047)],.015,'#d4eee7',6);
      }
    }
    status(g,step===4&&t>.24,step===3?p:null);
  };
})();
