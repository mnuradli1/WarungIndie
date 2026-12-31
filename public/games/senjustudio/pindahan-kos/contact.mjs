// 1 unit is a painted floor unit. The two people occupy discs. The sofa occupies
// an oriented 116 x 38 core with an 11-unit upholstered rim (138 x 60 overall).
export const ARM=81, RADIUS=17
const {min,max,abs,hypot,cos,sin}=Math
const eps=.0001
const clamp=(x,a,b)=>min(b,max(a,x))
const sign=x=>x<0?-1:1

function person(x,y,rect,pad){
 const xx=clamp(x,rect.x0,rect.x1),yy=clamp(y,rect.y0,rect.y1)
 const vx=x-xx,vy=y-yy,ds=vx*vx+vy*vy
 if(ds>(RADIUS+pad)**2)return
 if(ds>1e-14){
   const dist=Math.sqrt(ds)
   return {x:xx,y:yy,nx:vx/dist,ny:vy/dist,depth:RADIUS-dist}
 }
 // Defensive fallback for a start on a wall or a custom level.
 const d=min(x-rect.x0,rect.x1-x,y-rect.y0,rect.y1-y)
 const nx=d===x-rect.x0?-1:d===rect.x1-x?1:0
 const ny=nx?0:d===y-rect.y0?-1:1
 return {x:x+d*nx,y:y+d*ny,nx,ny,depth:RADIUS+d}
}
function body(x,y,u,v,b,pad,shape){
 const L=shape?.l??58,D=shape?.d??19,rim=shape?.rim??11
 const hx=(b.x1-b.x0)*.5,hy=(b.y1-b.y0)*.5,bx=b.x0+hx,by=b.y0+hy
 const dx=x-bx,dy=y-by,au=abs(u),av=abs(v)
 const ex=L*au+D*av,ey=L*av+D*au
 const px=ex+hx+rim-abs(dx),py=ey+hy+rim-abs(dy)
 if(px< -pad||py< -pad)return
 const du=dx*u+dy*v,dv=dy*u-dx*v
 const pu=L+hx*au+hy*av+rim-abs(du),pv=D+hx*av+hy*au+rim-abs(dv)
 let depth=min(px,py,pu,pv)
 if(depth< -pad)return
 // A separating axis through the closest vertices handles the round corners,
 // in addition to the four ordinary rectangle axes.
 if(depth<rim){
   for(const i of [-1,1])for(const j of [-1,1]){
     const ax=i*hx-dx,ay=j*hy-dy
     const a=ax*u+ay*v,h=ay*u-ax*v
     if(abs(a)<L||abs(h)<D)continue
     const sx=sign(a)*L,sy=sign(h)*D
     const ox=u*sx-v*sy-ax,oy=v*sx+u*sy-ay
     if(ox*i< -eps||oy*j< -eps)continue
     const dist=hypot(ox,oy)
     if(dist>rim+pad)return
     if(dist>eps&&rim-dist<depth)return {x:bx+i*hx,y:by+j*hy,nx:ox/dist,ny:oy/dist,depth:rim-dist}
   }
 }
 let nx,ny,tx,ty
 if(depth===px||depth===py){
   nx=depth===px?sign(dx):0;ny=nx?0:sign(dy)
   const dir=nx*u+ny*v,normal=ny*u-nx*v
   // When an entire side is flush, place its impulse at the midpoint of
   // the overlapping interval instead of arbitrarily spinning from a vertex.
   const sx=abs(dir)<.002?0:-sign(dir)*L,sy=abs(normal)<.002?0:-sign(normal)*D
   tx=nx?bx+hx*nx:clamp(x+sx*u-sy*v,b.x0,b.x1)
   ty=ny?by+hy*ny:clamp(y+sx*v+sy*u,b.y0,b.y1)
 }else{
   nx=depth===pu?u*sign(du):-v*sign(dv)
   ny=depth===pu?v*sign(du):u*sign(dv)
   tx=abs(nx)<eps?clamp(x,b.x0,b.x1):bx+sign(nx)*hx
   ty=abs(ny)<eps?clamp(y,b.y0,b.y1):by+sign(ny)*hy
 }
 return {x:tx,y:ty,nx,ny,depth}
}

