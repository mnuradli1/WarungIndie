'use strict';
// Potongan lengan memakai koordinat tinta asli. Di sendi ada sedikit
// tumpang-tindih agar telapak tak terpisah dari manset ketika berputar.
const Panel=(()=>{
  const ruas={
    'ingat-e':[449,400,2.5,[[640,46],[444,46],[372,145],[376,244],[408,292],[397,339],[386,402],[390,461],[462,500],[532,550],[588,449],[638,424]]],
    'ingat-d':[445,352,-5,[[650,42],[420,44],[425,221],[431,277],[432,320],[416,354],[451,371],[525,371],[640,325]]],
    'ingat-b':[504,495,3.8,[[658,165],[445,176],[421,294],[410,390],[397,442],[385,491],[473,495],[519,519],[602,508],[651,459]]],
    'ingat-n':[464,530,-1.4,[[638,236],[478,243],[467,296],[452,325],[420,356],[388,403],[366,457],[343,504],[314,555],[343,577],[445,578],[518,552],[579,503],[638,479]]],
    // titik putar, sudut, potongan sisi dalam dari atas ke bawah
    'ask-d':[456,507,8,[[611,351],[470,342],[445,400],[439,451],[427,492],[464,542],[550,572],[626,564]]],
    'ask-n':[491,422,7,[[602,169],[468,168],[458,250],[432,306],[439,370],[462,397],[456,422],[484,433],[507,431],[525,397],[574,371]]],
    'ask-b':[472,429,-6,[[614,277],[518,277],[462,349],[457,391],[450,413],[501,435],[552,407],[600,395]]],
    'tagih-d':[450,374,-4,[[618,160],[469,145],[433,214],[433,298],[428,356],[422,387],[475,396],[492,372],[546,348],[610,336]]],
    'tagih-n':[532,343,5,[[617,117],[476,118],[457,189],[446,233],[423,295],[402,326],[409,366],[475,367],[521,351],[556,353],[591,318]]],
    'tagih-b':[496,470,5,[[618,92],[476,95],[443,219],[425,319],[430,407],[462,477],[474,494],[527,500],[556,463],[598,388],[618,363]]],
    'senang-d':[447,409,6,[[622,133],[506,130],[486,183],[472,280],[460,318],[430,363],[421,421],[468,450],[504,398],[613,389]]],
    'senang-e':[500,407,8,[[618,239],[517,238],[496,262],[478,318],[450,372],[461,414],[517,422],[547,355],[610,352]]]
  };
  const sizes={'ingat-e':[636,574],'ingat-d':[646,574],'ingat-b':[654,594],'ingat-n':[636,594],'ask-d':[631,618],'ask-b':[631,618],'ask-n':[623,618],'senang-d':[631,618],'senang-e':[623,618]};
  function gambar(mood,w){
    const id=mood+'-'+w;
    const img=(cls='')=>'<img class="'+cls+'" src="assets/'+id+'.webp" alt="" draggable="false">';
    const r=ruas[id];
    let inner=img();
    const [W,H]=sizes[id]||[620,610];
    if(r){
      const [x,y,deg,points]=r;
      const pt=([a,b])=>(100*a/W).toFixed(2)+'% '+(100*b/H).toFixed(2)+'%';
      const edge=points.map(pt).join(',');
      const arm='100% 0,'+edge+',100% 100%';
      const mask=points.map(([a,b])=>pt([a+(b>y-16?10:0),b-(b>y?14:0)])).join(',');
      const body='0 0,100% 0,100% '+(points[0][1]/H*100)+'%,'+mask+',100% 100%,0 100%';
      const claw='<div class="tangan" style="--poros:'+pt([x,y])+';--ayun:'+deg+'deg;--bagian:polygon('+arm+')">'+img()+'</div>';
      inner='<div class="badan" style="clip-path:polygon('+body+')">'+img()+'</div>'+claw;
    }
    const blink=kelip[id]||'';
    if(blink)inner+='<svg class="kelip" viewBox="0 0 '+W+' '+H+'">'+blink+'</svg>';
    const extra=id==='ingat-b'?'<i class="tetes sesal"></i>':id==='ingat-d'?'<i class="uap"></i>':id==='tagih-e'?'<i class="tetes"></i>':id==='tagih-b'?'<i class="tetes air"></i>':'';
    return '<div class="figur '+id+'" style="--rasio:'+W+'/'+H+'">'+inner+extra+'</div>';
  }

  const lid=(d,garis,skin='#ffb97c')=>'<path d="'+d+'" fill="'+skin+'"/><path d="'+garis+'" stroke="#21151b" stroke-width="6" fill="none" stroke-linecap="round"/>';
  const kelip={
    'ask-e':lid('M311 130Q336 87 370 137L371 159Q323 166 316 150ZM390 126Q408 90 423 127L420 144L393 146Z','M316 145Q344 154 365 146 M395 135Q410 140 417 134'),
    'ask-b':lid('M316 158Q324 112 369 147L373 174L317 184ZM380 111Q408 96 415 144L401 156L378 149Z','M323 164Q341 170 360 162 M385 142Q399 146 408 137','#ef995d'),
    'ask-n':lid('M323 151Q349 112 378 150L379 190L334 188L321 165ZM398 134Q423 108 433 153L425 172L404 171Z','M329 168Q351 179 372 168 M405 154Q414 161 425 152')
  };
  // Benda di dekat keterangan adegan mengulang gambar pada Buku Janji.
  function arah(s,i,q,reply,o){
    const j=s.j,f=s.f;
    const ingat=i===5||i===10&&j.kursi?.status==='lunas'||i===11&&j.jalan?.status==='lunas'||i===12&&j.musik?.status==='ingkar'||i===3||i===13&&!j.kas;
    const menagih=(i===7&&q.latar==='teras'||i===8&&q.latar==='banjir'||i===10&&j.kursi?.status==='ingkar'||i===11&&j.jalan?.status==='ingkar'||i===13&&j.kas);
    const mood=reply?o.muka:menagih?'tagih':ingat?'ingat':'ask';
    const latar=(reply&&o.latar)||(i===2&&f.tenda==='ramping'?'subuh':q.latar);
    let benda=['','', 'gerobak','buku','','kursi','oyen','','','buku','kursi','gerobak','','buku'][i];
    if(i===7)benda=f.terpal||latar==='putar'?'gerobak':j.kursi?'kursi':j.jalan?'gerobak':'buku';
    if(i===8&&f.kabel===false)benda='oyen';
    if((i===9||i===12)&&j.musik)benda='poster';
    const kata={e:['Aduhai!','Astagaa!'],d:['Mantap!','Aduh!'],n:['Pas!','Duh!'],b:['Gas!','Waduh!']};
    let seru=kata[q.w][mood==='kesal'?1:0];
    if(reply&&o.janji){
      const nilai=Object.values(o.janji);
      seru=nilai.includes('catat')?'Catat!':nilai.includes('ingkar')?'Lho?!':'Lunas!';
    }
    const dampak=reply&&['makam','luntur','putar','terpal','band'].includes(o.latar);
    return {mood,latar,benda,seru,dampak};
  }
  return {gambar,arah,ruas,sizes};
})();
