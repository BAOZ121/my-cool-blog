'use strict';

function createDepthRenderer(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!gl) return null;
  const highp=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision>0;
  const precision=highp?'precision highp float;':'precision mediump float;';
  const projection=`
    // Orthographic projection along the overhead light, with height as linear depth.
    vec3 lightSpace(vec3 p){
      return vec3((p.xz+p.y*vec2(.50,-.38)-vec2(1.,-.7))/vec2(20.,14.)+.5,(12.-p.y)/24.);
    }`;
  const vertex=precision+projection+`
    attribute vec3 position, normal, material;
    uniform vec3 center, right, up, eye;
    uniform vec2 scale, offset;
    varying vec3 tint, surface, world, sun;
    void main(){
      vec3 p=position-center;
      gl_Position=vec4(vec2(dot(p,right),dot(p,up))*scale+offset,-dot(p,eye)/30.,1.);
      tint=material; surface=normal; world=position; sun=lightSpace(position);
    }`;
  const fragment=precision+`
    varying vec3 tint, surface, world, sun;
    uniform vec3 eye;
    uniform sampler2D depthMap;
    uniform float texel, layer;
    float coverage(float cosine, float spread) {
      if(texel==0. || min(sun.x,sun.y)<.001 || max(sun.x,sun.y)>.999) return 0.;
      float bias=.00014 + texel*min(6.,1.55*(1.-cosine)/max(cosine,.12)+.72);
      float shade=0.;
      // Distant casters have softer edges. Near surfaces retain a crisp contact line.
      float dz=sun.z-dot(texture2D(depthMap,sun.xy).rg,vec2(1.,1./255.));
      spread+=smoothstep(.005,.107,dz)*1.45;
      for(int i=-1;i<=1;i++){
        for(int j=-1;j<=1;j++){
          vec2 uv=sun.xy+vec2(float(i),float(j))*texel*spread;
          vec2 depth=texture2D(depthMap,uv).rg;
          float delta=sun.z-dot(depth,vec2(1.,1./255.));
          shade+=smoothstep(bias,bias+texel*1.5,delta);
        }
      }
      return shade/9.;
    }
    void main(){
      if(layer>1.5){
        float shade=coverage(.85,1.75)*smoothstep(.04,.24,eye.y);
        gl_FragColor=vec4(.012,.028,.043,.42*shade);
        return;
      }
      vec3 n=normalize(surface);
      if(dot(n,eye)<0.) n=-n;
      vec3 key=normalize(vec3(-.50,1.,.38));
      float ndl=max(dot(n,key),0.);
      // When examining the underside, light it from the open side of the cutaway.
      float inspection=smoothstep(.01,.80,-eye.y);
      vec3 lamp=normalize(vec3(-.36,-.95,.52));
      float shade=coverage(ndl,1.)*(1.-inspection);
      float diffuse=ndl*(1.-.84*shade);
      float fill=max(dot(n,normalize(vec3(.64,.42,-.7))),0.);
      float sky=.5+.5*n.y;
      vec3 ambient=mix(vec3(.29,.31,.34),vec3(.62,.69,.75),sky);
      vec3 light=ambient*(1.-.103*shade)+diffuse*vec3(.60,.56,.51)+fill*vec3(.14,.16,.18);
      light+=inspection*(.29+.62*max(0.,dot(n,lamp)));
      light+=.115*(1.-smoothstep(.0,.45,eye.y))*max(0.,dot(n,eye));
      if(layer>.5){
        // Matte epoxy floor with fine aggregate and a cooler edge away from the work lights.
        float grain=fract(52.982*fract(dot(floor(world.xz*120.),vec2(.06711,.00584))));
        float centerLight=1.03-.13*dot(world.xz/vec2(8.,5.),world.xz/vec2(8.,5.));
        gl_FragColor=vec4(tint*light*centerLight*(.91+.038*grain),1.);
        return;
      }
      float value=max(max(tint.r,tint.g),tint.b);
      float chroma=value-min(min(tint.r,tint.g),tint.b);
      float steel=smoothstep(.31,.68,value)*(1.-smoothstep(.15,.30,chroma));
      float paint=1.-smoothstep(.010,.045,distance(tint,vec3(.271,.553,.569)));
      float glass=1.-smoothstep(.008,.022,distance(tint,vec3(.145,.294,.380)));
      float sheen=mix(.28,.95,steel)+.42*paint+.54*glass;
      // Window strip and ceiling-light reflections sweep across round, machined surfaces.
      vec3 R=reflect(-eye,n);
      float band=R.y+.16*R.x;
      float strip=1.-smoothstep(.012,.14,abs(band-.56));
      float skybox=smoothstep(-.20,.44,band)-.74*smoothstep(.49,.98,band);
      float facing=clamp(dot(n,eye),0.,1.);
      float rim=pow(1.-facing,3.)*(.055+.095*sky);
      float highlight=pow(max(0.,dot(R,key)),36.)*.46;
      highlight+=inspection*pow(max(0.,dot(R,lamp)),25.)*.29;
      float reflected=(.18*strip+.08*skybox+highlight)*sheen*(1.-shade*.72);
      // Subtle rolled finish, fixed in object space so orbiting does not cause sparkle.
      float grain=fract(52.982*fract(dot(floor(world*vec3(37.,86.,212.)),vec3(.06711,.00584,.029))));
      float brushed=(grain-.5)*.036*steel;
      vec3 rgb=tint*light*(1.-.10*steel+brushed)+vec3(.85,.94,1.)*(reflected+rim);
      rgb+=vec3(.085,.154,.177)*(paint+glass)*pow(1.-facing,1.6);
      // Luminous diffusers and daylight panes on the rear wall.
      if(distance(tint,vec3(.9255,.9608,1.))<.005)rgb=tint;
      if(distance(tint,vec3(.6,.7804,.8627))<.006 || distance(tint,vec3(.7333,.8627,.9176))<.006)
        rgb=tint*(.76+.21*smoothstep(2.77,3.76,world.y));
      vec3 bright=max(rgb-.80,0.);
      rgb=min(rgb,vec3(.80))+.2*bright/(.2+bright);
      gl_FragColor=vec4(rgb,1.);
    }`;
  function program(vs,fs) {
    const p=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);gl.deleteShader(s);
    }
    ['position','normal','material'].forEach((name,i)=>gl.bindAttribLocation(p,i,name));
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  const surfaceProgram=program(vertex,fragment);
  // Pack depth into two channels so contact shadows also work on WebGL 1 without extensions.
  const depthProgram=program(precision+projection+`
      attribute vec3 position;
      void main(){ gl_Position=vec4(lightSpace(position)*2.-1.,1.); }`,precision+`
      void main(){
        float d=gl_FragCoord.z;
        float lo=fract(d*255.);
        gl_FragColor=vec4(d-lo/255.,lo,0.,1.);
      }`);
  const size=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
    canvas.clientWidth<560?1024:2048);
  const tex=gl.createTexture(),target=gl.createFramebuffer(),depth=gl.createRenderbuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);
  gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
  const shadows=highp && gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.bindRenderbuffer(gl.RENDERBUFFER,null);
  if(!shadows)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  const uniforms=Object.fromEntries(['center','right','up','eye','scale','offset','layer','texel'].map(n=>[n,gl.getUniformLocation(surfaceProgram,n)]));
  const buffers=new WeakMap();
  let casters=[],castVersions=[];
  function drawMesh(geometry,depthOnly=false) {
    if(!geometry.length)return;
    let record=buffers.get(geometry);
    if(!record){record={buffer:gl.createBuffer(),version:-1};buffers.set(geometry,record);}
    gl.bindBuffer(gl.ARRAY_BUFFER,record.buffer);
    if(record.version!==geometry.version){
      gl.bufferData(gl.ARRAY_BUFFER,geometry.data.subarray(0,geometry.length),gl.DYNAMIC_DRAW);
      record.version=geometry.version;
    }
    for(let i=0;i<(depthOnly?1:3);i++){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i);
    }
    gl.drawArrays(gl.TRIANGLES,0,geometry.length/9);
  }
  const receiver=new StudioGeometry();
  let receiverHeight;
  return (meshes,v) => {
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    if(shadows && (meshes.length!==casters.length || meshes.some((g,i)=>g!==casters[i]||g.version!==castVersions[i]))){
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,size,size);
      gl.disable(gl.DITHER);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(depthProgram);
      gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);
      for(const g of meshes)drawMesh(g,true);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,tex);gl.enable(gl.DITHER);
      casters=meshes;castVersions=meshes.map(g=>g.version);
    }
    gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(surfaceProgram);
    for(const n of ['center','right','up','eye'])gl.uniform3fv(uniforms[n],v[n]);
    gl.uniform2fv(uniforms.scale,v.scale);gl.uniform2fv(uniforms.offset,v.offset);
    gl.uniform1f(uniforms.texel,shadows?1/size:0);
    if(v.floor){
      gl.uniform1f(uniforms.layer,1);drawMesh(v.floor);
    }else if(shadows && v.base!=null && v.eye[1]>.04){
      if(receiverHeight!==v.base){
        receiverHeight=v.base;receiver.reset();
        receiver.mesh([[-12,v.base,-9],[12,v.base,-9],[12,v.base,9],[-12,v.base,9]],[[0,1,2,3]],'#ffffff');
      }
      gl.uniform1f(uniforms.layer,2);gl.depthMask(false);drawMesh(receiver);gl.depthMask(true);
    }
    gl.uniform1f(uniforms.layer,0);
    for(const g of meshes)drawMesh(g);
  };
}

