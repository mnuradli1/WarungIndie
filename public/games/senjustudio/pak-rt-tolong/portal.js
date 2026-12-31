'use strict';
// Satu pintu untuk paket web dan portable. Tidak membaca/menulis progres portal.
const Gerbang=(()=>{
  const query=new URLSearchParams(location.search);
  const mode=query.get('ggMode'),kode=query.get('ggSeed');
  const langsung=['day','friend','story','premium'].includes(mode);
  const seed=Wajah.valid(kode)?kode:'';
  const look=['senja','festival'].includes(query.get('ggLook'))?query.get('ggLook'):'classic';
  const tantangan={mode:langsung?mode:'premium',seed:seed||(langsung?'RT11':'APES11')};
  const label={day:'Tantangan harian',friend:'Tantangan teman',story:'Misi cerita',premium:'Edisi foto'};
  const file=location.protocol==='file:';
  document.documentElement.dataset.look=look;
  let ronde=null;
  const kirim=(apa,data={})=>{
    if(window.parent===window)return;
    window.parent.postMessage({type:'gg:'+apa,game:'pak-rt-tolong',...data},location.origin==='null'||file?'*':location.origin);
  };
  function mulai(mode='classic',kode=seed){
    ronde={mode,seed:kode,practice:false};kirim('start',ronde);
  }
  function momen(title,cue='trick'){
    if(ronde)kirim('moment',{...ronde,title,cue});
  }
  function hasil(success,score,title,detail){
    if(!ronde)return;
    kirim('result',{...ronde,success:!!success,score:Math.max(0,Math.floor(score)||0),title:String(title),detail:String(detail)});
    ronde=null;
  }
  window.addEventListener('message',e=>{
    if(window===parent||e.source!==parent)return;
    if(file?e.origin!=='null':location.origin==='null'||e.origin!==location.origin)return;
    const x=e.data;
    if(!x||x.type!=='gg:mix')return;
    Suara.campur(x);
  });
  return {langsung,tantangan,label,look,mulai,momen,hasil,
    siap:()=>kirim('ready'),bisu:muted=>kirim('mute',{muted}),pulang:()=>{ronde=null}};
})();
