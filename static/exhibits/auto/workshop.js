'use strict';

const workshopStations = [];
const shopKit = (() => {
  const iron='#465b65', steel='#82969a', bright='#b3c0bc', graphite='#34444a', yellow='#dca553';
  function track(g,x0,x1,z,y=0,width=1.05) {
    const len=x1-x0,mid=(x0+x1)/2;
    const ties=Math.max(2,Math.ceil(len/.79));
    for(let j=0;j<=ties;j++){
      const x=x0+.05+(len-.10)*j/ties;
      g.box(x,y+.035,z,.10,.064,width+.29,graphite);
      for(const sign of [-1,1]){
        const p=z+sign*(width/2+.089);
        g.box(x,y+.082,p,.108,.035,.069,steel);
        g.rod([x,y+.095,p],[x,y+.129,p],.026,bright,6);
      }
    }
    // Recessed power bus and a segmented protective cover between the guide rails.
    g.box(mid,y+.082,z,len-.12,.034,.137,'#243842');
    for(let j=0;j<ties*3;j++)g.box(x0+.11+j*(len-.12)/(ties*3),y+.106,z,.078,.024,.112,'#647e87');
    for(const s of [-1,1]) {
      const p=z+s*width/2;
      g.box(mid,y+.079,p,len,.047,.115,iron);
      g.box(mid,y+.125,p,len,.092,.041,steel);
      g.box(mid,y+.181,p,len,.035,.095,'#cbd6d7');
      for(const x of [x0+.058,x1-.058]){
        g.box(x,y+.206,p,.092,.13,.104,'#da8e32');
        g.box(x,y+.255,p,.103,.033,.108,graphite);
      }
    }
  }
  function rollerBed(g,x0,x1,z,y,width=1.15) {
    const len=x1-x0,mid=(x0+x1)/2;
    for(const s of [-1,1]) {
      const p=z+s*(width+.07)/2;
      g.box(mid,y-.14,p,len,.21,.08,iron);
      g.box(mid,y-.029,p,len,.035,.10,steel);
      const spans=Math.max(1,Math.ceil(len/1.25));
      for(let j=0;j<=spans;j++) {
        const x=x0+.075+(len-.15)*j/spans;
        g.box(x,(y-.19)/2,p,.082,Math.max(.07,y-.19),.082,steel);
        g.box(x,.036,p,.18,.067,.18,graphite);
        if(j<spans){
          const dx=(len-.15)/spans;
          g.box(x+dx*.5,.275,p,dx,.052,.047,iron);
          g.rod([x,.28,p],[x+dx,y-.201,p],.025,steel,6);
        }
      }
    }
    if(len>1.9){
      const x=x1-.42,p=z-width/2-.09;
      g.box(x,y-.20,p,.32,.28,.21,graphite);
      g.rod([x,y-.20,p],[x,y-.20,p-.39],.109,'#388689',16);
      for(let j=0;j<4;j++)g.rod([x,y-.20,p-.14-j*.052],[x,y-.20,p-.16-j*.052],.12,iron,14);
      g.rod([x,y-.20,p-.38],[x,y-.20,p-.42],.102,iron,14);
    }
    const rollers=Math.max(2,Math.ceil(len/.25));
    for(let i=0;i<rollers;i++) {
      const x=x0+(i+.5)*len/rollers;
      g.rod([x,y-.066,z-width/2],[x,y-.066,z+width/2],.066,'#b4c5ce',16);
      for(const sign of [-1,1]){
        const p=z+sign*(width/2+.07);
        g.box(x,y-.09,p,.127,.118,.047,graphite);
        g.rod([x,y-.079,p],[x,y-.079,p+sign*.045],.043,steel,10);
        g.rod([x,y-.079,p+sign*.044],[x,y-.079,p+sign*.062],.025,bright,6);
      }
    }
  }
  function fence(g,start,end,height=1.35) {
    const dx=end[0]-start[0],dz=end[1]-start[1],length=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(length/1.5));
    g.group(()=>{
      for(let i=0;i<=n;i++) {
        const x=i*length/n;
        g.box(x,height/2,0,.065,height,.065,yellow);g.box(x,.035,0,.16,.06,.15,graphite);
      }
      for(const h of [.22,height-.08])g.box(length/2,h,0,length,.047,.047,iron);
      for(let y=.42;y<height-.10;y+=.23)g.box(length/2,y,0,length,.014,.018,'#70828a');
      for(let x=.16;x<length;x+=.23)g.box(x,(height+.14)/2,0,.012,height-.3,.018,'#70828a');
    },{x:start[0],z:start[1],ry:-Math.atan2(dz,dx)});
  }
  function cabinet(g,x,z,angle=0) {
    g.group(()=>{
      g.box(0,.08,0,.86,.14,.49,graphite);
      g.box(0,.83,0,.82,1.42,.46,'#93a3a1');
      for(const p of [-.195,.195]) {
        g.box(p,.85,.24,.37,1.28,.028,'#a5b3ae');
        for(let j=0;j<4;j++)g.box(p,.32+j*.062,.263,.24,.018,.014,iron);
      }
      g.box(-.19,1.15,.265,.28,.22,.034,graphite);
      g.box(-.19,1.15,.289,.225,.15,.019,'#183748');
      for(let i=0;i<4;i++)g.box(-.21-.012*i,1.194-i*.028,.302,.14-i*.024,.011,.006,i===1?yellow:'#73c5ca');
      for(const s of [-1,1]){
        for(const y of [.23,.88,1.41])g.box(s*.375,y,.26,.035,.095,.025,steel);
        for(let j=0;j<6;j++)g.box(s*.417,1.03+j*.048,0,.022,.024,.29,iron);
      }
      g.box(.19,1.365,.265,.221,.084,.017,'#f0c674');
      g.box(.19,1.365,.278,.152,.026,.008,graphite);
      g.box(.05,.86,.272,.032,.19,.037,graphite);
      for(const [j,c] of ['#c7624e',yellow,'#7caa8c'].entries())
        g.rod([.10+j*.077,1.17,.258],[.10+j*.077,1.17,.29],.023,c,8);
    },{x,z,ry:angle});
  }
  function tote(g,x,y,z,w=.72,h=.46,d=.55,color='#657d88') {
    const t=.033;
    g.box(x,y+.028,z,w,.056,d,color);
    for(const s of [-1,1]) {
      g.box(x,y+h/2,z+s*d/2,w,h,t,color);
      g.box(x,y+h,z+s*d/2,w+.05,.054,.055,color);
      g.box(x+s*w/2,y+h/2,z,t,h,d,color);
      g.box(x+s*w/2,y+h,z,.05,.055,d,color);
    }
    g.box(x-w*.18,y+h*.66,z+d/2+.019,w*.3,h*.22,.013,'#d3d4bc');
  }
  function robot(g,{x,z,y=0,yaw=0,scale=1,shoulder=1.05,elbow=-1.55,wrist=.15,tool='weld'}) {
    const orange='#ed802d',casting='#ffac51',dark='#24343e',joint='#a4b9bf';
    function hinge(r,w) {
      g.rod([0,0,-w/2],[0,0,w/2],r,orange,24);
      for(const s of [-1,1]){
        const edge=s*w/2;
        const disk=(a,b,ratio,c)=>g.rod([0,0,edge+s*a],[0,0,edge+s*b],r*ratio,c,18);
        disk(0,.016,.91,casting);disk(.016,.037,.82,dark);disk(.037,.047,.62,joint);
        disk(.047,.059,.42,iron);disk(.059,.064,.23,steel);
        for(let i=0;i<6;i++){
          const theta=i*Math.PI/3,xx=r*.715*Math.cos(theta),yy=r*.715*Math.sin(theta);
          g.rod([xx,yy,edge+s*.036],[xx,yy,edge+s*.051],r*.064,bright,6);
        }
      }
    }
    function link(length,r0,r1) {
      // Octagonal cast sections, tapering into the reduction gearbox.
      const verts=[],faces=[],section=[[.73,1],[1,.70],[1,-.70],[.73,-1],[-.73,-1],[-1,-.70],[-1,.70],[-.73,1]];
      for(const [t,r] of [[0,r0],[.22,r0],[.8,r1*1.10],[1,r1]]){
        for(const [a,b] of section)verts.push([length*t,a*r,b*r*.81]);
      }
      for(let k=0;k<24;k++){
        const j=k%8===7?k-7:k+1;
        faces.push([k,j,j+8,k+8]);
      }
      g.mesh(verts,faces,orange);
      for(const s of [-1,1]){
        const panel=[[.22,.52,r0],[.76,.40,r1*1.13],[.8,-.25,r1*1.10],[.26,-.40,r0*.98]];
        g.mesh(panel.map(([t,a,r])=>[length*t,a*r,s*(r*.81+.005)]),[[0,1,2,3]],'#c65d23');
        g.rod([.24*length,-.44*r0,s*r0*.82],[.79*length,-.30*r1,s*r1*.9],.014,casting,7);
        g.box(length*.31,.001,s*(r0*.79+.006),.115,.054,.016,dark);
        g.box(length*.307,.002,s*(r0*.79+.016),.075,.014,.005,bright);
      }
    }
    function endTool() {
      if(!tool)return;
      g.rod([0,0,0],[.17,0,0],.092,steel,12);g.rod([.11,0,0],[.16,0,0],.12,dark,12);
      for(const dx of [.079,.164])g.rod([dx,0,0],[dx+.016,0,0],.108,joint,16);
      if(tool==='spray'){
        g.rod([.188,0,0],[.26,0,0],.084,'#477e8c',16);
        g.rod([.30,0,0],[.332,0,0],.086,dark,16);
        g.ring([.392,0,0],'x',.085,.050,.013,'#db9a51',16);
        g.rod([.16,0,0],[.33,0,0],.062,bright,12);g.ring([.36,0,0],'x',.084,.036,.073,steel,12);
      }else if(tool==='vacuum'){
        g.box(.26,0,0,.20,.064,.64,iron);
        for(const s of [-1,1])for(const k of [-1,1]){
          g.rod([.26,0,s*.27],[.26+k*.11,-.12,s*.27],.024,steel,6);
          g.rod([.26+k*.11,-.12,s*.27],[.26+k*.11,-.15,s*.27],.083,dark,10);
        }
      }else if(tool==='weld'){
        g.tube([[.15,0,0],[.15,-.18,0],[.42,-.18,0],[.42,-.07,0]],.045,'#b5825e',9);
        g.tube([[.15,0,0],[.39,.12,0],[.42,.03,0]],.045,'#c4926c',9);
      }else{
        g.box(.19,0,0,.11,.15,.23,dark);
        for(const s of [-1,1])g.tube([[.21,0,s*.10],[.34,0,s*.16],[.43,0,s*.105]],.032,bright,7);
      }
    }
    g.group(()=>{
      g.box(0,.065,0,.69,.13,.66,graphite);
      for(const x of [-.267,.267])for(const z of [-.25,.25]){
        g.rod([x,.13,z],[x,.142,z],.057,dark,12);
        g.rod([x,.14,z],[x,.176,z],.036,bright,6);
      }
      g.rod([0,.13,0],[0,.33,0],.27,orange,24);
      for(const [h,c] of [[.13,dark],[.174,joint],[.30,casting],[.377,steel]])
        g.rod([0,h,0],[0,h+.027,0],.286,c,24);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        g.group(()=>g.box(.267,.251,0,.033,.106,.026,casting),{ry:a});
      }
      g.rod([0,.33,0],[0,.39,0],.277,dark,16);
      g.box(-.045,.58,0,.35,.41,.335,orange);
      // Axis drive, cooling fins and power connector stay seated on the rotating base.
      g.rod([-.29,.44,0],[-.29,.76,0],.116,dark,16);
      for(let i=0;i<4;i++)g.rod([-.29,.48+i*.047,0],[-.29,.497+i*.047,0],.128,iron,12);
      g.rod([-.29,.74,0],[-.29,.78,0],.12,joint,14);
      g.box(-.13,.435,0,.264,.083,.318,orange);
      g.tube([[-.18,.24,.14],[-.34,.32,.13],[-.39,.44,.077],[-.37,.54,.04]],.033,dark,9);
      const L1=1.22,L2=1.06;
      g.group(()=>{
        hinge(.204,.38);link(L1,.17,.12);
        g.rod([.13,-.18,-.14],[.67,-.18,-.14],.071,dark,9);
        g.rod([.67,-.18,-.14],[1.12,-.09,-.14],.034,bright,9);
        // Wrap the hose around the elbow's changing angle without altering the tool path.
        const loop=[[.21,.13,.075],[.31,.232,.075],[.76,.226,.076]];
        for(let i=0;i<=9;i++){
          const a=elbow*i/9;
          loop.push([L1-.264*Math.sin(a),.264*Math.cos(a),.075]);
        }
        g.tube(loop,.039,dark,9);
        g.tube(loop.map(([x,y,z])=>[x,y,z-.072]),.019,'#609eaa',8);
        for(const dx of [.38,.77])g.box(dx,.186,.036,.046,.164,.174,iron);
        g.group(()=>{
          hinge(.172,.35);link(L2,.12,.079);
          g.tube([[0,.264,.075],[.33,.224,.069],[.74,.164,.04],[.94,.065,.038]],.039,dark,9);
          for(const dx of [.33,.74])g.box(dx,dx<.4?.163:.12,.047,.054,dx<.4?.21:.17,.11,steel);
          g.rod([-.23,-.08,-.035],[.22,-.08,-.035],.092,dark,14);
          g.tube([[.05,.18,-.13],[.32,.20,-.15],[.80,.14,-.13],[.98,.035,-.085]],.024,dark,7);
          g.group(()=>{hinge(.10,.19);endTool();},{x:L2,rz:wrist});
        },{x:L1,rz:elbow});
      },{y:.86,rz:shoulder});
    },{x,y,z,ry:yaw,scale});
  }
  return {track,rollerBed,fence,cabinet,tote,robot};
})();

