// Semua koordinat relatif ke kepala rombongan. Pintu selebar dua petak.
(function(scope){
'use strict';
const W=4,H=5, door=[1,2];
const names=['Bu Tini','Ucup','Pak RT','Aya','Si Jago','Galon','Kipas','Paket','Buah','Koper','Rantang','Kue'];
const shapes={
 i:[[0,0]], d:[[0,0],[1,0]], l:[[0,0],[1,0],[0,1]],
 r:[[0,0],[1,0],[2,0]], t:[[0,0],[-1,0],[1,0],[0,1]],
 o:[[0,0],[1,0],[0,1],[1,1]], s:[[0,0],[-1,0],[0,1],[1,1]],
 j:[[0,0],[1,0],[2,0],[0,1]], z:[[0,0],[1,0],[0,1],[-1,1]],
 u:[[0,0],[1,0],[2,0],[0,1],[2,1]]
};
const sets=[
 ['Pasar Pagi',['d15','i4','d07'], [], [null,null,[0,3,0]],'Angkut semuanya! Nomor 1 turun dulu lewat pintu kanan.'],
 ['Titip Galon',['i5','l369','d25','d04'],[16,19],[], 'Ketuk Putar untuk mengubah arah bawaan.'],
 ['Buru-buru',['l086','d17','r325','i4'],[3,16,19],[], 'Tiga sejajar? Posisikan mendatar supaya bisa lewat pintu.'],
 ['Gang Sempit',['d26','l175','o3498','l065'],[0,12,19],[], 'Kotak besi itu rumah roda. Tak bisa digeser!'],
 ['Paket Kilat',['r177','t3586','i4','l095','d26'],[0,3,16],[], 'Sekali turun, bawaan harus ikut. Jangan sampai nyangkut.'],
 ['Ayam Kabur',['i4','s3895','l147','d06','o2587'],[12,19],[], 'Si Jago dulu! Jangan kasih dia waktu buat kabur.'],
 ['Oper Angkot',['l076','t2689','i5','d34','j1795'],[3,13,19],[], 'Saat turun boleh geser ke segala arah, tapi tak bisa putar.'],
 ['Bawa Oleh-oleh',['o3577','d14','z0796','i4','l275','d55'],[0,19],[], 'Jangan lupa celah di samping pintu, Bang.'],
 ['Kejar Setoran',['l054','s1775','r367','i4','d67','t2489'],[3,19],[], 'Bentuk meliuk butuh ruang ekstra buat geser.'],
 ['Rame-rame',['l078','d15','j2476','u37568','d55','i4'],[0,3],[], 'Aya bawa seisi warung. Sisakan tempat di pintu!'],
 ['Pulang Arisan',['l054','d56','d45','o2587','s3786','r167'],[0,16],[], 'Coba susun dari nomor paling besar di bagian dalam.'],
 ['Terminal Apes',['l175','l056','o3498','l475','l257','o6579'],[],[], 'Rit terakhir! Semua petak terisi, semua harus bisa turun.']
];
// Nomor 1 turun di halte sambungan. Nomor terakhir baru naik di sana.
const bonus=[
 ['Titip Kursi',['d15','l076','d28','i3'],[16,19],[null,null,[0,3,0]], 'Ucup turun dulu. Sisakan jalur dari pintu untuk Aya.','Warung'],
 ['Koper Susulan',['l347','r167','o2587','d56','d09'],[0,16,19],[], 'Bu Tini naik membawa koper. Dua petak kosong belum tentu bisa dijangkau!','Pos RT'],
 ['Galon Terakhir',['l358','l179','o0678','d45','d57','l295'],[16,19],[], 'Pak RT bawa galon dan koper! Sisakan ruang berbentuk L dekat pintu.','Gapura']
];
const routes=sets.concat(bonus);
function level(n,custom){
 const [title,list,posts,start,tip,stop]=custom||routes[n];
 const pieces=list.map((code,i)=>{
   const items=code.slice(1).split('').map(c=>parseInt(c,36));
   const turns=[shapes[code[0]]];
   for(let k=1;k<4;k++)turns.push(turns[k-1].map(([x,y])=>[-y,x]));
   const options=[], seen=new Set();
   for(let r=0;r<4;r++)for(let y=0;y<H;y++)for(let x=0;x<W;x++){
     const mask=turns[r].map(([a,b])=>x+a<0||x+a>=W||y+b<0||y+b>=H?-1:x+a+W*(y+b));
     if(mask.includes(-1))continue;
     const key=mask.sort((a,b)=>a-b).join();
     if(!seen.has(key)){options.push({x,y,r});seen.add(key)}
   }
   return {name:names[items[0]],items,turns,options,id:i};
 });
 const init=pieces.map((_,i)=>start[i]?{x:start[i][0],y:start[i][1],r:start[i][2]}:null);
 return {n,title,pieces,posts,init,tip,stop,join:stop?pieces.length-1:null};
}
function range(l,phase=0){
 if(l.join===null)return [0,l.pieces.length];
 return phase===0?[0,l.join]:[1,l.pieces.length];
}
function cells(l,i,p){
 return l.pieces[i].turns[p.r].map(([a,b])=>[p.x+a,p.y+b]);
}
function clamp(l,i,p){
 const c=cells(l,i,p),xs=c.map(([x])=>x),ys=c.map(([,y])=>y);
 return {...p,x:p.x-Math.min(0,...xs)-Math.max(0,Math.max(...xs)-W+1),
 y:p.y-Math.min(0,...ys)-Math.max(0,Math.max(...ys)-H+1)};
}
function occupied(l,poses,skip=-1){
 const a=Array(W*H).fill(-1);
 for(const k of l.posts)a[k]=-2;
 poses.forEach((p,i)=>{if(p&&i!==skip)for(const [x,y] of cells(l,i,p))a[x+y*W]=i});
 return a;
}
function fits(l,i,p,occ){
 return l.pieces[i].turns[p.r].every(([a,b])=>{
  let x=p.x+a,y=p.y+b;
  return x>=0&&x<W&&y>=0&&y<H&&occ[x+y*W]===-1;
 });
}
// Translasi satu petak. Bagian yang menonjol ke luar juga harus di mulut pintu.
function path(l,i,p,occ){
 const offsets=l.pieces[i].turns[p.r];
 const dy=offsets.map(c=>c[1]);
 if(Math.max(...dy)-Math.min(...dy)>=door.length)return null;
 const q=[{x:p.x,y:p.y,from:-1}];
 const visited=new Set([p.x+p.y*10]);
 for(let j=0;j<q.length;j++){
   const cur=q[j];
   if(offsets.every(([a])=>cur.x+a>=W)){
     const points=[];
     for(let k=j;k>=0;k=q[k].from)points.unshift({x:q[k].x,y:q[k].y,r:p.r});
     return points;
   }
   for(const [a,b] of [[1,0],[0,-1],[0,1],[-1,0]]){
     const x=cur.x+a,y=cur.y+b,key=x+y*10;
     if(visited.has(key)||x<0||y<0||y>=H||x>W+3)continue;
     visited.add(key);
     if(offsets.every(([dx,dy])=>{
       let X=x+dx,Y=y+dy;
       return X>=0&&Y>=0&&Y<H&&(X<W?occ[X+W*Y]===-1:door.includes(Y));
     }))q.push({x,y,from:j});
   }
 }
 return null;
}
// Benturan dibaca dari peta yang sama dengan gerakan.
function impacts(l,i,p,occ,exit=false){
 const hits=[];
 for(const [x,y] of cells(l,i,p)){
   if(exit&&x>=W&&door.includes(y))continue;
   const id=x<0||x>=W||y<0||y>=H?-3:occ[x+y*W];
   if(id!==-1)hits.push({x,y,id})
 }
 return hits
}
function checkStep(l,poses,i){
 const p=poses[i],occ=occupied(l,poses,i);
 if(!p)return {i,ok:false,points:[],hits:[],blockers:[],reason:'missing'};
 const points=path(l,i,p,occ);
 if(points)return {i,ok:true,points,hits:[],blockers:[],reason:null};
 const ys=cells(l,i,p).map(c=>c[1]);
 if(Math.max(...ys)-Math.min(...ys)>=door.length){
   const hits=cells(l,i,p).filter(([,y])=>!door.includes(y)).map(([x,y])=>({x,y,id:-3}));
   return {i,ok:false,points:[p],hits,blockers:[],reason:'tall'}
 }
 // Sisakan sebanyak mungkin rombongan lain, lalu cari lintasan terpendek.
 // Rute tembus hanya dipakai untuk menemukan sentuhan pertama. Jangan animasikan sesudah itu.
 const ids=poses.flatMap((v,k)=>v&&k!==i?[k]:[]);
 const wall=occ.map(v=>v===-2?-2:-1);
 const wheel=!path(l,i,p,wall);
 let best=null,cost=Infinity;
 for(let mask=wheel?0:1;mask<(1<<ids.length);mask++){
   const removed=ids.filter((_,b)=>mask&(1<<b));
   if(removed.length>cost)continue;
   const relaxed=occ.map(k=>(wheel&&k===-2)||removed.includes(k)?-1:k);
   const candidate=path(l,i,p,relaxed);
   if(candidate&&(removed.length<cost||candidate.length<best.length)){
     best=candidate;cost=removed.length
   }
 }
 if(!best)throw new Error('Tidak ada jalur di kabin kosong');
 const j=best.findIndex(q=>impacts(l,i,q,occ,true).length);
 const hits=impacts(l,i,best[j],occ,true);
 const blockers=[...new Set(hits.filter(h=>h.id>=0).map(h=>h.id))];
 return {i,ok:false,reason:wheel?'post':'blocked',points:best.slice(0,j),bump:best[j],hits,blockers};
}
function boarding(l,poses,p){
 const i=l.join;
 if(i===null||!p)return {ok:false,reason:'missing',hits:[],points:[]};
 // Selalu periksa kabin sesudah nomor 1 turun, juga jika pemanggil masih memegang susunan awal.
 const temp=poses.slice();temp[0]=null;
 const hits=impacts(l,i,p,occupied(l,temp,i));
 if(hits.length)return {ok:false,reason:'collision',hits,points:[]};
 temp[i]=p;
 const report=checkStep(l,temp,i);
 return {...report,points:report.ok?report.points.slice().reverse():[]}
}
function simulate(l,poses,phase=0){
 const left=poses.slice(),steps=[],checks=[];
 const [start,end]=range(l,phase);
 const stop=l.join!==null&&!phase?1:end;
 if(start)left[0]=null;
 if(stop===1)left[l.join]=null;
 // Saat lanjut setelah muat ulang, periksa kembali jalan masuk.
 if(start){
   const entry=boarding(l,left,left[l.join]);
   if(!entry.ok)return {...entry,stuck:l.join,steps,checks,reason:'entry',blockers:entry.blockers||[]}
 }
 for(let i=start;i<stop;i++){
   const item=checkStep(l,left,i);
   checks.push(item);
   if(!item.ok)return {...item,stuck:i,steps,checks,route:item.points};
   steps.push(item.points);
   left[i]=null
 }
 return {steps,checks,stuck:-1,transfer:stop===1};
}
function preview(l,poses,phase=0,at=0){
 return simulate(l,poses,phase).checks[at]||null
}
const same=(a,b)=>a===b||Boolean(a&&b&&a.x===b.x&&a.y===b.y&&a.r===b.r);
// Susun dari nomor besar ke kecil. Setiap pencarian memeriksa apakah
// sisa rombongan masih memungkinkan penumpang berikutnya turun.
function solve(l,fixed=[],budget=85000,phase=0){
 const pos=l.pieces.map(()=>null), seen=new Set();
 const options=l.pieces.map((s,i)=>fixed[i]?[fixed[i]]:s.options.slice().sort((a,b)=>{
   // Rombongan yang baru naik cenderung bisa masuk di sisi pintu.
   const flip=i===l.join&&l.n>12?-1:1;
   return flip*(a.x-b.x)*2+(Math.abs(b.y-1.5)-Math.abs(a.y-1.5))
 }));
 let count=0,after=null;
 function rec(i){
   if(i<0)return true;
   if(l.join!==null&&i===0){
     const entrant=pos[l.join];
     if(!path(l,l.join,entrant,occupied(l,pos,l.join)))return false;
     // Rombongan baru bisa mengisi bekas tempat nomor satu.
     if(phase){after=pos.slice();return true}
     pos[l.join]=null;
     const before=occupied(l,pos);
     for(const p of options[0]){
       if(!fits(l,0,p,before))continue;
       if(++count>budget)break;
       if(!path(l,0,p,before))continue;
       after=pos.slice();after[l.join]=entrant;pos[0]=p;return true;
     }
     pos[l.join]=entrant;return false
   }
   const occ=occupied(l,pos);
   const mask=occ.reduce((m,v,k)=>v!==-1?m|(1<<k):m,0);
   const entry=l.join===null?0:occ.reduce((m,v,k)=>v===l.join?m|(1<<k):m,0);
   const key=i+'|'+mask+'|'+entry;
   if(seen.has(key))return false;
   seen.add(key);
   for(const p of options[i]){
    if(!fits(l,i,p,occ))continue;
    if(++count>budget)return false;
    if(!path(l,i,p,occ))continue;
    pos[i]=p;
    if(rec(i-1))return true;
    pos[i]=null;
   }
   return false;
 }
 const found=rec(pos.length-1);
 return {solution:found?pos:null,after,count};
}
const api={W,H,door,names,sets,bonus,routes,level,range,cells,clamp,occupied,fits,path,impacts,checkStep,boarding,preview,simulate,solve,same};
if(typeof module!=='undefined')module.exports=api;
else scope.Angkot=api;
})(globalThis);
