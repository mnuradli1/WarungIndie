// All timings are musical seconds. Only the transport changes rate in practice.
export const beat = .5, late = .12, sweet = .18, counterDelay = .25, catchDelay = .69;
const eps=1e-8;
export const moves = [
  {name:'Mundur', threat:'Lutut naik', reply:'Tendang balik', key:'←', sound:'DUNG', gesture:'Geser kiri'},
  {name:'Tangkis', threat:'Tinju ditarik', reply:'Tepuk kilat', key:'Spasi', sound:'PAK', gesture:'Ketuk layar'},
  {name:'Terobos', threat:'Siku tinggi', reply:'Sikut masuk', key:'→', sound:'TIK', gesture:'Geser kanan'}
];
export const rounds = [
  {name:'Jambul', title:'Baca kaki tumpunya', gaps:[5,5,4,4], lead:1.5},
  {name:'Ning Tika', title:'Awasi bahunya', gaps:[4,4,3,4,3,4], lead:1},
  {name:'Bang Kumis', title:'Dengar dan balas', gaps:[3,4,7,3,4,7,4,3], lead:.75}
];
// A, A, B. Both the last two strokes and their spacing trade places in B.
export const motif=[0,1,2, 0,1,2, 0,2,1];
const firstHit = wave=>wave===1?3:3.5;
function note(move,hit,lead,i,prev) {
  const cue=hit-lead;
  const wind=Math.max(cue-.32,(prev?.hit??-1)+.68);
  return {i,move,hit,lead,cue,wind,input:null,result:null,delta:null};
}
export function sequence(wave, random=Math.random) {
  const r=rounds[wave], list=[];
  let hit=firstHit(wave);
  for(let i=0;i<=r.gaps.length;i++){
    let move=wave===2?motif[i]:Math.floor(random()*3);
    if(wave===0&&i<3)move=[1,0,2][i];
    else if(wave===1&&i<3)move=[2,1,0][i];
    else if(wave!==2&&move===list[i-1]?.move&&(i<3||list[i-2].move===move||random()<.62))
      move=(move+1+Math.floor(random()*2))%3;
    const lead=Math.min(r.lead,i===0?2:r.gaps[i-1]*beat-.75);
    list.push(note(move,hit,lead,i,list.at(-1)));
    hit+=beat*(r.gaps[i]||0)
  }
  return list
}
export function grade(n,move,t){
  if(t==null||t>n.hit+late+eps)return 'late';
  if(t<n.cue-eps)return 'early';
  if(move!==n.move)return 'wrong';
  return t>=n.hit-sweet-eps?'perfect':'ok'
}
export const descriptions={early:'Terlalu cepat',late:'Terlambat',wrong:'Salah jurus',perfect:'Sempurna',ok:'Mantap'};
export function callsFor(notes,wave){
  const groups=[];
  if(wave!==2)return groups;
  for(let i=0;i<notes.length;i+=3){
    const first=notes[i],start=first.hit-2.5;
    const taps=notes.slice(i,i+3).map(n=>({at:start+(n.hit-first.hit)/4,move:n.move}));
    groups.push({i,start,end:first.cue,show:start-.38,taps,part:first.part??(i/3)})
  }
  return groups
}
export function callAt(d,t=d.t){
  const call=d.calls.find(c=>t>=c.show && t<c.end);
  if(!call)return null;
  const index=call.taps.filter(tap=>tap.at<=t+eps).length-1;
  return {...call,index}
}
// Timing and move order are copied. No score, combo or random seed is shared.
export function phraseFrom(d,n){
  const from=Math.max(0,Math.min(d.notes.length-3,Math.floor(n.i/3)*3));
  const line=d.notes.slice(from,from+3);
  return {wave:d.wave,part:n.part??Math.floor(from/3),miss:n.i-from,
    moves:line.map(a=>a.move),leads:line.map(a=>a.lead),at:line.map(a=>a.hit-line[0].hit),
    example:report(n)}
}
export function validPhrase(p){
  return !!p && !p.all && Number.isInteger(p.wave)&&!!rounds[p.wave] && [p.moves,p.leads,p.at].every(a=>Array.isArray(a)&&a.length===3)
    &&p.moves.every(i=>Number.isInteger(i)&&!!moves[i]) && p.leads.every(l=>Number.isFinite(l)&&l>=.75&&l<=1.5)
    &&p.at[0]===0&&p.at.every((t,i)=>Number.isFinite(t)&&t>=0&&t<=7&&(!i||t-p.at[i-1]>=p.leads[i]+.65))
    &&[0,1,2].includes(p.miss)&&[0,1,2].includes(p.part)
    &&p.example && ['early','late','wrong'].includes(p.example.code)
    && [0,1,2,null].includes(p.example.pressed) && p.example.move===p.moves[p.miss]
    &&p.example.lead===p.leads[p.miss]
    &&(p.example.pressed==null?p.example.delta===null&&p.example.code==='late':
        Number.isFinite(p.example.delta)&&p.example.delta>=-3&&p.example.delta<=.49)
}
export function report(n){
  return {code:n.code,move:n.move,pressed:n.input??n.early?.move??n.after?.move??null,
    delta:n.delta,lead:n.lead}
}
function replay(p){
  const list=[];
  p.moves.forEach((move,i)=>{
    const n=note(move,firstHit(p.wave)+p.at[i],p.leads[i],i,list.at(-1));
    n.part=p.part;list.push(n)
  });
  return list
}
export const bossDrill=Object.freeze({wave:2,all:true});