function workshopFloor(g,station) {
  const yard=station===6;
  g.box(0,-.115,0,16.2,.16,9.8,yard?'#56626a':'#82918e');
  // Slab joints and a marked pedestrian aisle sit below all moving equipment.
  for(let x=-6;x<=6;x+=2)g.box(x,-.032,0,.017,.005,9.73,'#626e70');
  for(let z=-3.6;z<4.4;z+=2)g.box(0,-.031,z,16.14,.006,.016,'#626e70');
  g.box(0,-.024,4.28,16.12,.012,.69,yard?'#68726e':'#688b7c');
  for(const z of [3.93,4.63])g.box(0,-.012,z,16.13,.01,.043,'#e6bb6e');
  for(let i=0;i<7;i++)g.box(-7.54,-.005,-3.13+i*.42,.61,.009,.18,'#cfcbb5');
  // Painted chevrons and flush service trench covers leave the walkway unobstructed.
  for(const x of [-6,-2,2,6])for(const dx of [-.25,0])for(const sign of [-1,1]){
    g.group(()=>g.box(0,0,0,.26,.006,.093,'#e5ebd7'),{x:x+dx,y:-.011,z:4.28+sign*.093,ry:sign*.86});
  }
  for(const x of [-4.23,0,4.23]){
    g.box(x,-.02,3.71,1.69,.019,.181,'#42575a');
    for(let j=-10;j<=10;j++)g.box(x+.078*j,-.008,3.71,.038,.006,.14,'#9faca8');
  }
  if(yard)return;
  for(const s of [-1,1]){
    g.box(s*6.95,-.022,1.93,1.7,.012,.046,'#f3bf54');
    g.box(s*7.78,-.022,2.66,.046,.012,1.44,'#f3bf54');
    g.box(s*6.95,-.022,-3.54,1.7,.012,.046,'#f3bf54');
  }
  for(let i=0;i<9;i++)g.box(-4.25+i*1.05,-.02,3.27,.63,.016,.039,'#dcc694');
  for(const x of [-7.96,7.96])g.box(x,-.024,0,.036,.013,9.63,'#d0d6ca');
}

