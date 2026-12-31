'use strict';
// Tiga benturan mengikuti jadwal kentongan di audio.js.
function bukaBab(page, i, judul, latar,tagih=false,penahan=null){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const hari=Kampung.tanggal(i);
  const el=document.createElement('button');
  el.className='bab '+latar+(tagih?' tagihan':'');
  el.type='button';el.setAttribute('aria-label',hari+'. '+judul+'. Lewati pembuka.');
  el.innerHTML=`<span class="pan" style="background-image:url('assets/${latar}.webp')"></span>
   <svg class="kentongan" viewBox="0 0 220 290" fill="none" stroke="#1c101a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <defs>
     <linearGradient id="kayu"><stop stop-color="#ab4220"/><stop offset=".2" stop-color="#ffad31"/><stop offset=".38" stop-color="#ffe17b"/><stop offset=".7" stop-color="#d37829"/><stop offset="1" stop-color="#8c351e"/></linearGradient>
    </defs>
    <g class="gantung">
     <path d="M76 -25L76 22L43 65H107L76 22" stroke-width="10"/>
     <path d="M76 -25L76 22L43 65H107L76 22" stroke="#d59241" stroke-width="3"/>
     <path d="M37 61Q70 40 112 59Q120 153 109 251C100 272 43 268 34 250Q27 160 37 61Z" fill="url(#kayu)"/>
     <path d="M35 65Q71 84 112 63M34 84Q74 103 113 82M33 219Q80 239 111 218M34 237Q72 257 109 236" stroke-width="4"/>
     <path d="M42 74L52 86L61 79L71 91L82 80L91 88L105 74M39 229L49 239L62 231L75 243L85 232L95 238L105 228" stroke-width="3"/>
     <path d="M67 105Q75 99 87 105L83 211L65 210Z" fill="#2a1516"/>
     <path d="M45 102L40 160M47 177L45 204M91 174L96 109M102 209L105 164" stroke-width="2"/>
     <path d="M56 104L51 159M58 191L57 212" stroke="#fff49a" stroke-width="4"/>
    </g>
    <g class="pemukul">
     <path d="M202 212L111 142L117 132L213 201Q216 214 202 212Z" fill="#da8730"/>
     <path d="M94 138L115 109Q118 101 136 116Q144 124 112 156Q88 152 94 138Z" fill="url(#kayu)"/>
    </g>
    <path class="gebrak" fill="#ffdc2c" d="M98 133L59 129L90 147L69 186L112 158L142 177L127 146L166 131L129 121L139 86L112 111L94 70Z"/>
   </svg>
   <span class="chapter"><span>${hari} · ${tagih?'Sore':'Hari '+Kampung.hari(i)}</span>${judul}</span>`;
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  el.tutup=()=>{
    mq.removeEventListener?.('change',el.tutup);el.remove();
  };
  el.addEventListener('click',e=>{if(e.detail>0&&penahan)penahan(e);el.tutup()});
  page.append(el);
  el.addEventListener('animationend',e=>{if(e.target===el)el.tutup()});
  mq.addEventListener?.('change',el.tutup,{once:true});
}