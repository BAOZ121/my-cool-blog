(() => {
  'use strict';
  const steel='#91a7ac', beam='#536e79', ink='#324a59', black='#27353b';
  const sand='#c7b490', amber='#eab467', cream='#d4d2bb', silver='#c2ced0';
  const floorLine='#d4d1b5', carton='#b49369', tape='#d4bfa0';
  const phase=(t,a,b)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
  function stripe(g,x,z,w,d,color=floorLine){g.box(x,.009,z,w,.010,d,color)}
  function arrow(g,x,z){
    stripe(g,x-.20,z,.60,.092);
    g.mesh([[x+.10,.016,z-.26],[x+.55,.016,z],[x+.10,.016,z+.26]],[[0,1,2]],floorLine);
  }
  function post(g,x,z,h=1.1){
    g.box(x,.04,z,.18,.08,.18,ink);
    g.rod([x,.08,z],[x,h,z],.045,amber,10);
    for(const r of [.51,.64])g.rod([x,r*h,z],[x,(r+.07)*h,z],.047,black,10);
  }
  function floodlight(g,x,z,rot){
    g.group(()=>{
      g.box(0,.075,0,.34,.15,.34,beam);
      g.rod([0,.15,0],[0,3.34,0],.052,steel,10);
      g.rod([0,3.34,0],[.63,3.64,0],.038,steel,8);
      g.box(.65,3.63,0,.12,.09,.64,beam);
      for(const side of [-1,1])g.group(()=>{
        g.box(0,0,0,.31,.08,.20,ink);
        g.box(0,-.048,0,.257,.017,.16,'#f2e5c8');
      },{x:.66,y:3.61,z:side*.23,rz:-.22});
    },{x,z,ry:rot});
  }
  function waitingBays(g){
    const centers=[-6.14,-4.91,-3.68,-2.45,-1.22];
    // Numbered holding row opens toward the drive aisle.
    for(let i=0;i<=centers.length;i++)stripe(g,-6.755+1.23*i,-2.56,.035,2.15);
    stripe(g,-3.68,-3.62,6.18,.034);
    centers.forEach((x,i)=>{
      g.box(x,.054,-3.41,.55,.108,.10,beam);
      g.box(x,.111,-3.41,.41,.010,.064,amber);
      for(let j=0;j<i+1;j++)stripe(g,x-.16+j*.084,-1.64,.043,.12,amber);
      if(i===3)return;
      const color=['#679396','#9dada7','#7a899b','#9ca8af','#b59b80'][i];
      // This model's tyre bottom is at +.035 in local coordinates.
      g.group(()=>studioVehicle(g,{compact:true,color}),{x,y:-.035*.41,z:-2.50,ry:-Math.PI/2,scale:.41});
    });
  }
  function yardBoundary(g){
    const left=-7.13,right=7.04,z=-3.85,bays=9,span=(right-left)/bays;
    for(let i=0;i<=bays;i++)g.box(left+i*span,.55,z,.044,1.10,.045,beam);
    for(const h of [.14,.59,1.04])g.box((left+right)/2,h,z,right-left,.027,.032,steel);
    for(let i=0;i<bays;i++){
      const x=left+i*span;
      for(let j=1;j<7;j++)g.box(x+span*j/7,.59,z,.013,.89,.017,beam);
    }
  }
  function wedge(g,x,y,z){
    const v=[[0,0,-.065],[.18,0,-.065],[.18,.13,-.065],[0,0,.065],[.18,0,.065],[.18,.13,.065]];
    g.group(()=>g.mesh(v,[[0,1,2],[3,5,4],[0,3,4,1],[1,4,5,2],[2,5,3,0]],amber),{x,y,z});
  }
  function gearRack(g){
    g.group(()=>{
      for(const x of [-.60,.60])for(const z of [-.19,.19])g.box(x,.435,z,.041,.87,.043,steel);
      for(const h of [.16,.50,.84]){
        g.box(0,h,0,1.27,.05,.43,beam);
        g.box(0,h+.008,.221,1.26,.026,.022,amber);
      }
      for(const y of [.187,.527])for(let i=0;i<4;i++)wedge(g,-.51+i*.28,y,-.02);
      for(const x of [-.55,.55])g.box(x,1.065,-.14,.033,.46,.041,steel);
      g.rod([-.59,1.28,-.14],[.60,1.28,-.14],.026,steel,10);
      for(const x of [-.34,0,.34]){
        // Flat webbing hangs over the round bar. The buckles are separate metal parts.
        const belt=[[1.04,-.05],[1.24,-.07],[1.32,-.14],[1.24,-.20],[.94,-.21]];
        for(let i=0;i<belt.length-1;i++){
          const [a,b]=belt[i],[c,d]=belt[i+1];
          g.mesh([[x-.038,a,b],[x+.038,a,b],[x+.038,c,d],[x-.038,c,d]],[[0,1,2,3]],amber);
        }
        g.box(x,1.03,-.05,.113,.079,.04,silver);
      }
    },{x:3.60,z:1.61,ry:-.15});
  }
  function dispatchShelter(g){
    g.group(()=>{
      g.box(0,.08,0,1.72,.16,1.08,beam);
      for(const x of [-.79,.79])for(const z of [-.47,.47])g.box(x,1.05,z,.09,1.85,.09,steel);
      for(const z of [-.49,.49]){
        g.box(0,.49,z,1.57,.65,.043,'#60858b');
        for(const x of [-.394,.394])g.box(x,1.28,z,.742,.827,.04,'#486d7b');
        g.box(0,1.28,z,.044,.85,.057,steel);g.box(0,.833,z,1.58,.044,.068,silver);
        g.box(0,1.792,z,1.65,.212,.078,beam);
        g.box(0,1.897,z,1.78,.039,.14,amber);
        for(let i=-5;i<=5;i++)g.box(i*.13,.476,z,.024,.564,.061,'#75959a');
      }
      for(const x of [-.81,.81]){
        g.box(x,.49,0,.036,.65,.92,'#638588');
        g.box(x,1.28,0,.036,.83,.92,'#41616e');
        g.box(x,1.792,0,.055,.212,.96,beam);
        g.box(x,1.291,0,.052,.819,.048,steel);
        g.box(x,.833,0,.069,.044,.96,silver);
        for(const z of [-.33,.33])g.rod([x,.855,z],[x,1.717,z],.015,steel,6);
      }
      g.box(.42,.81,.525,.66,1.24,.035,beam);
      g.box(.42,1.18,.551,.50,.53,.022,'#638695');
      g.box(.18,.73,.566,.067,.020,.041,cream);
      for(let i=0;i<4;i++)g.box(.42,.351+i*.042,.548,.31,.016,.021,ink);
      g.box(-.39,1.777,.543,.61,.091,.037,'#fceac8');
      g.box(-.401,.885,.568,.238,.035,.166,ink);
      g.group(()=>g.box(0,0,0,.198,.137,.036,black),{x:-.399,y:.957,z:.55,rx:-.22});
      g.box(0,1.95,0,1.94,.11,1.28,ink);
      for(let x=-.83;x<.94;x+=.19)g.box(x,2.015,0,.053,.029,1.25,steel);
      g.box(.39,.095,.65,.77,.19,.26,steel);
      g.box(-.39,.847,.55,.69,.045,.16,steel);
    },{x:5.03,z:-2.38,scale:.85});
    for(const x of [4.13,5.98])post(g,x,-1.59,.66);
  }
  function platform(g){
    // Low inspection platform alongside the loading lane with two open, grippy steps.
    g.box(.97,.19,-1.34,2.25,.09,.48,beam);
    for(const x of [-.03,1.97])for(const z of [-1.17,-1.51])g.box(x,.086,z,.066,.172,.062,ink);
    for(let x=-.10;x<2.1;x+=.13)g.box(x,.241,-1.34,.035,.014,.46,steel);
    for(const x of [-.11,.96,2.04])g.rod([x,.23,-1.57],[x,.98,-1.57],.025,steel,8);
    for(const y of [.58,.98])g.rod([-.11,y,-1.57],[2.04,y,-1.57],.024,y>.9?amber:steel,8);
    g.box(2.22,.082,-1.34,.22,.14,.43,steel);
    stripe(g,.98,-1.02,2.39,.037,amber);
  }
  function gate(g,step,t){
    const x=6.37,z=-1.24;
    g.box(x,.36,z,.22,.72,.20,beam);
    g.box(x,.71,z,.24,.10,.22,amber);
    g.box(x,.23,z+.107,.114,.21,.018,ink);
    g.box(x,.031,z,.312,.062,.314,ink);
    g.rod([x-.139,.711,z],[x+.139,.711,z],.062,ink,12);
    g.rod([x-.146,.711,z],[x+.146,.711,z],.034,silver,12);
    for(let i=0;i<4;i++)g.box(x-.112,.228+i*.055,z,.014,.023,.129,black);
    // Lift about the roadside hinge, clear of the vehicle lane.
    const angle=step===4?-1.48*phase(t,.12,.63):0;
    g.group(()=>{
      g.box(0,0,.91,.078,.075,2.38,cream);
      for(let s=.15;s<2.09;s+=.28)g.box(0,0,s,.081,.078,.127,'#ca7957');
      g.box(0,0,-.25,.16,.14,.23,ink);
    },{x,y:.72,z,rx:angle});
    g.box(x,.81,z,.102,.06,.089,step===4&&t>.61?'#86d0ae':amber);
    // The signal faces approaching vehicles, offset from the raised boom.
    g.rod([x,0,1.119],[x,1.26,1.119],.044,beam,10);
    g.box(x,.049,1.119,.244,.098,.24,ink);
    g.box(x,1.258,1.119,.128,.357,.181,black);
    const released=step===4&&t>.61;
    for(const [y,c] of [[1.333,released?ink:'#e96548'],[1.181,released?'#71eab5':ink]]){
      g.rod([x-.06,y,1.119],[x-.085,y,1.119],.061,c,12);
      g.box(x-.092,y+.068,1.119,.103,.016,.128,beam);
    }
  }
  workshopStations[6]={
    items:[
      {name:"Staging area",at:[-3.68,.62,-2.52]},
      {name:"Car carrier",at:[.73,1.40,0]},
      {name:"Wheel restraints",at:[1.015,.73,.272]},
      {name:"Tie-down rack",at:[3.60,.82,1.61]},
      {name:"Check platform",at:[.94,.59,-1.40]},
      {name:"Dispatch gate",at:[5.38,1.42,-2.0]}
    ],
    fixed(g){
      waitingBays(g);yardBoundary(g);gearRack(g);platform(g);dispatchShelter(g);
      floodlight(g,-6.99,-3.49,-.38);floodlight(g,6.82,-3.45,-2.48);
      stripe(g,-.13,-.83,13.76,.037);stripe(g,-.13,.93,13.76,.037);
      stripe(g,5.99,.04,.10,1.74,cream);
      arrow(g,-5.32,.03);arrow(g,4.41,.02);
      // Drain grate at the boundary between apron and staging row.
      g.box(-3.71,.010,-1.28,5.40,.018,.077,ink);
      for(let x=-6.38;x<-1.05;x+=.12)g.box(x,.020,-1.28,.036,.012,.072,steel);
    },
    moving(g,step,t){studioModels[6](g,step,t,true);gate(g,step,t)}
  };

  function parcel(g,x,y,z,w,h,d,col=carton){
    g.box(x,y+h/2,z,w,h,d,col);
    g.box(x,y+h+.003,z,w*.14,.007,d+.005,tape);
    g.box(x,y+h*.85,z+d/2+.002,w*.14,h*.30,.007,tape);
    g.box(x+w*.21,y+h*.50,z+d/2+.006,w*.24,h*.24,.009,'#e3dfc6');
    for(let i=0;i<4;i++)g.box(x+w*(.137+i*.041),y+h*.50,z+d/2+.013,.009+i%2*.008,h*.17,.006,ink);
    if(w>.56){
      for(const side of [-1,1]){
        g.box(x+w*side*.345,y+h/2,z,.021,h,d+.009,beam);
        g.box(x+w*side*.345,y+h+.002,z,.021,.009,d+.009,beam);
      }
      g.box(x-.175*w,y+.39*h,z+d/2+.004,.126,.076,.008,'#82644d');
      g.box(x-.175*w,y+.39*h,z+d/2+.01,.108,.058,.008,tape);
    }
  }
  function pallet(g,x,y,z,w,d){
    g.group(()=>{
      for(const ix of [-.36,0,.36])g.box(ix*w,.026,0,.14*w,.052,d,'#937858');
      for(const ix of [-.36,0,.36])for(const iz of [-.39,.39])g.box(ix*w,.074,iz*d,.14*w,.058,.15*d,'#aa8d65');
      for(let i=0;i<5;i++)g.box(0,.126,((i+.5)/5-.5)*d,w,.048,d*.162,sand);
    },{x,y,z});
  }
  function fullPallet(g,x,y,z,rows=2){
    pallet(g,x,y,z,.96,.73);
    for(let row=0;row<rows;row++)for(const ix of [-1,1])for(const iz of [-1,1])
      parcel(g,x+ix*.215,y+.15+row*.264,z+iz*.159,.420,.259,.312,row%2?'#ae895f':'#c1a179');
  }
  function storageAisle(g){
    const start=-6.61,end=-.62,num=5,w=(end-start)/num,z=-2.87;
    for(let i=0;i<=num;i++){
      const x=start+i*w;
      for(const zz of [z-.46,z+.46]){
        g.box(x,1.40,zz,.067,2.80,.068,steel);
        g.box(x,.035,zz,.169,.070,.157,ink);
        g.box(x,.23,zz,.104,.40,.11,amber);
      }
      g.rod([x,.47,z-.44],[x,1.64,z+.44],.020,beam,6);
      g.rod([x,1.53,z+.44],[x,2.68,z-.44],.020,beam,6);
      g.box(x,2.749,z,.064,.073,.943,beam);
      for(let j=0;j<14;j++)g.box(x,.50+j*.163,z+.495,.029,.061,.007,ink);
    }
    for(const level of [.28,1.15,2.04]){
      for(const side of [-1,1])g.box((start+end)/2,level,z+side*.46,end-start+.08,.11,.087,'#b38660');
      for(let i=0;i<num;i++){
        const x=start+(i+.5)*w;
        for(const dx of [-.41,0,.41])g.box(x+dx,level+.048,z,.086,.049,.88,beam);
        g.box(x,level,z+.511,.22,.067,.009,'#ded5bd');
        for(let j=0;j<6;j++)g.box(x-.08+j*.02,level,z+.52,.008+(i+j)%2*.005,.044,.009,ink);
        if((level===2.04&&i===1)||(level<.4&&i===3))continue;
        if((i+Math.round(level))%3===0){
          for(const side of [-1,1])parcel(g,x+side*.22,level+.075,z,.424,.36,.65,'#b59973');
        }else if((i+Math.round(level))%3===1){
          const h=.43;
          g.box(x,level+.075+h/2,z,.81,h,.66,'#697f84');
          for(const j of [-.27,0,.27])g.box(x+j,level+.075+h/2,z+.334,.046,h*.91,.021,steel);
          g.box(x,level+h+.071,z,.86,.044,.71,'#8da1a3');
          g.box(x,level+.325,z+.351,.19,.086,.015,'#ddd8bd');
        }else parcel(g,x,level+.075,z,.84,.49,.65);
      }
    }
  }
  function forklift(g){
    g.group(()=>{
      // Counterbalanced truck, actual tyre contact at y=0 and receiving pallet on the forks.
      const enamel='#e6983b';
      for(const [x,r] of [[-.39,.177],[.34,.209]])for(const s of [-1,1]){
        logisticsWheel(g,x,r,s*.32,r,.129,0,s,amber);
        g.rod([x,r,0],[x,r,s*.315],.062,beam,8);
      }
      logisticsPanel(g,[[.119,-.582,.467,.224,.052],[.164,-.624,.471,.258,.069],
        [.395,-.628,.464,.258,.069]],ink);
      logisticsPanel(g,[[.366,-.627,-.179,.321,.083],[.432,-.669,-.131,.339,.119],
        [.66,-.607,-.131,.331,.11],[.697,-.564,-.183,.279,.094]],enamel);
      g.box(-.606,.539,0,.076,.133,.362,ink);
      for(let i=0;i<4;i++)g.box(-.646,.494+i*.03,0,.021,.011,.33,beam);
      for(const s of [-1,1]){
        g.box(-.051,.284,s*.284,.291,.231,.073,enamel);
        g.box(-.057,.279,s*.325,.22,.107,.022,black);
        g.box(-.057,.231,s*.342,.237,.025,.058,steel);
        g.box(.299,.442,s*.287,.346,.043,.199,enamel);
        g.box(-.35,.453,s*.343,.36,.059,.017,ink);
        g.box(-.502,.611,s*.327,.104,.051,.023,'#d0543c');
        g.box(-.335,1.044,s*.27,.058,.718,.063,ink);
        g.rod([.362,.459,s*.27],[.294,1.405,s*.27],.038,ink,6);
        g.box(0,1.412,s*.27,.78,.055,.071,ink);
        g.box(.302,1.345,s*.262,.127,.073,.081,ink);
        g.box(.368,1.345,s*.262,.016,.055,.063,'#fff1cc');
      }
      // Suspended seat, tilt column, steering spokes and valve-bank controls.
      g.box(-.04,.46,0,.23,.12,.253,beam);
      logisticsPanel(g,[[.511,-.161,.094,.178,.036],[.579,-.17,.106,.185,.047],
        [.597,-.153,.081,.166,.041]],black);
      g.group(()=>g.box(0,.127,0,.074,.319,.347,black),{x:-.128,y:.58,rz:.18});
      g.rod([.31,.409,0],[.222,.774,0],.032,beam,10);
      g.group(()=>{
        g.ring([0,0,0],'y',.117,.095,.024,black,18);
        for(const [cs,sn] of StudioGeometry.directions(3))g.rod([0,0,0],[cs*.106,0,sn*.106],.011,ink,6);
      },{x:.222,y:.774,rz:.24});
      for(const z of [-.222,-.174]){
        g.rod([.203,.435,z],[.14,.657,z],.012,steel,6);
        g.rod([.14,.657,z],[.129,.693,z],.021,black,7);
      }
      for(let x=-.32;x<.42;x+=.13)g.box(x,1.418,0,.048,.046,.58,ink);
      for(const z of [-.19,.19]){
        g.box(.536,.789,z,.056,1.29,.077,ink);
        for(const dx of [-.036,.036])g.box(.536+dx,.789,z,.024,1.29,.094,steel);
        g.box(.585,.79,z,.036,1.137,.047,ink);
        g.rod([.56,1.26,z-.041],[.56,1.26,z+.041],.065,beam,12);
        g.rod([.56,1.26,z-.05],[.56,1.26,z+.05],.035,silver,10);
        for(const x of [.496,.624])g.box(x,.821,z,.018,.885,.03,black);
        g.tube([[.45,.42,z],[.413,.74,z],[.446,1.022,z],[.517,1.035,z]],.013,black,7);
        const tineZ=z*.58;
        g.box(.65,.28,tineZ,.047,.26,.078,steel);
        g.box(1.00,.155,tineZ,.78,.042,.066,steel);
      }
      g.box(.61,.365,0,.115,.09,.49,beam);
      for(let i=-3;i<=3;i++)g.box(.65,.557,i*.083,.026,.372,.017,beam);
      g.box(.65,.746,0,.032,.034,.515,ink);
      g.rod([.51,.20,0],[.51,.864,0],.057,beam,12);
      g.rod([.51,.86,0],[.51,1.365,0],.033,silver,12);
      g.rod([.51,.837,0],[.51,.88,0],.064,black,12);
      g.box(.55,.53,0,.063,.075,.50,beam);g.box(.55,1.39,0,.072,.069,.50,beam);
      // The pallet deck rests on the fork blades through the openings between its runners.
      pallet(g,1,.073,0,.65,.55);parcel(g,1,.223,0,.60,.39,.49,'#b49875');
      g.rod([-.273,1.429,.218],[-.273,1.483,.218],.053,ink,12);
      g.rod([-.273,1.482,.218],[-.273,1.56,.218],.04,'#f5ae33',12);
    },{x:-4.96,z:-.95,ry:.30});
  }
  function openBox(g,x,y,z){
    const w=.53,h=.30,d=.39,c='#b69267';
    g.box(x,y+.014,z,w,.028,d,c);
    for(const s of [-1,1]){
      g.box(x+s*w/2,y+h/2,z,.018,h,d,c);g.box(x,y+h/2,z+s*d/2,w,h,.017,c);
      g.group(()=>g.box(0,0,s*.087,w,.018,.18,tape),{x,y:y+h,z:z+s*d/2,rx:-s*.36});
      g.group(()=>g.box(s*.073,0,0,.15,.019,d,c),{x:x+s*w/2,y:y+h,z,rz:s*.44});
    }
  }
  function packing(g){
    const x=3.64,z=-2.03,w=2.30,d=.84,top=.825;
    for(const ix of [-1,1])for(const iz of [-1,1])g.box(x+ix*1.06,.392,z+iz*.334,.055,.784,.054,beam);
    g.box(x,top-.041,z,w,.082,d,steel);g.box(x,.26,z,2.15,.042,.74,beam);
    for(const offset of [-.55,.035])g.box(x+offset,.393,z,.42,.23,.41,'#7d8f8b');
    openBox(g,x-.52,top,z+.026);
    g.box(x+.51,top+.036,z-.19,.32,.071,.23,ink);g.box(x+.51,top+.20,z-.19,.043,.26,.045,beam);
    g.box(x+.51,top+.41,z-.19,.43,.25,.04,ink);g.box(x+.51,top+.41,z-.165,.37,.20,.012,'#92b4ad');
    g.box(x+.60,top+.021,z+.10,.34,.042,.125,ink);
    g.ring([x-.06,top+.097,z+.16],'z',.086,.045,.069,amber,12);
    g.box(x-.06,top+.016,z+.16,.21,.032,.105,ink);
    for(const zz of [-.12,.12])g.box(x+1.024,top+.09,z+zz,.085,.164,.071,beam);
    g.rod([x+1.024,top+.215,z-.16],[x+1.024,top+.215,z+.16],.106,sand,14);
  }
  function dispatchDoor(g){
    const x=5.68,z=-3.42;
    // Recessed bay connects the shutter to the loading-hall wall.
    g.box(x,2.391,z-.587,2.224,.102,1.135,beam);
    for(const dx of [-1.05,1.05]){
      g.box(x+dx,1.17,z-.587,.112,2.34,1.135,steel);
      g.box(x+dx,1.17,z,.16,2.34,.17,ink);g.box(x+dx,.36,z+.106,.16,.61,.088,black);
      for(let i=0;i<4;i++)g.group(()=>g.box(0,0,0,.143,.062,.019,amber),
        {x:x+dx,y:.157+i*.137,z:z+.155,rz:.33*Math.sign(dx)});
      g.box(x+dx,1.452,z+.091,.067,1.538,.029,beam);
      g.box(x+dx,2.268,z+.119,.196,.222,.147,beam);
      g.rod([x+dx,2.276,z+.15],[x+dx,2.276,z+.21],.062,silver,12);
      post(g,x+dx,-2.99,.71);
    }
    g.box(x,2.35,z,2.25,.14,.19,ink);g.box(x,1.11,z+.01,1.96,2.22,.09,'#6e858e');
    g.rod([x-1.02,2.263,z+.097],[x+1.02,2.263,z+.097],.097,steel,14);
    g.box(x,2.45,z+.112,.942,.083,.174,ink);
    g.box(x,2.44,z+.205,.863,.051,.015,'#fff0c0');
    for(let i=0;i<12;i++)g.box(x,.12+i*.181,z+.063,1.92,.026,.018,steel);
    for(const dx of [-.47,.47]){
      g.box(x+dx,1.54,z+.078,.461,.217,.043,ink);
      g.box(x+dx,1.54,z+.097,.398,.159,.022,'#446a78');
      g.box(x+dx,.332,z+.088,.22,.039,.036,ink);
    }
    g.box(x,.041,z+.23,1.97,.079,.41,steel);
    for(let i=-7;i<=7;i++)g.box(x+i*.13,.082,z+.236,.026,.011,.367,beam);
    g.box(x,.074,z+.438,1.977,.031,.032,amber);
    g.box(x+1.16,1.49,z+.13,.115,.28,.09,ink);g.box(x+1.16,1.56,z+.186,.069,.072,.017,'#86c6a8');
    g.rod([x+1.16,1.433,z+.166],[x+1.16,1.433,z+.192],.029,'#df7557',10);
    g.tube([[x+1.16,1.63,z+.13],[x+1.16,2.134,z+.13],[x+1.05,2.235,z+.13]],.013,black,7);
  }
  function turntable(g,x,z){
    g.box(x,.715,z,.71,.103,.70,beam);
    for(const xx of [-.22,0,.22])for(const zz of [-.22,0,.22]){
      g.ring([x+xx,.774,z+zz],'y',.066,.042,.018,ink,10);
      g.rod([x+xx,.777,z+zz-.039],[x+xx,.777,z+zz+.039],.046,steel,10);
    }
    for(const xx of [-.26,.26])for(const zz of [-.25,.25])g.box(x+xx,.34,z+zz,.056,.68,.056,beam);
  }
  workshopStations[7]={
    items:[
      {name:"Forklift",at:[-4.89,.89,-.94]},
      {name:"Storage racks",at:[-4.20,1.80,-2.86]},
      {name:"Picking lift",at:[-1.16,1.43,.94]},
      {name:"Roller diverter",at:[4.48,.83,.75]},
      {name:"Packing bench",at:[3.62,1.03,-2.03]},
      {name:"Dock door",at:[5.67,1.49,-3.41]}
    ],
    fixed(g){
      storageAisle(g);forklift(g);packing(g);dispatchDoor(g);
      fullPallet(g,-6.02,0,1.29,2);fullPallet(g,-6.04,0,.29,1);
      for(const x of [-6.65,-5.41])stripe(g,x,.76,.041,2.09);
      stripe(g,-6.03,1.80,1.27,.04,amber);
      for(const z of [-1.92,-.94])for(let x=-6.59;x<-3.28;x+=.48)stripe(g,x,z,.29,.036);
      shopKit.rollerBed(g,3.35,4.09,.75,.76,.64);turntable(g,4.47,.75);
      shopKit.rollerBed(g,4.86,6.61,.75,.76,.64);
      g.group(()=>shopKit.rollerBed(g,.0,1.86,0,.76,.64),{x:4.47,z:.36,ry:Math.PI/2});
      for(const x of [5.17,5.94])parcel(g,x,.76,.75,.47,.30,.40);
      stripe(g,5.67,-2.85,1.94,.052,amber);
      arrow(g,-4.24,1.77);
    },
    moving(g,step,t){studioModels[7](g,step,t,true)}
  };
})();