function workshopBuilding(g,station) {
  if(station===6)return;
  const frame='#63767b',dark='#43565e',strip='#ecf5ff';
  // Open front and roof keep the conveyors and overhead equipment visible on rotation.
  for(const x of [-7.7,-2.65,2.65,7.7]) {
    const z=-4.38;
    g.box(x,.07,z,.38,.14,.4,dark);
    g.box(x,2.15,z,.10,4.3,.19,frame);
    for(const dx of [-.09,.09])g.box(x+dx,2.15,z,.05,4.3,.29,frame);
    g.box(x,4.12,-3.49,.12,.14,1.81,frame);
    g.rod([x,3.58,z],[x,4.03,-3.56],.041,dark,6);
    g.box(x,3.94,-2.94,1.32,.13,.27,dark);
    for(const z of [-3.005,-2.875])g.box(x,3.856,z,1.23,.045,.081,strip);
    for(const sign of [-1,1]){
      if(Math.abs(x+sign*.86)<7.8)g.rod([x,3.67,-4.28],[x+sign*.86,4.18,-4.28],.042,frame,6);
      g.box(x+sign*.59,3.944,-2.94,.046,.145,.286,frame);
      g.rod([x+sign*.133,.141,-4.25],[x+sign*.133,.193,-4.25],.028,dark,6);
    }
    g.box(x,4.045,-4.194,.245,.294,.042,dark);
    for(const dx of [-.075,.075])for(const h of [3.94,4.14])g.rod([x+dx,h,-4.17],[x+dx,h,-4.144],.021,'#acbec7',6);
    g.box(x,.52,z+.17,.22,.82,.035,'#d4a353');
    for(const y of [.30,.58])g.box(x,y,z+.191,.23,.064,.018,dark);
  }
  g.box(0,4.22,-4.38,15.66,.18,.20,frame);
  g.box(0,.18,-4.48,15.76,.36,.13,'#70827f');
  // Bolted utility carriers, supply pipes and drops to each bay.
  for(const [j,color] of ['#b45638','#508a98','#adc0c0'].entries()) {
    const y=2.47+j*.142;
    g.rod([-7.69,y,-4.10],[7.69,y,-4.10],.048,color,16);
    for(const x of [-6.65,-4.6,-.81,1.4,4.7,6.65]){
      g.rod([x-.047,y,-4.10],[x+.047,y,-4.10],.068,dark,12);
      g.rod([x-.020,y,-4.10],[x+.020,y,-4.10],.071,'#b2bfc0',12);
    }
  }
  for(const x of [-6.65,-4.6,-.81,1.4,4.7,6.65]){
    g.box(x,2.609,-4.21,.068,.55,.083,dark);
    for(const y of [2.4,2.82])g.box(x,y,-4.33,.073,.056,.457,frame);
  }
  for(const x of [-6.65,6.65]){
    g.rod([x,.39,-4.13],[x,2.47,-4.13],.044,'#b45638',12);
    g.rod([x,1.34,-4.13],[x,1.59,-4.13],.08,dark,14);
    g.rod([x,1.465,-4.13],[x,1.465,-3.97],.026,frame,10);
    g.ring([x,1.465,-3.97],'z',.131,.106,.032,'#c9654b',16);
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3;
      g.rod([x,1.465,-3.97],[x+.12*Math.cos(a),1.465+.12*Math.sin(a),-3.97],.012,'#bc6946',6);
    }
  }
  shopKit.cabinet(g,7.10,-4.06,-.08);
  // A fire extinguisher and hose cabinet mark the service side of the hall.
  g.box(-7.06,.64,-4.19,.47,.76,.22,'#ae6255');
  g.box(-7.06,.68,-4.067,.34,.54,.027,'#d38a75');
  g.rod([-7.44,.12,-4.00],[-7.44,.77,-4.00],.10,'#ae5949',12);
  g.rod([-7.44,.77,-4.00],[-7.44,.86,-4.00],.035,dark,8);
  g.box(-7.44,.865,-4.00,.19,.039,.054,dark);
  g.box(-7.44,.51,-3.903,.127,.178,.014,'#ebdfbf');
  g.tube([[-7.44,.82,-4],[-7.58,.77,-4],[-7.59,.32,-4],[-7.54,.25,-4]],.022,dark,9);
  g.box(-7.06,.705,-4.046,.21,.106,.019,'#e4d9bb');
}

