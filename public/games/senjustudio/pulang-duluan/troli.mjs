// Satu bonus terpisah dari empat rekor kampanye.
export const BONUS=4
export const buffet={
  title:'Di Balik Troli',place:'Lorong katering',hint:'Tunggu Tante Nining menoleh di sela meja sebelum mengambil tas.',
  start:[53,352],exit:[935,352],photos:1,
  gifts:[[500,523]],groups:[[500,352]],
  props:[['f',95,190],['s',220,154],['p',500,144],['s',780,154],['f',905,190],
         ['b',328,442],['t',672,442],['f',174,442],['f',826,442]],
  guards:[[350,161,90,9,5,0,311,31],[650,161,90,9,5.7,1,311,31],[546,450,90,65,5.5,-1.2,167,30]]
}
const stops=[180,500,820,500],hold=[2.35,2.7,2.35,1.4]
export const lane=352
const duration=2.96,ramp=.39,cruise=320/(duration-ramp)
function place(t,x){
  t.x=x;t.l=x-68;t.r=x+68
  Object.assign(t.wall,{l:t.l-11,r:t.r+11,t:t.t-11,b:t.b+11})
}
export function cart(){
  const t={x:180,y:272,t:248,b:296,vx:0,dir:1,wall:{},time:0,elapsed:0,stop:0,
    wheel:0,step:0,wait:1.38,warning:false,following:false,started:false,waitingForSpace:false,
    covered:0,coveredDistance:0,trips:0,cover:false,hint:0,alighted:0}
  place(t,180)
  return t
}
export function canJoin(g){
  const t=g.cart
  return !!t&&Math.abs(t.x-g.hero.x)<=144&&g.hero.y>t.wall.b&&g.hero.y<lane+76
}
export function join(g){
  const t=g.cart
  if(!t||g.outcome)return false
  if(t.following){
    t.following=false;t.alighted=.7;return true
  }
  if(!canJoin(g)){t.hint=1.65;return false}
  t.hint=0;t.alighted=0;t.started=t.following=true
  g.path=[];g.events.push('join')
  return true
}
function progress(dt){
  // Easing at both ends of each straight, with constant speed between.
  if(dt<ramp)return dt*dt/(2*ramp)*cruise
  if(dt>duration-ramp)return 320-(duration-dt)**2/(2*ramp)*cruise
  return (dt-ramp*.5)*cruise
}
export function roll(g,dt,moving){
  const t=g.cart
  if(!t)return
  t.alighted=Math.max(0,t.alighted-dt);t.hint=Math.max(0,t.hint-dt)
  if(moving||g.path.length||g.flash)t.started=true
  if(!t.started)return
  t.elapsed+=dt
  if(t.wait>0){
    t.vx=0;t.wait=Math.max(0,t.wait-dt);return
  }
  const k=t.stop,next=(k+1)%4,dir=Math.sign(stops[next]-stops[k])
  const time=Math.min(duration,t.time+dt),x=stops[k]+dir*progress(time)
  // The server politely waits for the player instead of pushing them into a fan.
  const h=g.hero
  t.waitingForSpace=h.y>=t.wall.t&&h.y<=t.wall.b&&Math.abs(h.x-x)<=79
  if(t.waitingForSpace){t.vx=0;return}
  t.dir=dir;t.time=time;t.vx=(x-t.x)/dt
  t.wheel+=(x-t.x)/7.5;t.step+=Math.abs(x-t.x)/9
  place(t,x)
  if(time>duration-1.05&&!t.warning){
    t.warning=true;g.events.push('brake')
  }
  if(time>=duration){
    t.time=0;t.warning=false;t.wait=hold[next];t.stop=next
    if(t.following){
      t.following=false;t.alighted=t.wait;t.trips++
      g.events.push('alight')
    }
    t.dir=Math.sign(stops[(next+1)%4]-x)
  }
}

