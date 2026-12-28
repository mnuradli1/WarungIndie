// Optional AssemblyScript SIMD kernel for the night camera. The caller checks
// dimensions. No dynamic allocation, host imports or network on the render path.
// Reserve the first page for film response, grain, projection tables and masks.
export const FILM:i32=4096, NOISE:i32=5120, BAYER:i32=37888;
export const COLOR:i32=37952, X:i32=38912, EDGE:i32=40960, LIGHT:i32=43008;
// Up to 128 light rectangles, 6 floats each. They fit before the source image.
export const BOXES:i32=45056;
export const IN:i32=49152, OUT:i32=524288;

@inline function v(f:f32):v128 { return f32x4.splat(f); }
@inline function times(a:v128,b:v128):v128 { return f32x4.mul(a,b); }
@inline function plus(a:v128,b:v128):v128 { return f32x4.add(a,b); }
@inline function channel(a:v128):v128 {
  return f32x4.convert_i32x4_s(v128.and(a,i32x4.splat(255)));
}
@inline function color(index:i32):v128 { return v128.load32_splat(COLOR+index*4); }
@inline function response(value:v128):v128 {
  return i32x4.min_s(i32x4.splat(767),i32x4.trunc_sat_f32x4_u(plus(value,v(.5))));
}
@inline function pack(r:i32,g:i32,b:i32):u32 {
  return 0xff000000|load<u8>(FILM+r)|(load<u8>(FILM+g)<<8)|(load<u8>(FILM+b)<<16);
}
function shade(width:i32,offset:i32,yDist:f32,row:f32,base:f32,
    beamPower:f32,factor:f32,red:f32,noiseScale:f32,grain:i32,matrix:i32,
    shift:i32,lit:i32,green:i32):void {
  const r0=color(0),r1=color(1),g0=color(2),g1=color(3),b0=color(4),b1=color(5);
  const ng=color(6),nb=color(7),k=v128.load(BAYER+(matrix<<2)),dither=times(k,color(8));
  const start=IN+(offset<<2),last=start+((width-1)<<2);
  for(let x=0;x<width;x+=4){
    const j=x<<2,src=start+j;
    const dist=plus(v128.load(X+j),v(yDist));
    const edge=f32x4.sub(v(row),v128.load(EDGE+j));
    const a=f32x4.pmax(v(0),f32x4.sub(v(1),times(dist,v(.69/2800))));
    const b=f32x4.pmax(v(0),f32x4.sub(v(1),times(dist,v(2.85/2800))));
    const beam=plus(times(a,a),times(v(.36),times(b,b)));
    const mult=times(edge,v(factor));
    const light=plus(v(base),times(beam,v(beamPower)));
    const illum=times(mult,lit?plus(light,v128.load(LIGHT+j)):light);
    const rim=times(f32x4.pmax(v(0),f32x4.sub(v(.72),edge)),v(red));
    const grains=i32x4.extend_low_i16x8_s(v128.load8x8_s(NOISE+((grain+x)&16383)));
    const noise=times(f32x4.convert_i32x4_s(grains),v(noiseScale));
    const pixel=v128.load(src);
    let left=pixel,right=pixel;
    if(shift){
      left=v128.load(src-shift);right=v128.load(src+shift);
      if(x===0)left=v128.bitselect(v128.load32_splat(start),left,i32x4.lt_s(i32x4(0,4,8,12),i32x4.splat(shift)));
      if(x===width-4)right=v128.bitselect(v128.load32_splat(last),right,i32x4.lt_s(i32x4(12,8,4,0),i32x4.splat(shift)));
    }
    const sr=channel(left),sg=channel(i32x4.shr_u(pixel,8)),sb=channel(i32x4.shr_u(right,16));
    let R:v128,G:v128,B:v128;
    if(green){
      const m=times(plus(plus(times(sr,v(.28)),times(sg,v(.60))),times(sb,v(.12))),illum);
      R=response(plus(plus(times(m,v(.42)),times(noise,v(.6))),plus(times(k,v(8)),rim)));
      G=response(plus(plus(times(m,v(1.24)),noise),times(k,v(10))));
      B=response(plus(plus(times(m,v(.58)),times(noise,v(.7))),times(k,v(8))));
    }else{
      R=response(plus(plus(times(times(sr,illum),plus(r0,times(r1,beam))),rim),plus(noise,dither)));
      G=response(plus(times(times(sg,illum),plus(g0,times(g1,beam))),plus(times(noise,ng),dither)));
      B=response(plus(times(times(sb,illum),plus(b0,times(b1,beam))),plus(times(noise,nb),dither)));
    }
    const out=src+OUT-IN;
    store<u32>(out,pack(i32x4.extract_lane(R,0),i32x4.extract_lane(G,0),i32x4.extract_lane(B,0)));
    store<u32>(out+4,pack(i32x4.extract_lane(R,1),i32x4.extract_lane(G,1),i32x4.extract_lane(B,1)));
    store<u32>(out+8,pack(i32x4.extract_lane(R,2),i32x4.extract_lane(G,2),i32x4.extract_lane(B,2)));
    store<u32>(out+12,pack(i32x4.extract_lane(R,3),i32x4.extract_lane(G,3),i32x4.extract_lane(B,3)));
  }
}

// A 240-wide frame fits in one call. Higher density screens reuse the same
// memory in bands. Optical coordinates and grain stay in full-frame space.
export function frame(width:i32,height:i32,cy:f32,invR:f32,base:f32,beam:f32,
    rim:f32,noise:f32,seed:i32,shift:i32,boxes:i32,nvg:i32,scan:i32,lid:f32,
    first:i32,endY:i32,density:i32):void {
  for(let y=first;y<endY;y++){
    const row=(y-first)*width,py=f32(y);
    const grain=(y*397+seed*881+((y*seed)&255))&16383;
    const edge=min<f32>(py-lid,f32(height)-lid-py);
    if(lid>1 && edge<0){
      for(let x=0;x<width;x++){
        const phos=f32(load<i8>(NOISE+((x+grain)&16383)))*f32(.0234375);
        const r=u32(nearest<f32>(5+phos));
        const g=u32(nearest<f32>(3+phos*.4));
        const b=u32(nearest<f32>(4+phos*.4));
        store<u32>(OUT+((row+x)<<2),0xff000000|r|(g<<8)|(b<<16));
      }
      continue;
    }
    let lit=0;
    for(let i=0;i<boxes;i++){
      const p=BOXES+i*24;
      if(py<load<f32>(p+8)||py>load<f32>(p+12))continue;
      const start=i32(load<f32>(p)),end=i32(load<f32>(p+4));
      let power=load<f32>(p+16);
      const feather=load<f32>(p+20);
      if(feather>0)power*=1-Mathf.abs((py-load<f32>(p+8))*feather-1);
      if(power<=0)continue;
      if(!lit){memory.fill(LIGHT,0,width*4);lit=1}
      for(let k=LIGHT+start*4;k<=LIGHT+end*4;k+=4){
        store<f32>(k,max<f32>(power,load<f32>(k)));
      }
    }
    const dy=py-cy,vy=py/f32(height)*2-1;
    let factor:f32=scan && (y&density) ? .84 : 1;
    const fade:f32=20*f32(density);
    if(lid>1&&edge<fade)factor*=edge/fade;
    shade(width,row,dy*dy*invR,1-vy*vy*.34,base,beam,factor,rim,noise,grain,(y&3)*4,shift,lit,nvg);
  }
}