// Camera-side walls are cut away so the same hall can be inspected from the rear and underneath.
function workshopWall(g,station) {
  if(station===6)return;
  const z=-4.64,skin='#97a8ac',sill='#536b77',glass='#99c7dc',metal='#526774';
  g.box(0,1.05,z,15.8,2.10,.11,skin);
  g.box(0,3.98,z,15.8,.45,.11,skin);
  for(let j=0;j<12;j++) {
    const x=-7.26+j*1.32;
    g.box(x,2.94,z,1.30,1.62,.052,glass);
    g.box(x-.65,2.95,z+.025,.044,1.69,.08,metal);
    g.box(x,3.20,z+.038,1.30,.044,.10,metal);
    g.box(x,2.945,z+.033,.025,1.62,.072,metal);
    g.box(x,2.44,z+.028,1.305,.565,.031,'#62838e');
    g.box(x,2.737,z+.055,1.302,.049,.081,metal);
    for(const dx of [-.42,.23]) {
      g.mesh([[x+dx-.16,2.766,z+.036],[x+dx-.023,2.766,z+.036],[x+dx+.34,3.72,z+.036],[x+dx+.21,3.72,z+.036]],[[0,1,2,3]],'#bbdcea');
    }
    g.box(x,.99,z+.063,.015,1.95,.015,sill);
  }
  for(const y of [.40,2.10,3.77])g.box(0,y,z+.034,15.8,.073,.13,sill);
  g.box(0,.648,z+.07,15.74,.44,.05,'#527480');
  g.box(0,.917,z+.071,15.74,.063,.052,'#dca456');
  // Physical bay plate. Its raised digits correspond to the eight timeline stations.
  const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg'];
  const paths=[[0,.198,0],[.121,.103,1],[.121,-.103,1],[0,-.198,0],[-.121,-.103,1],[-.121,.103,1],[0,0,0]];
  g.group(()=>{
    g.box(0,0,0,1.14,.716,.081,'#253f4e');
    g.box(-.506,0,.05,.054,.716,.026,'#efa739');
    for(const [i,d] of [0,station+1].entries()){
      for(const key of digits[d]){
        const [x,y,vertical]=paths[key.charCodeAt(0)-97];
        g.box(x-.154+i*.41,y,.048,vertical?.052:.258,vertical?.191:.047,.027,'#ecf5ff');
      }
    }
  },{x:-3.59,y:1.61,z:z+.10});
  if(station!==7){
    const doorX=-5.7;
    g.box(doorX,1.08,z+.09,1.03,2.14,.12,'#506870');
    g.box(doorX,1.03,z+.165,.86,1.97,.054,'#719395');
    g.box(doorX,1.53,z+.198,.54,.57,.032,'#abc0bc');
    g.box(doorX+.26,1.02,z+.215,.19,.033,.04,'#d1dad1');
    g.box(doorX,2.37,z+.12,.35,.16,.08,'#8ebba4');
  }
  for(const x of [3.4,5.13]){
    g.box(x,3.47,z+.11,.90,.52,.16,metal);
    for(let j=0;j<6;j++)g.box(x,3.28+.073*j,z+.213,.78,.037,.065,'#a5b6b5');
  }
}

