'use strict';

const studioModels = [];

const modelMath = {
  dot: (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2],
  cross: (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]],
  sub: (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  unit(v) { const n = Math.hypot(...v) || 1; return v.map(x=>x/n); }
};

// Each vertex has a position, a world-space normal and a material colour.
// The same triangle buffer is consumed by both the depth-buffer and software renderers.
class StudioGeometry {
  constructor() {
    this.data = new Float32Array(9 * 4096);
    this.colors = new Map();
    this.version = 0;
    this.reset();
  }
  reset() {
    this.length = 0; this.matrix = null; this.version++;
    // Animated machines can supply their actual world-space camera targets for this frame.
    this.anchors = [];
    this.min = [Infinity,Infinity,Infinity]; this.max = [-Infinity,-Infinity,-Infinity];
  }
  color(value) {
    if (this.colors.has(value)) return this.colors.get(value);
    let hex = (value || '#91a9b4').slice(1);
    if (hex.length === 3) hex = [...hex].map(n=>n+n).join('');
    const rgb = [0,2,4].map(k=>parseInt(hex.slice(k,k+2),16)/255);
    this.colors.set(value,rgb); return rgb;
  }
  point(p) {
    const m = this.matrix;
    if (!m) return p;
    const [x,y,z]=p;
    return [m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]];
  }
  group(callback, options={}) {
    const {x=0,y=0,z=0,rx=0,ry=0,rz=0,scale=1} = options;
    const a=Math.cos(rx), b=Math.sin(rx), c=Math.cos(ry), d=Math.sin(ry), e=Math.cos(rz), f=Math.sin(rz);
    const [sx,sy,sz] = Array.isArray(scale) ? scale : [scale,scale,scale];
    let local = [e*c*sx,(e*d*b-f*a)*sy,(e*d*a+f*b)*sz,x,
                 f*c*sx,(f*d*b+e*a)*sy,(f*d*a-e*b)*sz,y,
                 -d*sx,c*b*sy,c*a*sz,z];
    const old=this.matrix;
    if (old) {
      const combined=new Array(12);
      for (let i=0;i<12;i+=4) for(let j=0;j<4;j++)
        combined[i+j]=old[i]*local[j]+old[i+1]*local[4+j]+old[i+2]*local[8+j]+(j===3?old[i+3]:0);
      local=combined;
    }
    this.matrix=local;
    try { callback(this); } finally { this.matrix=old; }
  }
  triangle(a,b,c,color,na,nb,nc) {
    if (!na) {
      const abx=b[0]-a[0], aby=b[1]-a[1], abz=b[2]-a[2], acx=c[0]-a[0], acy=c[1]-a[1], acz=c[2]-a[2];
      let nx=aby*acz-abz*acy, ny=abz*acx-abx*acz, nz=abx*acy-aby*acx;
      const len=Math.hypot(nx,ny,nz); if(len<1e-10) return;
      nx/=len; ny/=len; nz/=len;
      na=nb=nc=[nx,ny,nz];
    }
    if(this.length+27>this.data.length) {
      const grown=new Float32Array(this.data.length*2); grown.set(this.data);this.data=grown;
    }
    const out=this.data;
    this.vertex(out,a,na,color);this.vertex(out,b,nb,color);this.vertex(out,c,nc,color);
  }
  vertex(out,p,n,color) {
    const k=this.length;
    for(let j=0;j<3;j++) {
      const x=p[j];out[k+j]=x;
      if(x<this.min[j])this.min[j]=x;
      if(x>this.max[j])this.max[j]=x;
    }
    out[k+3]=n[0];out[k+4]=n[1];out[k+5]=n[2];
    out[k+6]=color[0];out[k+7]=color[1];out[k+8]=color[2];
    this.length=k+9;
  }
  mesh(vertices,faces,color) {
    const points=this.matrix ? vertices.map(p=>this.point(p)) : vertices;
    const rgb=this.color(color);
    for(const face of faces) for(let j=1;j<face.length-1;j++) this.triangle(points[face[0]],points[face[j]],points[face[j+1]],rgb);
  }
  // A structured grid keeps highlights continuous across adjacent body sections.
  // Panels may use a different colour per strip, e.g. at the leading edge of a spray pass.
  loft(sections,color) {
    if(sections.length<2 || sections[0].length<2)return;
    const grid=this.matrix?sections.map(row=>row.map(p=>this.point(p))):sections;
    const last=grid.length-1,edge=grid[0].length-1;
    const {sub,cross,unit}=modelMath;
    function tangent(a,b,c){
      if(a===b)return sub(c,b);
      if(b===c)return sub(b,a);
      const u=unit(sub(b,a)),v=unit(sub(c,b));
      return [u[0]+v[0],u[1]+v[1],u[2]+v[2]];
    }
    const normals=grid.map((row,i)=>row.map((p,j)=>{
      const u=tangent(grid[Math.max(0,i-1)][j],p,grid[Math.min(last,i+1)][j]);
      const v=tangent(row[Math.max(0,j-1)],p,row[Math.min(edge,j+1)]);
      return unit(cross(u,v));
    }));
    for(let i=0;i<last;i++){
      const a=grid[i],b=grid[i+1],n=normals[i],m=normals[i+1];
      const rgb=this.color(typeof color==='function'?color(i):color);
      for(let j=0;j<edge;j++){
        this.triangle(a[j],b[j],b[j+1],rgb,n[j],m[j],m[j+1]);
        this.triangle(a[j],b[j+1],a[j+1],rgb,n[j],m[j+1],n[j+1]);
      }
    }
  }
  box(x,y,z,w,h,d,color) {
    const thickness=Math.min(w,h,d);
    // Break the edges on castings and housings, leaving flat sheet and trim alone.
    if(thickness>=.115 && Math.max(w,h,d)>.28 && w<12) {
      this.chamferBox(x,y,z,w,h,d,Math.min(.024,thickness*.105),color);
      return;
    }
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,n=z-d/2,f=z+d/2;
    this.mesh([[l,b,n],[r,b,n],[r,t,n],[l,t,n],[l,b,f],[r,b,f],[r,t,f],[l,t,f]],
      [[3,2,1,0],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]],color);
  }
  chamferBox(x,y,z,w,h,d,r,color) {
    const points=[];
    for(let i=0;i<8;i++){
      const sx=i&1?1:-1,sy=i&2?1:-1,sz=i&4?1:-1;
      const a=x+sx*(w*.5-r),b=y+sy*(h*.5-r),c=z+sz*(d*.5-r);
      points.push([a+sx*r,b,c],[a,b+sy*r,c],[a,b,c+sz*r]);
    }
    this.mesh(points,StudioGeometry.chamfers,color);
  }
  cylinder(a,b,outer,inner,color,segments=16) {
    const axis=modelMath.sub(b,a);
    if(Math.hypot(...axis)<1e-6 || outer<=0) return;
    const n=modelMath.unit(axis);
    const u=modelMath.unit(modelMath.cross(n,Math.abs(n[1])>.85 ? [1,0,0] : [0,1,0]));
    const v=modelMath.cross(n,u),rgb=this.color(color);
    const dirs=StudioGeometry.directions(segments),A=[],B=[],C=[],D=[],N=[];
    const axisWorld=modelMath.unit(modelMath.sub(this.point(b),this.point(a)));
    const point=(end,rad,r)=>this.point([end[0]+r*rad[0],end[1]+r*rad[1],end[2]+r*rad[2]]);
    for(const [cs,sn] of dirs){
      const rad=[cs*u[0]+sn*v[0],cs*u[1]+sn*v[1],cs*u[2]+sn*v[2]];
      A.push(point(a,rad,outer)); B.push(point(b,rad,outer));
      if(inner>0){C.push(point(a,rad,inner));D.push(point(b,rad,inner));}
      if(segments>8){
        // A transformed tangent and axis give a correct normal even on elliptical rollers.
        if(this.matrix){
          const tangent=[cs*v[0]-sn*u[0],cs*v[1]-sn*u[1],cs*v[2]-sn*u[2]];
          const m=this.matrix,[x,y,z]=tangent;
          N.push(modelMath.unit(modelMath.cross([m[0]*x+m[1]*y+m[2]*z,m[4]*x+m[5]*y+m[6]*z,m[8]*x+m[9]*y+m[10]*z],axisWorld)));
        }else N.push(rad);
      }
    }
    // Independent end faces keep the lip sharp. Hex bolts retain their flats.
    for(let i=0;i<segments;i++){
      const j=(i+1)%segments;
      this.triangle(A[i],A[j],B[j],rgb,N[i],N[j],N[j]);
      this.triangle(A[i],B[j],B[i],rgb,N[i],N[j],N[i]);
      if(inner>0){
        this.triangle(C[j],C[i],D[i],rgb,N[j],N[i],N[i]);
        this.triangle(C[j],D[i],D[j],rgb,N[j],N[i],N[j]);
        this.triangle(A[i],C[i],C[j],rgb);this.triangle(A[i],C[j],A[j],rgb);
        this.triangle(B[i],B[j],D[j],rgb);this.triangle(B[i],D[j],D[i],rgb);
      }else if(i>0 && j!==0){
        this.triangle(A[0],A[j],A[i],rgb);this.triangle(B[0],B[i],B[j],rgb);
      }
    }
  }
  rod(a,b,radius,color,segments=14) { this.cylinder(a,b,radius,0,color,segments); }
  tube(points,radius,color,segments=10) {
    for(let i=1;i<points.length;i++) this.rod(points[i-1],points[i],radius,color,segments);
  }
  ring(center,axis,outer,inner,length,color,segments=36) {
    const k={x:0,y:1,z:2}[axis],a=center.slice(),b=center.slice();
    a[k]-=length/2; b[k]+=length/2; this.cylinder(a,b,outer,inner,color,segments);
  }
  static directions(count) {
    if(!this.angles.has(count)) this.angles.set(count,Array.from({length:count},(_,i)=>{
      const a=2*Math.PI*i/count; return [Math.cos(a),Math.sin(a)];
    }));
    return this.angles.get(count);
  }
}
StudioGeometry.angles = new Map();

// Each corner contributes three vertices, one on each adjacent face.
StudioGeometry.chamfers = (() => {
  const faces=[];
  for(let i=0;i<8;i++){
    const k=3*i;
    faces.push([k,k+1,k+2]);
    for(let axis=0;axis<3;axis++){
      const a=(axis+1)%3,b=(axis+2)%3;
      if(!(i&(1<<axis))){
        const next=3*(i+(1<<axis));
        faces.push([k+a,k+b,next+b,next+a]);
      }
      if(!(i&(1<<a|1<<b))){
        const x=k+axis,y=3*(1<<a),z=3*(1<<b);
        faces.push([x,x+y,x+y+z,x+z]);
      }
    }
  }
  return faces;
})();