// The contact normal points into free space. Use the same query for cues,
// actual impulses and the near-miss detector.
export function deepest(g,solids,pad=0,exclude=null,opposing=null){
 const {x,y}=g,u=cos(g.a),v=sin(g.a)
 const arm=g.arm??ARM,rx=arm*u,ry=arm*v
 // The wardrobe door is a second rounded plank hinged to one face.
 // Evaluate its transform again after every impulse, including rotation.
 const wing=g.wing
 let X,Y,U,V
 let reach=max(99,arm+RADIUS+1)
 if(wing){
   U=cos(g.a+g.open);V=sin(g.a+g.open)
   X=x+wing.hinge*u-wing.offset*v+wing.l*U
   Y=y+wing.hinge*v+wing.offset*u+wing.l*V
   // A fully swung leaf can project past both carriers. Include the exact
   // two axis extents, plus the rounded rim, in the broad phase.
   reach=max(reach,abs(X-x)+wing.l*abs(U)+wing.d*abs(V)+wing.rim+1,
                   abs(Y-y)+wing.l*abs(V)+wing.d*abs(U)+wing.rim+1)
 }
 reach+=pad
 let result,depth=-pad
 for(const b of solids){
   if(b===exclude||x+reach<b.x0||x-reach>b.x1||y+reach<b.y0||y-reach>b.y1)continue
   const one=person(x-rx,y-ry,b,pad),two=person(x+rx,y+ry,b,pad),sofa=body(x,y,u,v,b,pad,g.shape)
   let contact=sofa,owner=0
   if(wing){
     const door=body(X,Y,U,V,b,pad,wing)
     if(door&&(!contact||door.depth>contact.depth)){door.wing=true;contact=door}
   }
   if(one&&(!contact||one.depth>contact.depth)){contact=one;owner=-1}
   if(two&&(!contact||two.depth>contact.depth)){contact=two;owner=1}
   if(!contact||contact.depth<depth)continue
   if(opposing&&contact.nx*opposing.nx+contact.ny*opposing.ny>=-.55)continue
   const along=(contact.x-x)*u+(contact.y-y)*v
   result=contact
   result.side=owner||sign(along)
   result.wall=b
   result.kind=b.size?'cloth':b.jamb?'jamb':'wall'
   result.lever=(contact.x-x)*contact.ny-(contact.y-y)*contact.nx
   depth=result.depth
 }
 return result
}
export function resolve(g,solids,driveX,driveY,driveW){
 const inertia=(g.inertia??3200)+abs(g.load)*440
 let hardest
 for(let pass=0;pass<24;pass++){
   const c=deepest(g,solids)
   if(!c)break
   const {nx,ny,lever}=c
   const k=1/(1+lever*lever/inertia)
   const speed=max(0,-(g.vx*nx+g.vy*ny+g.w*lever))
   const intent=max(0,-(driveX*nx+driveY*ny+driveW*lever))
   const tangent=(g.vy*nx-g.vx*ny)+g.w*((c.x-g.x)*nx+(c.y-g.y)*ny)
   if(!hardest||max(speed,intent*.05)>max(hardest.speed,hardest.intent*.05)){
     hardest=c;hardest.speed=speed;hardest.intent=intent;hardest.slip=abs(tangent)
   }
   const push=(c.depth+.002)*k
   g.x+=nx*push;g.y+=ny*push;g.a+=lever*push/inertia
   // Low restitution only on a fresh hard contact. Friction is bounded by
   // normal impulse, so steering parallel or pulling away releases immediately.
   const impulse=speed*k*(c.kind!=='cloth'&&speed>72&&pass===0?1.065:1)
   g.vx+=nx*impulse;g.vy+=ny*impulse;g.w+=lever*impulse/inertia
   const drag=clamp(tangent,-impulse*.09,impulse*.09)
   g.vx+=ny*drag;g.vy-=nx*drag
 }
 if(hardest){
   // A single retreat arrow can push the far end into the opposite wall.
   // In a pinch ask for the common torque, in a corner use the bisector.
   let other=deepest(g,solids,10,hardest.wall)
   if(other){
     // A third, oblique face at a lintel can be closer than the opposing one.
     if(hardest.nx*other.nx+hardest.ny*other.ny>=-.55){
       other=deepest(g,solids,10,hardest.wall,hardest)||other
     }
     const dot=hardest.nx*other.nx+hardest.ny*other.ny
     if(dot<-.55&&hardest.lever*other.lever>1){
       hardest.pair=other
       hardest.twist=sign(hardest.lever)
     }else if(dot>-.55&&dot<.52){
       hardest.rx=hardest.nx+other.nx
       hardest.ry=hardest.ny+other.ny
     }
   }
 }
 return hardest
}
export function releaseDirection(g,c,side){
 if(c?.twist){
   const d=c.twist*side
   return {x:-sin(g.a)*d,y:cos(g.a)*d}
 }
 if(c?.rx!==undefined){
   const length=hypot(c.rx,c.ry)
   return {x:c.rx/length,y:c.ry/length}
 }
 return {x:c?.nx||0,y:c?.ny||0}
}