function workshopServicePoint(g,station) {
  if(station===6 || station===7)return;
  const dark='#435862', light='#8ea2a6';
  // Portable maintenance chest parked alongside the marked pedestrian route.
  g.group(()=>{
    for(const x of [-.44,.44])for(const z of [-.22,.22])
      g.rod([x,.11,z-.026],[x,.11,z+.026],.091,dark,10);
    g.box(0,.52,0,1.04,.65,.59,'#477a7d');
    g.box(0,.88,0,1.12,.075,.66,light);
    for(let n=0;n<4;n++) {
      g.box(0,.29+n*.139,.299,.91,.115,.023,'#527d80');
      g.box(0,.315+n*.139,.323,.63,.024,.031,'#c4ccbe');
    }
    g.tube([[-.55,.65,0],[-.64,.72,0],[-.64,.72,.26],[-.55,.65,.26]],.025,light,8);
    g.box(-.18,.967,0,.42,.10,.24,dark);
    for(let i=0;i<5;i++)g.rod([.10+i*.048,.935,-.11],[.10+i*.048,.935,.11],.014,'#a7b5b3',6);
  },{x:6.4,z:3.1,ry:-.16});
  const x=-5.38,z=2.85;
  g.group(()=>{
    g.box(0,.035,0,.40,.07,.37,dark);
    g.box(0,.65,0,.15,1.24,.16,light);
    g.tube([[0,.07,.095],[.137,.15,.071],[.132,.982,.03],[.07,1.13,.02]],.019,dark,10);
    for(const i of [-1,1])for(const j of [-1,1])g.rod([i*.146,.069,j*.123],[i*.146,.104,j*.123],.026,light,6);
    g.group(()=>{
      g.box(0,0,0,.57,.44,.12,dark);
      g.box(-.049,.027,.070,.36,.262,.026,'#1c3748');
      g.box(-.05,.127,.088,.31,.025,.009,'#8eacb2');
      for(let i=0;i<6;i++){
        const h=.035+.074*(.5+.5*Math.cos(i*1.46));
        g.box(-.18+.041*i,-.063+h/2,.087,.023,h,.007,i===3?'#f3ad54':'#65c3b6');
      }
      for(const p of [0,.046,.092])g.box(.086,-.054+p,.087,.039,.011,.007,'#87cedb');
      g.rod([.207,.14,.064],[.207,.14,.082],.05,'#f9bd48',12);
      g.rod([.207,.14,.064],[.207,.14,.113],.035,'#c65a47',8);
      for(let i=0;i<3;i++)g.box(-.13+i*.10,-.151,.072,.065,.03,.024,'#bbc3b4');
    },{y:1.33,rx:-.16});
  },{x,z,ry:-.20});
}