export class Duel {
  constructor(random=Math.random,practice=null){
    this.random=random;
    this.practice=practice;
    this.balls=5;this.combo=0;this.best=0;this.perfects=0;this.score=0;this.clean=0;
    this.wave=practice?.wave??0;this.end=null;this.failure=null;this.begin()
  }
  begin(){
    this.notes=this.practice && !this.practice.all ? replay(this.practice) : sequence(this.wave,this.random);
    this.calls=callsFor(this.notes,this.wave);
    this.index=0;this.t=0;this.last=null;this.duration=this.notes.at(-1).hit+2;
  }
  get current(){return this.notes[this.index]}
  get active(){
    const n=this.current;
    return n && this.t>=n.cue-eps && this.t<=n.hit+late+eps ? n : null
  }
  // A premature press gives feedback but doesn't lock the move. It must not
  // become "late" if the player waits for the verdict instead of trying again.
  play(move,instant=this.t){
    if(!Number.isInteger(move)||!moves[move])return false;
    const n=this.current, prev=this.last;
    if(prev?.code==='late' && !prev.after && instant<=prev.hit+.48 && instant>prev.hit+late){
      prev.after={move,t:instant};prev.delta=instant-prev.hit;
      this.failure=phraseFrom(this,prev);
      return false
    }
    if(!n||n.input!==null||this.end)return false;
    if(!this.active){
      if(this.t<n.cue && (callAt(this) || this.t>=Math.max(n.cue-.53,(prev?.hit??0)+.5)))
        n.early={move,t:this.t};
      return false
    }
    n.input=move;n.at=this.t;return true
  }
  resolve(n){
    n.code=n.input===null && n.early?'early':grade(n,n.input,n.at);
    const perfect=n.code==='perfect',ok=perfect||n.code==='ok';
    n.time=n.input===null?n.hit+late:Math.max(n.at,n.hit);
    n.delta=n.at!=null?n.at-n.hit:n.early?n.early.t-n.hit:null;
    n.result=ok?n.code:'miss';n.change=0;
    n.counterAt=n.hit+counterDelay;n.catchAt=n.hit+catchDelay;
    if(ok){
      this.combo++;this.best=Math.max(this.combo,this.best);this.clean++;
      if(perfect){
        this.perfects++;
        if(!this.practice&&this.perfects%4===0&&this.balls<5){this.balls++;n.heal=true}
      }
      if(!this.practice){
        n.change=(perfect?200:100)+Math.min(10,this.combo-1)*15;
        this.score+=n.change
      }
    }else{
      if(!this.practice)this.balls--;
      this.combo=0;n.reason=descriptions[n.code];
      this.failure=phraseFrom(this,n)
    }
    this.last=n;this.index++;n.final=!this.current;
    n.cinema=perfect && (this.perfects===1 || n.heal || (n.final && this.wave===2));
  }
  update(dt,emit=()=>{}){
    if(this.end||!Number.isFinite(dt)||dt<0)return;
    this.t+=dt;
    while(this.current){
      const n=this.current;
      if(this.t<n.wind-eps)break;
      if(!n.raised){n.raised=true;emit('wind',n)}
      if(this.t<n.cue-eps)break;
      if(!n.announced){n.announced=true;emit('cue',n)}
      if(this.t<n.hit-eps)break;
      if(!n.contact){n.contact=true;emit('contact',n)}
      // Keep the last inclusive instant open for input, even on a frame boundary.
      if(n.input===null && this.t<=n.hit+late+eps)break;
      this.resolve(n);emit('hit',n);
      if(this.balls===0){this.end='lost';emit('lost',n);return}
    }
    if(this.t>=this.duration-eps){
      if(this.practice){this.end='drill';emit('drill',this.last)}
      else if(this.wave===rounds.length-1){
        this.bonus=this.balls*100;this.score+=this.bonus;
        this.end='won';emit('won',this.last)
      }else{
        const extra=this.t-this.duration;
        this.wave++;this.begin();emit('wave');this.update(Math.max(0,extra),emit)
      }
    }
  }
}
