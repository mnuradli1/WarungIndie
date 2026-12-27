// Optional AssemblyScript SIMD kernel for the night camera. The caller checks
// dimensions. No dynamic allocation, host imports or network on the render path.
// Reserve the first page for film response, grain, projection tables and masks.
export const FILM:i32=4096, NOISE:i32=5120, BAYER:i32=37888;
export const COLOR:i32=37952, X:i32=38912, EDGE:i32=40960, LIGHT:i32=43008;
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
export function shade(width:i32,offset:i32,yDist:f32,row:f32,base:f32,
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
