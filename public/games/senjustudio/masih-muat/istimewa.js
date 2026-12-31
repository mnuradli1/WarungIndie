// Rute Istimewa. Urutan peran K (kue), P (pintu), A & B (teman), X (pengangkut).
// Satu kode posisi memuat orientasi dan indeks petak kepala. 80–83 berarti di antrean.
(function(scope){
'use strict';
const node=typeof module!=='undefined';
const G=node?require('./engine.js'):scope.Angkot;
const W=4,H=5,N=W*H;
const encode=(p,r=0)=>p?p.r*N+p.y*W+p.x:80+r;
const turnOf=v=>v<80?Math.floor(v/N):v-80;
const decode=v=>v>=80?null:{x:v%W,y:Math.floor(v%N/W),r:turnOf(v)};
const seedOk=s=>typeof s==='string'&&/^[A-Z0-9]{1,12}$/.test(s);
function today(now=Date.now()){return new Date(now+25200000).toISOString().slice(0,10).replaceAll('-','')}
function random(seed){
 let x=2166136261;
 for(const ch of seed)x=Math.imul(x^ch.charCodeAt(0),16777619)>>>0;
 return n=>{
   x=(x+0x6d2b79f5)>>>0;
   let z=Math.imul(x^(x>>>15),x|1);
   z^=z+Math.imul(z^(z>>>7),z|61);
   return Math.floor(((z^(z>>>14))>>>0)/4294967296*n)
 }
}
const names=['Pesta Kecil','Jok Rebutan','Rombongan RT'];
const endings=['Lilin selamat. Yang tiup malah sopir!','Kue utuh, pintu lega. Awas, ada yang minta nambah!','Kursi mepet, teman dekat. Si Jago ikut foto!'];
function make(row,seed='RT11',tier=0){
 const [order,shapes,posts,start,plan]=row,roll=random('ISI'+seed);
 const who=[0,1,2,3],cargo=[5,6,7,8,9];
 for(let i=3;i;i--){const k=roll(i+1);[who[i],who[k]]=[who[k],who[i]]}
 const roles=['K','P','A','B'].map(ch=>order.indexOf(ch));
 const list=[...order].map((job,i)=>{
    if(job==='K')return 'd'+who[0]+'b';
    const person=job==='X'?4:who['KPAB'.indexOf(job)];
    const count={i:0,d:1,r:2,l:2,o:3,t:3}[shapes[i]];
    return shapes[i]+person+Array.from({length:count},()=>cargo[roll(cargo.length)]).join('')
 });
 const l=G.level(15,[names[tier],list,posts,start.map(v=>{const p=decode(v);return [p.x,p.y,p.r]}),'Penuhi tiga titipan lalu periksa jalur turun.']);
 l.jobs=order;l.roles=roles;l.seed=seed;l.tier=tier;l.plan=plan;l.minimum=plan?.length;l.ending=endings[tier];
 return l
}
function create(seed,deck){
 if(!seedOk(seed))throw Error('Kode tidak sesuai');
 if(!deck)deck=node?require('./jadwal.js'):scope.Jadwal;
 const roll=random(seed);
 let tier=roll(deck.length),index=roll(deck[tier].length);
 // Satu putaran penuh menjatah satu tata letak unik per tanggal, termasuk 29 Februari.
 if(/^20[0-9]{6}$/.test(seed)){
   const t=Date.UTC(+seed.slice(0,4),+seed.slice(4,6)-1,+seed.slice(6));
   if(today(t)===seed){
     const day=Math.floor(t/86400000);
     tier=day%deck.length;index=Math.floor(day/deck.length)%deck[tier].length
   }
 }
 const l=make(deck[tier][index],seed,tier);l.card=index;
 return l
}
function status(l,poses){
 const [k,p,a,b]=l.roles,c=poses[k],d=poses[p],u=poses[a],v=poses[b];
 return [!!c&&c.r===0,!!d&&d.x===3&&(d.y===1||d.y===2),
   !!u&&!!v&&Math.abs(u.x-v.x)+Math.abs(u.y-v.y)===1]
}
function instructions(l){
 const [k,p,a,b]=l.roles;
 return [
   'Putar nomor '+(k+1)+' sampai lilin kue tegak.',
   'Dudukkan nomor '+(p+1)+' di tepi kanan, tepat di samping pintu.',
   'Dekatkan kepala '+(a+1)+' dan '+(b+1)+'. Boleh atas-bawah atau kiri-kanan.'
 ]
}
function step(l,poses,turns,code){
 const i=Math.floor(code/100),v=code%100,p=decode(v),r=turnOf(v);
 return {i,p,r,kind:r!==turns[i]?'turn':p?'move':'lift'}
}
function cheaper(l,ids){
 // Perannya saling lepas. Satu aksi hanya dapat mengubah satu rombongan.
 const [a,b,c,d]=l.roles,k=ids[a],p=ids[b],u=ids[c],v=ids[d];
 let sum=(4-turnOf(k))%4;
 for(const q of ids)if(q>=80)sum++;
 if(p<80&&p%20!==7&&p%20!==11)sum++;
 if(u<80&&v<80&&Math.abs(u%4-v%4)+Math.abs((u%20>>2)-(v%20>>2))!==1)sum++;
 return sum
}
// Peta transisi legal persis untuk empat tindakan: geser, putar, angkat, taruh.
const spaces=new WeakMap();
function space(l){
 if(spaces.has(l))return spaces.get(l);
 const wall=l.posts.reduce((m,v)=>m|(1<<v),0);
 const table=l.pieces.map((piece,i)=>{
   const masks=[],edges=[];
   for(let v=0;v<84;v++){
     const p=decode(v);
     let mask=0;
     if(p)for(const [x,y] of G.cells(l,i,p)){
       if(x<0||x>=4||y<0||y>=5){mask=-1;break}
       mask|=1<<(y*4+x)
     }
     masks.push((mask&wall)?-1:mask)
   }
   for(let v=0;v<84;v++){
     const row=[],p=decode(v),r=turnOf(v),rr=(r+1)%4;
     edges.push(row);
     if(masks[v]<0)continue;
     if(piece.items.length>1){
       const q=p?encode(G.clamp(l,i,{...p,r:rr})):80+rr;
       if(masks[q]!==-1)row.push(q)
     }
     for(let j=r*N;j<r*N+N;j++)if(masks[j]>0&&j!==v)row.push(j);
     if(p)row.push(80+r)
   }
   return {masks,edges}
 });
 const data={wall,table};spaces.set(l,data);return data
}
function solve(l,poses=l.init,turns=poses.map(p=>p?.r||0),max=6,budget=80000){
 const {table,wall}=space(l),ids=poses.map((p,i)=>encode(p,turns[i]));
 const path=[],trail=[],checked=new Map(),seen=new Map();
 let expanded=0,limit=false;
 function exitReady(){
   let occupied=wall;
   for(let i=ids.length-1;i>=0;i--){
     const v=ids[i],key=(i*100+v)*1048576+occupied;
     let ok=checked.get(key);
     if(ok===undefined){
       const free=Array.from({length:N},(_,k)=>occupied&(1<<k)?1:-1);
       ok=!!G.path(l,i,decode(v),free);
       checked.set(key,ok)
     }
     if(!ok)return false;
     occupied|=table[i].masks[v]
   }
   return true
 }
 function visit(left,occupied){
   const low=cheaper(l,ids);
   if(low>left)return false;
   if(!low&&exitReady())return true;
   if(!left)return false;
   let key=0;for(const v of ids)key=key*84+v;
   if(seen.get(key)>=left)return false;
   if(++expanded>budget){limit=true;return false}
   seen.set(key,left);
   for(let i=0;i<ids.length;i++){
     const v=ids[i],{masks,edges}=table[i],empty=occupied^masks[v];
     for(const q of edges[v]){
       if(empty&masks[q])continue;
       ids[i]=q;path.push(i*100+q);
       if(visit(left-1,empty|masks[q]))return true;
       ids[i]=v;path.pop();if(limit)return false
     }
   }
   return false
 }
 let full=wall;
 for(let i=0;i<ids.length;i++){
   const mask=table[i].masks[ids[i]];
   if(mask===-1||full&mask)return {path:null,invalid:true,expanded};
   full|=mask
 }
 const lower=cheaper(l,ids);
 for(let depth=lower;depth<=max;depth++){
   seen.clear();const found=visit(depth,full);
   trail.push({depth,expanded,complete:!limit});
   if(found)return {path:path.slice(),expanded,lower,trail};
   if(limit)break
 }
 return {path:null,expanded,lower,limit,trail}
}
// Jika pemain membongkar seluruh kabin, kembalikan satu per satu ke tujuan teruji.
// Petak yang sudah pas dibiarkan. Angkat dulu penghalang supaya sisa penempatan pasti legal.
function recover(l,poses,turns){
 const goal=l.init.map(p=>encode(p)),steps=[];
 for(const code of l.plan)goal[Math.floor(code/100)]=code%100;
 for(let i=0;i<goal.length;i++){
   const p=poses[i];
   if(p&&encode(p)!==goal[i])steps.push(i*100+80+turns[i])
 }
 for(let i=0;i<goal.length;i++){
   if(encode(poses[i],turns[i])===goal[i])continue;
   let r=turns[i];
   while(r!==turnOf(goal[i])){
     r=(r+1)%4;steps.push(i*100+80+r)
   }
   steps.push(i*100+goal[i])
 }
 return steps
}
const api={create,make,encode,decode,turnOf,status,instructions,step,seedOk,today,solve,random,recover};
if(node)module.exports=api;else scope.Istimewa=api
})(globalThis);
