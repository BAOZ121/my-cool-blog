(() => {
  'use strict';
  const {rect, path, line, circle, metal, e, part} = ink;
  const steel = '#86a5b5', dark = '#203947', edge = '#466474';
  const amber = '#f6b45c', pale = '#d8e9e8', green = '#84d6ab';
  const floor = 360, deck = 302, hinge = 375, foot = 187;
  const tireRadius = 12, wheelbase = 82;
  const mix = (a,b,u) => a + (b-a)*u;
  const phase = (t,a,b) => e(Math.max(0,Math.min(1,(t-a)/(b-a))));
  function text(c,str,x,y,color=pale,size=13,align='left'){
    c.save(); c.font='600 '+size+'px system-ui,sans-serif';
    c.textAlign=align; c.textBaseline='middle'; c.fillStyle=color; c.fillText(str,x,y); c.restore();
  }
  function wheel(c,x,y,r,angle){
    circle(c,x,y,r,'#151f26','#617786',1.5);
    circle(c,x,y,r*.69,'#2d404d','#435969',1);
    circle(c,x,y,r*.47,steel,'#b7c9ce',1);
    for(let i=0;i<5;i++){
      const a=angle+i*Math.PI*2/5;
      circle(c,x+Math.cos(a)*r*.32,y+Math.sin(a)*r*.32,Math.max(1,r*.07),dark);
    }
    circle(c,x,y,r*.13,'#d0dbe0');
  }
  // Local origin is the rear wheel centre, so both axles keep their wheelbase on the ramp.
  function sedan(c,x,y,tilt,paint,spin=0){
    c.save(); c.translate(x,y); c.rotate(tilt);
    path(c,[[-20,-7],[-17,-21],[1,-26],[17,-41],[28,-46],[54,-46],[73,-30],[93,-24],[102,-17],[102,-5],[95,-2],[-14,-2]],
      metal(c,-46,45,paint,'#265168'),'#b3d0da',1.6);
    path(c,[[9,-27],[23,-40],[36,-41],[36,-28]],'#233d50','#8caebb',1);
    path(c,[[40,-41],[53,-41],[67,-29],[40,-28]],'#35586b','#8caebb',1);
    line(c,36,-25,36,-7,'#355d70',1); line(c,65,-25,68,-9,'#355d70',1);
    line(c,13,-21,20,-21,pale,1.5); line(c,44,-21,51,-21,pale,1.5);
    line(c,-13,-7,96,-7,'#a1bdc7',1); line(c,94,-18,100,-17,'#ffeab3',3);
    line(c,-18,-17,-13,-17,'#f49778',3);
    wheel(c,0,0,tireRadius,spin); wheel(c,wheelbase,0,tireRadius,spin);
    c.restore();
  }
  function ramp(c,progress){
    const length=Math.hypot(hinge-foot,floor-deck);
    const angle=mix(4.52,Math.atan2(floor-deck,foot-hinge),progress);
    c.save(); c.translate(hinge,deck); c.rotate(angle);
    // Two parallel loading tracks share a hinge and meet the ground together.
    for(const [offset,color] of [[7,'#576f77'],[0,'#bccace']]){
      path(c,[[0,offset],[length,offset],[length-9,offset-3],[0,offset-6]],color,edge,1.1);
      for(let i=9;i<length-4;i+=12)line(c,i,offset,i+3,offset-3,'#344d59',1.5);
    }
    circle(c,0,0,4,amber,dark,1);
    c.restore();
  }
  function carrier(c,progress,spin){
    // Far uprights, double vehicle deck, suspension and a low-profile day cab.
    for(const x of [386,533,635]){
      path(c,[[x+8,302],[x+16,302],[x+16,168],[x+8,168]],'#3d5867',edge,1);
      line(c,x+14,260,x+68,174,'#56717d',3);
    }
    for(const [x,y,width] of [[376,172,266],[375,deck,315]]){
      path(c,[[x,y],[x+12,y-8],[x+width+11,y-8],[x+width,y]],'#718c94','#98aeb7',1.2);
      rect(c,x,y,width,8,metal(c,y,8,'#94adbb','#435c6b'),edge,1);
      for(let j=8;j<width-9;j+=17)rect(c,x+j,y+2,6,2,'#233b49');
      line(c,x+2,y,x+width-2,y,'#efc488',2);
    }
    rect(c,392,313,311,13,metal(c,313,13,'#5b7481','#2a3d4a'),dark,2);
    for(const x of [417,461,561,698])wheel(c,x,338,22,spin);
    rect(c,603,319,46,19,metal(c,319,19,'#9eb1b8','#546b73'),edge,5);
    for(const x of [611,641])line(c,x,321,x,335,dark,2);
    rect(c,640,311,37,9,'#70838a',edge,1);
    path(c,[[652,309],[652,233],[662,214],[694,214],[713,240],[722,266],[751,274],[760,282],[760,314],[722,316],[712,309]],
      metal(c,214,106,'#8ba5b1','#3b5a6d'),'#a3bdc9',1.5);
    path(c,[[668,223],[690,223],[707,250],[668,250]],'#233b4b','#a4bfc9',1.1);
    path(c,[[696,224],[711,242],[719,262],[711,258]],'#34596a','#98b6c2',1);
    line(c,666,254,666,297,dark,1.3); rect(c,671,257,8,2,pale);
    rect(c,737,282,18,4,'#ffe2a2'); rect(c,745,297,12,5,'#2a424c');
    rect(c,739,311,24,6,steel,edge,2); line(c,655,303,696,303,pale,2);
    sedan(c,468,172-tireRadius,0,'#8fb9b3');
    // The car on the upper deck stays secured throughout.
    path(c,[[458,171],[467,148],[477,170]],null,amber,2,false);
    ramp(c,progress);
  }
  // Upper envelope of the circle resting on a finite segment. This also handles
  // the rounded path of each wheel over the ramp-to-deck hinge.
  function wheelY(x){
    const track=[[0,floor],[foot,floor],[hinge,deck],[900,deck]];
    let y=Infinity;
    for(let i=1;i<track.length;i++){
      const [a,h]=track[i-1], [b,k]=track[i], m=(k-h)/(b-a), n=Math.hypot(1,m);
      const contact=x-tireRadius*m/n;
      if(contact>=a&&contact<=b)y=Math.min(y,h+(x-a)*m-tireRadius*n);
    }
    for(const [a,h] of track){
      const dx=x-a;if(Math.abs(dx)<=tireRadius)y=Math.min(y,h-Math.sqrt(tireRadius*tireRadius-dx*dx));
    }
    return y;
  }
  function loadingCar(c,rear){
    const backY=wheelY(rear); let low=rear,high=rear+wheelbase;
    for(let j=0;j<21;j++){
      const mid=(low+high)/2;
      if(Math.hypot(mid-rear,wheelY(mid)-backY)<wheelbase)low=mid;else high=mid;
    }
    sedan(c,rear,backY,Math.atan2(wheelY(high)-backY,high-rear),'#65a8c3',rear/tireRadius);
  }
  function secure(c,rear,t){
    const front=rear+wheelbase, u=phase(t,0,.45);
    const chock=front+36-31*u;
    path(c,[[chock,deck],[chock+13,deck],[chock+9,deck-10]],amber,dark,1.5);
    const belt=[[front-22,deck-1],[front-11,deck-16],[front-6,deck-23],[front+4,deck-24],[front+11,deck-16],[front+19,deck-1]];
    for(const x of [front-22,front+19])circle(c,x,deck,3,'#bfd3d9',dark,1);
    const progress=phase(t,.27,.90)*(belt.length-1);
    for(let i=0;i<Math.ceil(progress);i++){
      const a=belt[i],b=belt[i+1],p=Math.min(1,progress-i);
      line(c,...a,mix(a[0],b[0],p),mix(a[1],b[1],p),amber,3.7);
    }
    if(t>.90)rect(c,front+11,deck-14,6,5,pale,dark,1);
  }
  studioDraw[6]=function(c,step,t){
    const shift=step===4?72*phase(t,.38,1):0;
    c.save();c.translate(shift,0);
    const deployed=step===0?0:step===1?phase(t,.03,.96):step===4?1-phase(t,0,.39):1;
    carrier(c,deployed,shift/22);
    const rear=step===0?mix(63,94,phase(t,.02,.94)):step===1?94:step===2?mix(94,470,e(t)):470;
    loadingCar(c,rear);
    if(step>=3)secure(c,rear,step===4?1:t);
    c.restore();
    if(step===0){
      part(c,"Car in queue",94,148,rear+42,floor-46);
      part(c,"Loading deck",626,69,608,deck+1);
    }else if(step===1){
      const a=mix(4.52,Math.atan2(floor-deck,foot-hinge),deployed);
      part(c,"Hinged ramp",112,117,hinge+108*Math.cos(a),deck+108*Math.sin(a));
      part(c,"Upper deck",627,72,614,172);
    }else if(step===2){
      part(c,"Wheels on ramp",118,116,rear+34,wheelY(rear)-13);
      part(c,"Lower deck",636,67,612,deck);
    }else if(step===3){
      part(c,"Wheel strap",425,70,546,deck-23);
      part(c,"Wheel chock",680,122,572,deck-6);
    }else{
      part(c,"Car carrier",545,70,575+shift,172);
    }
  };

  const loadX=371,loadY=222,entryX=472,beltY=295;
  function carton(c,x,bottom,code,selected=false){
    const w=63,h=35,y=bottom-h;
    rect(c,x-w/2,y,w,h,metal(c,y,h,selected?'#d6a873':'#a39a86',selected?'#ac7950':'#746c62'),'#564c42',2);
    path(c,[[x-w/2,y],[x-w/2+7,y-6],[x+w/2+6,y-6],[x+w/2,y]],'#cbb79b','#796e5b',1);
    path(c,[[x+w/2,y],[x+w/2+6,y-6],[x+w/2+6,bottom-6],[x+w/2,bottom]],'#8b795e','#6c6051',1);
    rect(c,x-3,y,7,12,'#d0b890');line(c,x,y-4,x+2,y-5,'#e5c893',3);
    rect(c,x-22,y+13,43,16,'#e5e4d3','#7a7667',1.5);text(c,code,x,y+21,'#283c40',11,'center');
  }
  function rack(c){
    // Three bays with their own locations; asset identifiers stay on cartons.
    for(const x of [68,169,270,407]){
      rect(c,x+8,96,7,258,'#354f5e',edge,1);
      line(c,x+12,112,x+59,184,'#3a5260',3);
    }
    for(const y of [151,222,293]){
      for(const [x,w] of [[68,101],[169,101],[270,137]]){
        path(c,[[x,y],[x+12,y-9],[x+w+12,y-9],[x+w,y]],'#465e68','#6b8590',1);
      }
      rect(c,63,y,353,8,metal(c,y,8,'#b59165','#786047'),edge,1);
    }
    for(const x of [65,166,267,408]){
      rect(c,x,91,8,264,metal(c,90,264,'#9db0b7','#476573'),edge,1);
      for(let y=104;y<346;y+=14)rect(c,x+3,y,2,4,'#314650');
      rect(c,x-4,354,17,5,steel,edge,1);
    }
    const rows=[['K-11','K-16','K-20'],['P-24','P-41',null],['F-08','F-17','F-38']];
    const centers=[118,218,loadX];
    rows.forEach((row,j)=>row.forEach((code,k)=>{if(code)carton(c,centers[k],[151,222,293][j],code)}));
    ['B01','B02','B03'].forEach((loc,i)=>{
      rect(c,centers[i]-16,223,32,12,'#253943');text(c,loc,centers[i],229,pale,9,'center');
    });
  }
  function conveyor(c,turn){
    rect(c,426,beltY,300,11,metal(c,beltY,11,'#a0b2ba','#4f6874'),edge,3);
    for(let x=439;x<722;x+=16){
      circle(c,x,beltY+4,5,'#354e60','#a2b8bf',1);
      line(c,x-2*Math.cos(turn),beltY+4-2*Math.sin(turn),x+2*Math.cos(turn),beltY+4+2*Math.sin(turn),'#b0c1c8',1);
    }
    for(const x of [446,603,706]){
      rect(c,x,307,6,48,edge,steel,1);
      rect(c,x-4,355,14,4,steel,edge,1);
    }
    line(c,451,341,709,341,edge,3);
  }
  function fork(c,x,bottom){
    // Retractable forks remain immediately under the picked carton.
    rect(c,510,169,8,154,metal(c,169,154,'#a9bdc6','#546f7e'),edge,1);
    rect(c,507,bottom-4,14,12,steel,dark,1);
    rect(c,x-30,bottom,546-x,4,'#b8c6c7',edge,1);
    rect(c,500,322,31,10,'#4d6772',edge,2);
  }
  function workTicket(c,step,confirmed){
    const title=["Goods receipt","Pick order","Part number check","Dispatch check","Handoff log"][step];
    const row=["1 box · B03","Bin B03","Bin B03","Service center","Service center"][step];
    rect(c,563,58,220,67,'#1b303e','#4b6877',5);
    rect(c,563,58,4,67,confirmed?green:amber);
    text(c,title,576,74,'#a7c3d0',13); text(c,'P-42',576,101,'#f3e1c7',20);
    text(c,row,647,101,pale,15);
    circle(c,764,73,5,confirmed?green:'#526675',edge,1);
    if(confirmed)path(c,[[760,72],[763,75],[769,68]],null,'#132934',1.5,false);
  }
  function bracket(c,x,y){
    const w=40,h=24;
    for(const ix of [-1,1])for(const iy of [-1,1]){
      const a=x+ix*w,b=y+iy*h;
      path(c,[[a-ix*10,b],[a,b],[a,b-iy*8]],null,amber,2.2,false);
    }
  }
  function scanner(c,active){
    rect(c,611,185,7,109,steel,edge,1);
    rect(c,576,184,41,7,metal(c,184,7),edge,2);
    rect(c,569,191,24,13,'#365062',steel,2);
    rect(c,573,202,15,3,active?green:amber);
    if(active){
      path(c,[[573,205],[588,205],[616,257],[549,257]],'#a0e6dc28',null);
      line(c,550,258,615,258,'#9bd8d1',2);
    }
  }
  function trolley(c,x,roll){
    rect(c,x-53,beltY,106,9,metal(c,beltY,9,'#b7c8ca','#718993'),edge,2);
    path(c,[[x-37,304],[x+27,330],[x+40,330],[x-24,304]],'#718997',edge,1);
    path(c,[[x+36,304],[x-31,330],[x-42,330],[x+24,304]],'#627e8d',edge,1);
    rect(c,x-45,330,87,6,steel,edge,1);
    for(const dx of [-31,30]){rect(c,x+dx-3,336,6,9,steel);wheel(c,x+dx,350,10,roll)}
    line(c,x+48,beltY+3,x+48,258,steel,3);
    line(c,x+48,258,x+38,258,steel,3);
  }
  studioDraw[7]=function(c,step,t){
    rack(c);
    let x=loadX,y=loadY;
    if(step===0){
      x=mix(entryX,loadX,phase(t,.4,.94));y=mix(beltY,loadY,phase(t,.02,.38));
    }else if(step===2){
      x=mix(loadX,entryX,phase(t,.20,.58));y=mix(loadY,beltY,phase(t,.60,.97));
    }else if(step===3){
      x=mix(entryX,655,e(t));y=beltY;
    }else if(step===4){
      x=mix(655,775,phase(t,.04,.58))+42*phase(t,.69,1);y=beltY;
    }
    conveyor(c,step>=3?x/5:0);
    if(step===0||step===2)fork(c,x,y);
    if(step>=3)scanner(c,step===3&&x>542&&x<613);
    if(step===4)trolley(c,775+42*phase(t,.69,1),phase(t,.69,1)*4.2);
    carton(c,x,y,'P-42',true);
    const confirmed=step===3?x>612:step===4?t>.66:t>.82;
    workTicket(c,step,confirmed);
    if(step===0){
      part(c,"Lift forks",539,147,512,y+2);
      part(c,"Bin B03",213,60,loadX,loadY+11);
    }else if(step===1){
      const target=mix(118,loadX,phase(t,.08,.81));
      bracket(c,target,loadY-20);
      part(c,"Locate bin",148,53,target,loadY-46);
    }else if(step===2){
      if(t<.22)bracket(c,loadX,loadY-20);
      part(c,"P-42 carton",244,57,x,y-40);
    }else if(step===3){
      part(c,"Scanner",446,129,580,202);
      part(c,"Rollers",744,166,680,beltY+4);
    }else{
      part(c,"Transfer cart",554,163,x+22,beltY+7);
    }
  };
})();