// Use the same geometry and orbit controls when WebGL is unavailable.
function createPainterRenderer(canvas) {
  const ctx=canvas.getContext('2d');
  if(!ctx) return null;
  return (meshes,v) => {
    const w=canvas.width/2,h=canvas.height/2, faces=[];
    const ox=w*(1+v.offset[0])-w*v.scale[0]*modelMath.dot(v.center,v.right);
    const oy=h*(1-v.offset[1])+h*v.scale[1]*modelMath.dot(v.center,v.up);
    const screenDot=(data,i,axis)=>data[i]*axis[0]+data[i+1]*axis[1]+data[i+2]*axis[2];
    ctx.clearRect(0,0,2*w,2*h);
    for(const g of (v.floor ? [v.floor,...meshes] : meshes)) {
     const data=g.data;
     for(let i=0;i<g.length;i+=27) {
      const facing=screenDot(data,i+3,v.eye)>=0?1:-1;
      const nx=data[i+3]*facing,ny=data[i+4]*facing,nz=data[i+5]*facing;
      const light=.565+.135*ny+.47*Math.max(0,-.42*nx+.77*ny+.48*nz)+.13*Math.max(0,.73*nx+.26*ny-.63*nz);
      const rgb=[6,7,8].map(j=>Math.round(255*Math.min(1,data[i+j]*light)));
      const depth=(screenDot(data,i,v.eye)+screenDot(data,i+9,v.eye)+screenDot(data,i+18,v.eye))/3;
      faces.push({data,i,depth,color:'rgb('+rgb.join(',')+')'});
    }
    }
    faces.sort((a,b)=>a.depth-b.depth);ctx.lineWidth=.5;
    for(const {data,i,color} of faces) {
      ctx.fillStyle=color;ctx.strokeStyle=color;ctx.beginPath();
      for(let j=0;j<3;j++) {
        const k=i+j*9,x=ox+w*v.scale[0]*screenDot(data,k,v.right),y=oy-h*v.scale[1]*screenDot(data,k,v.up);
        if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y);
      }
      ctx.closePath();ctx.fill();ctx.stroke();
    }
  };
}

