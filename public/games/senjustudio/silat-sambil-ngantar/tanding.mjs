// A match has two independent decisions. Both use musical seconds on the
// same timeline as the classic duel. No input advances the song or next cue.
import {moves,rounds,grade,descriptions,late} from './duel.mjs';

const eps=1e-8;
export const centerWindow=.09;
export const impactDelay=.156;
export const phaseNames=['Kilat','Kunci','Campur'];
export const responseNames={bull:'Telak!',land:'Kena!',block:'Terlalu cepat!',late:'Terlambat!'};
export const seedOK=s=>typeof s==='string' && /^[A-Z0-9]{1,12}$/.test(s);
export function readChallenge(search){
  const p=new URLSearchParams(search);
  const mode=p.get('ggMode'),seed=p.get('ggSeed'),look=p.get('ggLook');
  return {mode:['day','friend','story'].includes(mode)?mode:null,
    seed:seedOK(seed)?seed:'',look:['senja','festival'].includes(look)?look:'klasik'}
}
// A small deterministic shuffle for jurus, bait, delay and rhythm.
// The cosmetic look and speed never change this stream.
function sequenceFor(seed,wave){
  let x=1331+wave*617;
  for(const ch of seed)x=(Math.imul(x,131)+ch.charCodeAt(0))>>>0;
  return count=>{
    x^=x<<13;x^=x>>>17;x^=x<<5;
    return Math.floor((x>>>0)*count/4294967296)
  }
}
export function pattern(seed,wave,practice=false){
  if(!seedOK(seed))seed='RT11';
  const rand=sequenceFor(seed,wave);
  const boss=wave===2 && !practice;
  const length=boss?6:3;
  let permutation=[],last;
  const slowFirst=rand(2),baitFirst=rand(2),kickFirst=wave===0&&rand(2);
  const list=[];
  for(let i=0;i<length;i++){
    const phase=practice?i:boss?Math.floor(i/2):wave;
    if(!permutation.length)permutation=[0,1,2];
    let index=rand(permutation.length);
    if(permutation.length===3 && permutation[index]===last?.move)index=(index+1)%3;
    let move=permutation.splice(index,1)[0];
    if(practice)move=[1,0,2][i];
    if(!wave)move=(kickFirst?[1,0,2]:[1,2,0])[i];
    // The first two pairs teach one response each. The last two mix both,
    // shown in the guard silhouette and countdown before the input window.
    const slow=practice?i===1:phase===1||phase===2 && i%2===slowFirst;
    const bait=practice?i>0:boss?(phase===1||phase===2&&i%2===baitFirst):wave===1 && i>=1;
    const lead=practice||!wave?1.5:phase===0?1.25:phase===1?1+rand(2)*.25:.875+rand(2)*.125;
    const fake=bait?(move+1+rand(2))%3:null;
    const shift=lead+.25+(bait?.6875:0);
    // Keep the last possible hit & catch clear of the next preparation,
    // even if the counter is pressed exactly on the closing edge.
    const change=last && last.phase!==phase;
    const wait=last?(change?.45:.12)+(rand(2)&&!practice?.25:0):0;
    const hit=!last?3.5:Math.ceil((last.close+.8+shift+wait)*2-eps)*.5;
    const cue=hit-lead,wind=cue-.25;
    const ideal=hit+(slow?1.25:.75),room=practice||!wave?.3125:.25;
    last={manual:true,i,move,phase,slow,lead,hit,cue,wind,fake,
      fakeAt:bait?wind-.6875:null,start:hit-shift,
      ideal,open:ideal-room,close:ideal+room,room,
      input:null,result:null,delta:null,answer:null,counterPress:null,
      stageEnd:boss?i%2===1:i===length-1,final:i===length-1};
    list.push(last)
  }
  return list
}
// Reconstruct a missed round from its seed, never from a resolved note.
// Keep both guards, the fake footwork and the original spacing intact.
export function repeatRound(seed,wave,phase){
  const notes=pattern(seed,wave).filter(n=>n.phase===phase);
  if(!notes.length)return pattern(seed,2,true);
  const shift=3.5-notes[0].hit;
  notes.forEach((n,i)=>{
    for(const key of ['fakeAt','start','wind','cue','hit','open','ideal','close']){
      if(n[key]!=null)n[key]+=shift
    }
    n.i=i;n.final=i===notes.length-1
  });
  return notes
}
// Protect a decision that has scarcely appeared on screen. This is a
// presentation guard only. The deterministic simulation, judgement edges
// and the times between notes stay unchanged. An input with a legal event
// timestamp still gets graded even if the next animation frame is late.
export function skippedDecision(d,dt,hasInput=false){
  if(!d?.premium||d.end||d.stopAt!=null||dt<=.32)return false;
  const t=d.t+dt;
  const unseen=(begin,end,limit)=>{
    if(hasInput&&t>=begin-eps&&t<=end+eps)return false;
    return Math.min(t,end)-Math.max(d.t,begin)>limit+eps
  };
  const n=d.pending||d.current;
  if(!n)return false;
  if(n.input==null)return unseen(n.cue,n.hit+late,.72);
  if(n.input!==n.move||n.answer||n.counterPress!=null)return false;
  return unseen(n.open,n.close,.32)
}
export function counterGrade(n,t){
  if(t==null||t>n.close+eps)return 'late';
  if(t<n.open-eps)return 'block';
  return Math.abs(t-n.ideal)<=centerWindow+eps?'bull':'land'
}
export function statusOf(d,t=d.t){
  const n=d.current,p=d.last;
  if(!d.end && d.stopAt==null && n && t>=n.start-eps){
    if(n.fakeAt!=null && t<n.wind-eps)return 'fake';
    return t<n.cue-eps?'plant':'defend'
  }
  if(p){
    if(p.result==='miss'&&t<p.time+1.27)return 'hurt';
    if(p.result!=='miss'){
      if(!p.answer)return t<p.open-eps?'hold':'counter';
      if(t<(p.counterAt??p.close)+.93)return 'answer'
    }
  }
  return d.end?'done':'intro'
}
export function stageAt(d,t=d.t){
  if(!d.current||d.stopAt!=null)return d.last?.phase??0;
  if(!d.last)return d.current.phase;
  return t>=d.current.start-.53?d.current.phase:d.last.phase
}
export function missText(n,rate=1){
  if(!n)return '';
  if(n.result==='miss'){
    const move=moves[n.move].name;
    return n.code==='wrong'?'Salah jurus. Saat '+moves[n.move].threat.toLowerCase()+', pilih '+move+'.':
      n.code==='early'?'Tunggu kaki menapak, lalu '+move+'.':
      'Tekan '+move+' sebelum cincin habis.'
  }
  if(n.answer==='block')return 'Balas '+Math.max(1,Math.round((n.open-n.counterPress)*1000/rate))+' ms terlalu cepat. Tunggu warna emas.';
  if(n.answer==='late')return 'Celah terlewat. Tekan Balas begitu tombol emas muncul.';
  return ''
}
export class Tanding {
  constructor({seed='RT11',challenge=false,practice=false,lesson=null}={}){
    this.lesson=practice&&lesson&&[0,1,2].includes(lesson.wave)&&[0,1,2].includes(lesson.phase)&&
      (lesson.wave===2||lesson.wave===lesson.phase)?{wave:lesson.wave,phase:lesson.phase}:null;
    this.premium=true;this.seed=seedOK(seed)?seed:'RT11';this.challenge=challenge;
    this.practice=practice;this.wave=this.lesson?.wave??(challenge||practice?2:0);
    this.balls=5;this.score=0;this.clean=0;this.perfects=0;
    this.combo=0;this.best=0;this.landed=0;this.bulls=0;
    this.seals=0;this.end=null;this.problem=null;this.history=[];
    this.begin()
  }
  begin(){
    this.notes=this.lesson?repeatRound(this.seed,this.wave,this.lesson.phase):pattern(this.seed,this.wave,this.practice);
    this.calls=[];this.index=0;this.t=0;this.last=null;
    this.passed=[false,false,false];
    this.duration=this.notes.at(-1).close+1.48;
    this.stopAt=null;this.loss=''
  }
  get current(){return this.stopAt==null?this.notes[this.index]:undefined}
  get active(){
    const n=this.current;
    return n&&!this.end&&this.t>=n.cue-eps&&this.t<=n.hit+late+eps?n:null
  }
  get pending(){
    const n=this.last;
    return !this.end&&n&&n.result!=='miss'&&!n.answer?n:null
  }
  play(move,instant=this.t){
    if(this.end||this.stopAt!=null)return false;
    const n=this.current,p=this.pending;
    if(p){
      // An accidental double-tap or chord cannot spend the counter.
      if(move!==3||p.counterPress!=null||this.t<Math.max(p.hit+.2,p.at+.16)-eps||this.t>p.close+eps)return false;
      p.counterPress=this.t;return true
    }
    if(!Number.isInteger(move)||!moves[move])return false;
    if(this.last?.code==='late'&&instant<this.last.hit+.48&&instant>this.last.hit+late){
      if(this.last.delta==null)this.last.delta=instant-this.last.hit;
      return false
    }
    if(!n||n.input!=null)return false;
    if(!this.active){
      if(this.t>=n.start-eps && this.t<n.cue){
        n.early={move,t:this.t};
        if(n.fakeAt!=null&&this.t<n.wind)n.lured=true
      }
      return false
    }
    n.input=move;n.at=this.t;return true
  }
  defend(n){
    n.code=n.input==null&&n.early?'early':grade(n,n.input,n.at);
    const perfect=n.code==='perfect',safe=perfect||n.code==='ok';
    n.time=n.input==null?n.hit+late:Math.max(n.hit,n.at);
    n.delta=n.at==null?n.early?n.early.t-n.hit:null:n.at-n.hit;
    n.result=safe?n.code:'miss';n.change=0;
    this.index++;this.last=n;
    if(safe){
      this.clean++;if(perfect)this.perfects++;
      if(!this.practice){
        if(perfect&&this.perfects%4===0&&this.balls<5){this.balls++;n.heal=true}
        n.change=(perfect?150:70)+(n.fakeAt!=null&&!n.lured?50:0);
        this.score+=n.change
      }
    }else{
      n.reason=descriptions[n.code];this.problem=n;this.combo=0;
      if(!this.practice)this.balls--;
      this.closeTurn(n)
    }
  }
  answer(n){
    n.answer=counterGrade(n,n.counterPress);
    n.landed=n.answer==='bull'||n.answer==='land';
    n.counterDelta=n.counterPress!=null?n.counterPress-n.ideal:null;
    if(n.counterPress!=null)n.counterAt=n.counterPress+impactDelay;
    if(n.landed){
      this.combo++;this.best=Math.max(this.combo,this.best);this.landed++;
      if(n.answer==='bull')this.bulls++;
      if(!this.passed[n.phase]){
        this.passed[n.phase]=n.broke=true;
        if(this.wave===2)this.seals++
      }
      if(n.answer==='bull'||n.result==='perfect'){
        n.tossAt=n.counterAt;n.catchAt=n.counterAt+.58;
        n.cinema=n.answer==='bull'||n.final
      }
      if(!this.practice){
        const points=(n.answer==='bull'?350:200)+Math.min(this.combo-1,8)*20;
        n.change+=points;this.score+=points
      }
    }else{this.combo=0;this.problem=n}
    this.closeTurn(n)
  }
  closeTurn(n){
    this.history.push(n);
    if(this.practice)return;
    if(!this.balls){this.stopAt=n.time+.26;this.loss='bakso'}
    else if(n.stageEnd&&!this.passed[n.phase]){
      this.stopAt=n.close+1.02;this.loss='guard'
    }
    n.cleared=n.stageEnd&&this.passed[n.phase]
  }
  update(dt,emit=()=>{}){
    if(this.end||!Number.isFinite(dt)||dt<0)return;
    this.t+=dt;
    while(true){
      if(this.stopAt!=null){
        if(this.t>=this.stopAt-eps){this.end='lost';emit('lost',this.last)}
        return
      }
      const p=this.pending;
      if(p){
        if(!p.opened&&this.t>=p.open-eps){p.opened=true;emit('opening',p)}
        if(p.counterPress==null&&this.t<=p.close+eps)break;
        this.answer(p);emit('answer',p);
        continue
      }
      const n=this.current;
      if(!n||this.t<n.start-eps)break;
      if(n.fakeAt!=null&&!n.faked){n.faked=true;emit('fake',n)}
      if(this.t<n.wind-eps)break;
      if(!n.raised){n.raised=true;emit('wind',n)}
      if(this.t<n.cue-eps)break;
      if(!n.announced){n.announced=true;emit('cue',n)}
      if(this.t<n.hit-eps)break;
      if(!n.contact){n.contact=true;emit('contact',n)}
      if(n.input==null&&this.t<=n.hit+late+eps)break;
      this.defend(n);emit('hit',n)
    }
    if(this.t<this.duration-eps)return;
    if(this.practice){this.end='drill';emit('drill',this.last);return}
    if(this.wave===rounds.length-1){
      this.bonus=this.balls*100;this.score+=this.bonus;
      this.end='won';emit('won',this.last)
    }else{
      const extra=this.t-this.duration;
      this.wave++;this.begin();emit('wave');this.update(Math.max(0,extra),emit)
    }
  }
}
