// A single floor model for sight, indicators and steering. All coordinates refer to feet.
export const ring={x:29,y:23}
export const group={x:63,y:39}
const TAU=2*Math.PI
export function insideOval(dx,dy,r){
  return (dx/r.x)**2+(dy/r.y)**2<=1+1e-10
}
export function ray(x,y,dx,dy,limit,rects,skip=null){
  // Intersect closed slabs, including tangents. Handle a parallel ray exactly.
  const ix=dx?1/dx:0,iy=dy?1/dy:0
  for(let i=0;i<rects.length;i++){
    const r=rects[i]
    if(r===skip)continue
    if((!dx&&(x<r.l||x>r.r))||(!dy&&(y<r.t||y>r.b)))continue
    const x0=dx?(r.l-x)*ix:-Infinity,x1=dx?(r.r-x)*ix:Infinity
    const y0=dy?(r.t-y)*iy:-Infinity,y1=dy?(r.b-y)*iy:Infinity
    const a=Math.max(0,Math.min(x0,x1),Math.min(y0,y1))
    if(a<=Math.min(Math.max(x0,x1),Math.max(y0,y1))+1e-12&&a<limit)limit=a
  }
  return limit
}
export function inReach(q,dx,dy){
  const d=dx*dx+dy*dy
  return insideOval(dx,dy,ring)||(d<=q.range*q.range+1e-8&&
    dx*Math.cos(q.a)+dy*Math.sin(q.a)+1e-9>=Math.sqrt(d)*Math.cos(q.width))
}
export function inGroup(g,x,y){
  return g.groups.some(o=>insideOval(x-o.x,y-o.y,group))
}
export function sightAt(g,q,x,y,skip=null){
  const dx=x-q.x,dy=y-q.y
  return !g.flash&&inReach(q,dx,dy)&&!inGroup(g,x,y)&&ray(q.x,q.y,dx,dy,1,g.blockers,skip)>=1
}
export function sees(g,q){return sightAt(g,q,g.hero.x,g.hero.y)}
// Sweep across both angular edges, the rear ellipse, and every silhouette break.
// Casting immediately to either side of each corner avoids false wedges across a table.
// The floor and the minimap consume the same boundary. Safe ovals are cut out separately.
export function boundary(g,q){
  const start=q.a-q.width,end=2*q.width,far=[],near=[]
  for(const r of g.blockers){
    const minDist=Math.hypot(Math.max(r.l-q.x,0,q.x-r.r),Math.max(r.t-q.y,0,q.y-r.b))
    if(minDist>q.range)continue
    for(const x of [r.l,r.r])for(const y of [r.t,r.b]){
      const a=(Math.atan2(y-q.y,x-q.x)-start+TAU*3)%TAU
      if(a>1e-7&&a<end-1e-7)far.push(a-1e-7,a,a+1e-7)
      if(minDist<=ring.x&&a>end+1e-7&&a<TAU-1e-7)near.push(a-1e-7,a,a+1e-7)
    }
  }
  far.sort((a,b)=>a-b);near.sort((a,b)=>a-b)
  const points=[]
  function span(min,max,corners,step,isFar){
    let i=0
    const count=Math.ceil((max-min)/step)
    function sample(v){
      const a=v+start,dx=Math.cos(a),dy=Math.sin(a)
      const d=isFar?q.range:1/Math.hypot(dx/ring.x,dy/ring.y)
      const m=ray(q.x,q.y,dx,dy,d,g.blockers)
      points.push(q.x+dx*m,q.y+dy*m)
    }
    for(let j=0;j<=count;j++){
      const v=min+(max-min)*j/count
      while(i<corners.length&&corners[i]<v)sample(corners[i++])
      sample(v)
    }
  }
  span(0,end,far,.019,true);span(end,TAU,near,.066,false)
  return points
}

// Keep the exact fill path for the floor and minimap. Limit the dashed border's
// deviation from that path to a fraction of one world pixel. Closed-slab rays
// produce numerous adjacent, collinear samples at each ornamental corner.
export function border(points){
  const out=[points[0],points[1]]
  function section(l,r){
    const x=points[l],y=points[l+1],dx=points[r]-x,dy=points[r+1]-y
    const norm=dx*dx+dy*dy
    let error=.16**2,k=0
    for(let i=l+2;i<r;i+=2){
      const a=points[i]-x,b=points[i+1]-y,u=norm?Math.max(0,Math.min(1,(a*dx+b*dy)/norm)):0
      const d=(a-u*dx)**2+(b-u*dy)**2
      if(d>error){error=d;k=i}
    }
    if(k){section(l,k);section(k,r)}
    else out.push(points[r],points[r+1])
  }
  section(0,points.length-2)
  return out
}