function createOrbitViewer(canvas, changedView, {workshop = true, onProject} = {}) {
  const geometry=new StudioGeometry(), bounds=new Map(), pointers=new Map();
  const fixed=new StudioGeometry(),wall=new StudioGeometry(),ground=new StudioGeometry();
  let builtStation=-1, focused=-1, previousView=null;
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const angles={
    iso:[-.48,.50], front:[0,0], back:[Math.PI,0], left:[-Math.PI/2,0], right:[Math.PI/2,0],
    top:[0,Math.PI/2], bottom:[0,-Math.PI/2]
  };
  let yaw=angles.iso[0], pitch=workshop ? angles.iso[1] : .29, zoom=1, offset=[0,0], viewName='iso', lastKey='',lastTime=-1;
  let current=null, draw=createDepthRenderer(canvas) || createPainterRenderer(canvas);
  function render(force=false) {
    if(!current||!draw||!canvas.clientWidth||!canvas.clientHeight)return;
    const {station,step,t}=current,key=(workshop?'shop':'part')+'/'+station+'/'+step;
    const cell=workshopStations[station], build=workshop?cell.moving:studioModels[station];
    if(workshop && builtStation!==station){
      fixed.reset();wall.reset();ground.reset();
      workshopFloor(ground,station);workshopWall(wall,station);
      workshopBuilding(fixed,station);workshopServicePoint(fixed,station);cell.fixed(fixed);
      if(previousView){leaveEquipment(); if(!canvas.inert)changedView(viewName,zoom);}
      builtStation=station;
    }
    if(!workshop && !bounds.has(key)) {
      const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
      for(const phase of [0,.5,1]) {
        geometry.reset();build(geometry,step,phase);
        for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],geometry.min[i]);hi[i]=Math.max(hi[i],geometry.max[i]);}
      }
      bounds.set(key,{center:lo.map((a,i)=>(a+hi[i])/2),half:lo.map((a,i)=>(hi[i]-a)/2)});
    }
    if(force||lastKey!==key||lastTime!==t){geometry.reset();build(geometry,step,t);lastKey=key;lastTime=t;}
    const selection=workshop && cell.items[focused];
    const fullShop={center:[0,2.07,0],half:[8.15,2.22,4.92]};
    const {center,half}=workshop ? fullShop : bounds.get(key);
    const pivot=selection ? geometry.anchors[focused] || selection.at : center;
    const right=[Math.cos(yaw),0,-Math.sin(yaw)],eye=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
    const up=modelMath.cross(eye,right);
    const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/h;
    const dpr=Math.min(2,Math.max(1.5,devicePixelRatio||1),Math.sqrt(3500000/(w*h)));
    const span=(axis)=>Math.abs(axis[0])*half[0]+Math.abs(axis[1])*half[1]+Math.abs(axis[2])*half[2];
    const halfHeight=(selection ? Math.max(2.08,2.86/aspect) : 1.07*Math.max(span(up),span(right)/aspect,.85))/zoom;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
    const floor=workshop && pitch>=0 ? ground : null;
    const meshes=workshop ? [fixed,geometry] : [geometry];
    if(workshop && wall.length && eye[2]>.2 && eye[1]>-.02)meshes.unshift(wall);
    draw(meshes,{center:pivot,eye,right,up,scale:[1/(halfHeight*aspect),1/halfHeight],offset,floor,base:workshop?null:center[1]-half[1]-.012});
    if(onProject){
      const project=point=>{
        const relative=modelMath.sub(point,pivot);
        return {
          x:w*(1+offset[0])*.5+h*modelMath.dot(relative,right)/(2*halfHeight),
          y:h*(1-offset[1])*.5-h*modelMath.dot(relative,up)/(2*halfHeight)
        };
      };
      onProject(station,step,focused,w,h,cell.items.map((item,i)=>project(geometry.anchors[i] || item.at)),
        cell.items.map(item=>project(item.at)));
    }
  }
  function leaveEquipment(){
    if(previousView) ({yaw,pitch,zoom,offset,viewName}=previousView);
    previousView=null;
    focused=-1;
  }
  function refresh() {changedView(viewName,zoom); render();}
  function rotate(dx,dy) {
    yaw-=dx; pitch=clamp(pitch+dy,-Math.PI/2,Math.PI/2);viewName='custom';
  }
  function shift(dx,dy) {
    offset=[clamp(offset[0]+2*dx/canvas.clientWidth,-2,2),clamp(offset[1]-2*dy/canvas.clientHeight,-2,2)];
  }
  function magnify(factor){zoom=clamp(zoom*factor,.55,4.5);refresh();}
  function preset(name,reset=false) {
    if(!angles[name])return;
    [yaw,pitch]=angles[name];if(name==='iso'&&!workshop)pitch=.29;viewName=name;offset=[0,0];if(reset){zoom=1;focused=-1;previousView=null;}refresh();
  }
  canvas.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-180,180)*.002));},{passive:false});
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.button!==1&&e.button!==2)return;
    e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.shiftKey||e.button!==0});
  });
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointermove',e=>{
    const old=pointers.get(e.pointerId);if(!old)return;
    const dx=e.clientX-old.x,dy=e.clientY-old.y;
    const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)?.[1];
    if(other) {
      const before=Math.hypot(old.x-other.x,old.y-other.y),after=Math.hypot(e.clientX-other.x,e.clientY-other.y);
      if(before>3 && after>3)zoom=clamp(zoom*after/before,.55,4.5);
      shift(dx/2,dy/2);
    }else if(old.pan) shift(dx,dy);
    else rotate(dx*2*Math.PI/canvas.clientWidth,dy*Math.PI/canvas.clientHeight);
    old.x=e.clientX;old.y=e.clientY;refresh();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>pointers.delete(e.pointerId));
  canvas.addEventListener('keydown',e=>{
    const n=Math.PI/12;
    if(e.key==='ArrowLeft')rotate(n,0);else if(e.key==='ArrowRight')rotate(-n,0);
    else if(e.key==='ArrowUp')rotate(0,n);else if(e.key==='ArrowDown')rotate(0,-n);
    else if(e.key==='+'||e.key==='=')magnify(1.25);else if(e.key==='-')magnify(.8);
    else if(e.key==='0')preset('iso',true);else return;
    e.preventDefault();refresh();
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null;});
  canvas.addEventListener('webglcontextrestored',()=>{draw=createDepthRenderer(canvas);render(true);});
  return {
    set(station,step,t){current={station,step,t};render();},
    get view(){return viewName;},
    get zoom(){return zoom;},
    focus(index){
      if(index<0)leaveEquipment();
      else if(index!==focused){
        if(focused<0)previousView={yaw,pitch,zoom,offset,viewName};
        focused=index;zoom=1;offset=[0,0];viewName='iso';[yaw,pitch]=angles.iso;
      }
      refresh();
    },
    magnify,preset,
    get available(){return !!draw;}
  };
}
