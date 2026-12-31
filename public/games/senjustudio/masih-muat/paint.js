const Art=(()=>{
 const {W,H,cells,door}=Angkot;
 const ink='#101a2c', paper='#fff7dd';
 const colors=['#ff8356','#65d5ff','#b4de5c','#d4a0f6','#ffd45d','#ff90ac'];
 const dark=['#ce4623','#2c8ac8','#699a36','#8859ae','#d69310','#c75174'];
 const canvas=document.getElementById('board'),c=canvas.getContext('2d');
 const bus=new Image(),atlas=new Image();
 bus.src='assets/angkot.webp';atlas.src='assets/rombongan.webp';
 const ready=Promise.all([bus.decode(),atlas.decode(),document.fonts.load('16px Lilita'),document.fonts.load('16px Bangers')]);
 const media=matchMedia('(prefers-reduced-motion:reduce)');
 let reduced=media.matches;
 media.addEventListener?.('change',()=>{reduced=media.matches});
 const PI=Math.PI;
 let unit,ox,oy,ratio,boardWidth,boardHeight,clock=0,lastDrag;
 const carry=document.getElementById('carry');
 let watchRide=null,priorFrame=0,slowFrames=0;
 function density(limit){
   ratio=Math.min(limit,devicePixelRatio||1);
   const w=Math.round(boardWidth*ratio),h=Math.round(boardHeight*ratio);
   if(canvas.width!==w)canvas.width=w;
   if(canvas.height!==h)canvas.height=h
 }
 function adapt(trip,now){
   if(trip!==watchRide){
     watchRide=trip;slowFrames=0;priorFrame=now;
     if(!trip&&ratio!==Math.min(2,devicePixelRatio||1))density(2);
     return
   }
   if(!trip||ratio<=1.5||reduced)return;
   // Pada layar rapat, ringankan raster hanya jika jeda berulang saat angkot berjalan.
   // Koordinat lantai dan ukuran CSS tetap. Setelah berhenti ketajaman kembali penuh.
   const gap=now-priorFrame;priorFrame=now;
   if(gap<=0||gap>250)return;
   slowFrames=gap>=27?slowFrames+1:Math.max(0,slowFrames-.8);
   if(slowFrames>=6)density(1.5)
 }
 function resize(){
  const rect=canvas.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  boardWidth=rect.width;boardHeight=rect.height;
  unit=Math.min(boardWidth/6.33,boardHeight/8.08);
  ox=(boardWidth-W*unit)/2-.07*unit;oy=(boardHeight-H*unit)/2+.57*unit;
  density(2);slowFrames=0
 }
 function coords(x,y){
   const b=canvas.getBoundingClientRect();
   return {x:(x-b.left-ox)/unit,y:(y-b.top-oy)/unit};
 }
 function box(g,x,y,w,h,r,col,stroke,weight=.035){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill();
  if(stroke){g.strokeStyle=stroke;g.lineWidth=weight;g.stroke()}
 }
 function dot(g,x,y,r,col,stroke,weight=.035){
  g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=col;g.fill();
  if(stroke){g.strokeStyle=stroke;g.lineWidth=weight;g.stroke()}
 }
 function line(g,pts,color,w){
  g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
  g.strokeStyle=color;g.lineWidth=w;g.stroke();
 }
 function label(g,str,x,y,s,col,font='Lilita'){
  g.save();g.translate(x,y);g.scale(.01,.01);g.font=(s*100)+'px '+font;
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(str,0,1);g.restore()
 }
 function sprite(g,id,x,y,w){
  if(atlas.naturalWidth)g.drawImage(atlas,240*(id%3),240*Math.floor(id/3),240,240,x-w/2,y-w/2,w,w);
 }

 // Mata memakai titik poros pada atlas 240 px. Kelopak, bahu, dan lutut mengikuti rem.
 const eyes=[
  [[124,111,15,7],[181,111,10,7]],[[121,127,15,8],[184,126,10,8]],
  [[116,106,16,18],[166,106,11,14]],[[119,120,13,6],[185,118,11,6]],
  [[116,139,14,8],[181,137,10,8]],[[118,113,22,23],[177,106,14,19]]
 ];
 function head(g,id,x,y,w,look,tilt,panic){
   g.save();g.translate(x,y);g.rotate(tilt);g.scale(look<-.35?-1:1,1);
   sprite(g,id,0,0,w);
   // Gambar hanya di bagian putih mata. Sorot bergerak ke arah lawan bicara.
   if(panic||Math.abs(look)>.2){
     g.scale(w/240,w/240);g.translate(-120,-120);
     for(const [ex,ey,rx,ry] of eyes[id]){
       g.save();g.translate(ex,ey);
       g.beginPath();g.ellipse(0,0,rx*1.06,ry,.02,0,PI*2);
       g.fillStyle=paper;g.fill();g.clip();
       const pupil=rx*(.26+Math.min(.5,Math.abs(look)*.53));
       dot(g,pupil,1,Math.min(ry*.93,rx*.53),ink);
       dot(g,pupil+2,-2,Math.min(ry,rx)*.18,'white');g.restore()
     }
   }
   g.restore()
 }
 function rider(g,id,beat,lean,worried,mini,look,brake,gait){
   g.save();g.translate(.5,.52);
   if(id>4){
    // Pivot at the base, with some delay between a box and a heavy bottle.
    const k=[.77,1,.54,.45,.58,.65][id-5]||.68;
    g.translate(0,.328);g.rotate(lean*.064+beat*.014+brake*.32*k);
    sprite(g,id+1,0,-.334,.811);
    if(!mini&&Math.abs(brake)>.5){
      const dir=brake>0?1:-1;
      for(let i=0;i<2;i++)line(g,[-dir*.32,-.49+i*.09,-dir*(.47-i*.04),-.54+i*.09],ink,.025)
    }
    g.restore();return
   }
   const shirt=['#f24e37','#f7f1cb','#26a496','#f6ae39','#fff3cc'][id];
   if(mini){sprite(g,id+1,0,-.015,.895);g.restore();return}
   const t=clock*5+id;
   for(const sign of [-1,1]){
    const step=sign*gait;
    g.save();g.translate(sign*.136+step*.045,.26-Math.max(0,step)*.076);
    g.rotate(sign*.18+lean*.08+step*.36);
    box(g,-.086,-.06,.19,.167,.07,id===4?'#ff9b21':'#503a37',ink,.03);
    line(g,[-.053,.069,.063,.069],'#f2ba78',.019);g.restore()
   }
   const hunch=worried?.038:0;
   g.translate(0,.283);g.rotate(lean*.103+brake*.093);g.translate(0,-.283+beat*.021+hunch);
   box(g,-.24,.009,.48,.313,.108,shirt,ink,.038);
   line(g,[-.02,.17,-.02,.298],ink,.023);
   for(const sign of [-1,1]){
    const ax=sign*(.277+.018*Math.sin(t)+.038*Math.abs(brake));
    const ay=.193-.045*sign*lean+sign*gait*.038;
    const handX=ax*.78+sign*.04*Math.abs(brake);
    const handY=ay+.042-(worried?.145:.088*Math.abs(brake))-.055*sign*gait;
    const joint=[sign*.177,.123,ax,ay,handX,handY];
    line(g,joint,ink,.148);line(g,joint,shirt,.091);
    dot(g,handX,handY,.067,id===4?'#fffbca':'#f3984b',ink,.026)
   }
   const nod=lean*.066+beat*.021+brake*.12+(worried?Math.sin(t*1.6)*.062:0);
   head(g,id+1,.026+lean*.023,-.092+beat*.011+brake*.026-hunch*.26,id===4?.70:.739,look,nod,worried);
   if(worried){
    const sign=look<0?1:-1,yy=-.315+.052*Math.sin(t*2);
    line(g,[sign*.276,yy,sign*.339,yy+.096],'#ebffff',.062);
    dot(g,sign*.339,yy+.096,.055,'#4acefa',ink,.014)
   }
   g.restore()
 }

 // Petak satu rombongan disambung menjadi satu siluet dengan tepi tinta.
 const silhouettes=new WeakMap();
 function base(g,offsets,col,inset,yoff){
   // Siluet tetap selama orientasinya sama. Wajah, sendi dan muatan bergerak terpisah.
   let library=silhouettes.get(offsets);
   if(!library){library=new Map();silhouettes.set(offsets,library)}
   let path=library.get(inset);
   if(!path){
     path=new Path2D();library.set(inset,path);
     const size=1-inset*2;
     for(const [x,y] of offsets){
       path.roundRect(x+inset,y+inset+yoff,size,size,.145);
       for(const [dx,dy] of offsets){
         if(dx===x+1&&dy===y){
           path.rect(x+.45,y+inset+yoff,1.1,size);
           if(offsets.some(([a,b])=>a===x&&b===y+1)&&offsets.some(([a,b])=>a===x+1&&b===y+1))
             path.rect(x+.55,y+.55+yoff,.9,.9)
         }
         if(dy===y+1&&dx===x)path.rect(x+inset,y+.45+yoff,size,1.1);
       }
     }
   }
   g.fillStyle=col;g.fill(path)
 }
 function piece(g,s,p,o={}){
   const id=s.id,off=s.turns[p.r];
   g.save();g.translate(p.x+.5,p.y+.5);g.scale(o.scale??1,o.scale??1);g.translate(-.5,-.5);
   g.lineJoin='round';g.lineCap='round';
   if(!o.mini)base(g,off,'#160e2266',.024,.065);
   if(o.selected||o.block)base(g,off,o.source?'#fffbcc':o.block?'#ff2a28':'#fff',.004,-.016);
   base(g,off,ink,.026,.013);base(g,off,dark[id],.064,.006);
   base(g,off,o.source?'#ffdc70':o.block?'#ffb5a2':colors[id],.065,-.036);
   for(let k=0;k<off.length;k++){
    const [x,y]=off[k],t=clock*3+id*2+k*.37;
    const beat=(o.mini?0:Math.sin(t))+(o.kick||0);
    g.save();g.translate(x,y-.026);
    rider(g,s.items[k],beat,(o.lean||0)+Math.sin(t*.7)*.19,!!o.block||!!o.tight,o.mini,
      o.look||0,(o.brake||0)*(1-.064*k),o.gait||0);
    g.restore();
   }
   if(o.mini&&off.length>1){
    dot(g,.16,.16,.13,ink,paper,.041)
   }
   if(!o.mini){
    dot(g,.171,.141,.215,ink,paper,.027);
    label(g,String(id+1),.171,.143,.33,'white');
    if(o.selected||o.block){
      for(const [x,y] of off){
        line(g,[x+.11,y+.38,x+.11,y+.68],o.source?'#934311':o.block?'#dd0223':'#fff',.035);
        line(g,[x+.3,y+.085,x+.747,y+.085],o.source?'#934311':o.block?'#dd0223':'#fff',.035)
      }
    }
   }
   g.restore();
 }
 function ticket(el,s,r){
  const b=el.getBoundingClientRect();
  if(!b.width||!b.height)return;
  const density=Math.max(1.5,Math.min(2,devicePixelRatio||1));
  const wPx=Math.ceil(b.width*density),hPx=Math.ceil(b.height*density);
  if(el.width===wPx&&el.height===hPx&&el.dataset.dir===String(r)&&atlas.naturalWidth)return;
  if(atlas.naturalWidth)el.dataset.dir=String(r);
  el.width=wPx;el.height=hPx;
  const g=el.getContext('2d'),off=s.turns[r],xs=off.map(x=>x[0]),ys=off.map(x=>x[1]);
  const w=Math.max(...xs)-Math.min(...xs)+1,h=Math.max(...ys)-Math.min(...ys)+1;
  const u=Math.min(el.width/(w+.15),el.height/(h+.15));
  g.translate(el.width/2,el.height/2);g.scale(u,u);
  piece(g,s,{r,x:-w/2-Math.min(...xs),y:-h/2-Math.min(...ys)},{mini:true});
 }

 function carryPiece(s){
   const d=s?.drag,tag=document.getElementById('liftLabel');
   carry.hidden=!d?.moving;tag.hidden=!d?.moving;
   if(!d?.moving){lastDrag=null;return}
   const r=s.turns[d.i],shape=s.l.pieces[d.i];
   if(lastDrag!==d||unit!==d.unit){
    const offsets=shape.turns[r],xs=offsets.map(a=>a[0]),ys=offsets.map(a=>a[1]);
    const w=Math.max(...xs)-Math.min(...xs)+1.32,h=Math.max(...ys)-Math.min(...ys)+1.32;
    d.sx=.16-Math.min(...xs);d.sy=.16-Math.min(...ys);d.unit=unit;
    const rect=canvas.getBoundingClientRect();
    d.left=rect.left+ox;d.top=rect.top+oy;
    d.minX=Math.min(...xs);d.maxX=Math.max(...xs);d.minY=Math.min(...ys);
    const px=ratio*unit;
    d.z=d.touch?Math.min(.79,105/(unit*Math.max(w,h))):1;
    carry.width=Math.ceil(w*px);carry.height=Math.ceil(h*px);
    d.w=w*unit*d.z;d.h=h*unit*d.z;
    carry.style.width=d.w+'px';carry.style.height=d.h+'px';
    const g=carry.getContext('2d');g.scale(px,px);
    piece(g,shape,{x:d.sx,y:d.sy,r},{lean:.55,selected:true});
    lastDrag=d
   }
   const x=d.screenX-(d.sx+.5+d.dx)*d.z*unit;
   let X=Math.min(innerWidth-d.w-4,Math.max(4,x));
   let Y=d.touch?Math.max(24,d.screenY-d.h-33):d.screenY-(d.sy+.5+d.dy)*unit;
   // Hindari menutupi kepala jika pemain memegang barang paling bawah.
   if(d.touch&&d.target){
     const p=d.target.p,top=d.top+unit*(p.y+d.minY);
     Y=Math.min(Y,Math.max(24,top-8-d.h));
     if(Y+d.h>top){
       const left=d.left+unit*(p.x+d.minX),right=d.left+unit*(p.x+d.maxX+1);
       const side=left>innerWidth-right?left-d.w-11:right+11;
       X=Math.min(innerWidth-d.w-4,Math.max(4,side))
     }
   }
   carry.style.transform='translate3d('+X+'px,'+Y+'px,0) rotate('+(d.target?0:-4)+'deg)';
   carry.style.opacity=d.touch?.96:d.target?.57:.93;
   const ang=shape.items.length>1?' · '+r*90+'°':'';
   const msg=(d.i+1)+' '+shape.name+ang;
   if(tag.textContent!==msg)tag.textContent=msg;
   tag.style.transform='translate3d('+Math.max(3,Math.min(innerWidth-123,X+d.w/2-49))+'px,'+Math.max(2,Y-24)+'px,0)';
 }

 // Satu lapisan transparan mempertahankan guratan kabin, petak dan rumah roda.
 // Gambar ulang hanya setelah aset siap, rute berubah atau ukuran layar berubah.
 const shell=document.createElement('canvas');
 let shellKey=null,bleed=0;
 function buildShell(l,scale){
   bleed=Math.ceil(scale*.34);
   shell.width=canvas.width+bleed*2;shell.height=canvas.height+bleed*2;
   const c=shell.getContext('2d');
   c.lineCap='round';c.lineJoin='round';
   c.translate(ox*ratio+bleed,oy*ratio+bleed);c.scale(scale,scale);
   box(c,-.56,-1.81,5.24,7.78,.72,'#0a112b8c');
   if(bus.naturalWidth){
    // Source 1024 x 1536. Zona kabin, lantai, dan bemper punya skala masing-masing.
    const slice=(a,b,y,h)=>c.drawImage(bus,0,a*bus.height/1536,bus.width,(b-a)*bus.height/1536,-1.57,y,7.23,h);
    slice(0,521,-2.03,2.04);slice(519,1323,-.01,5.02);slice(1321,1536,4.99,.89)
   }
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
     box(c,x+.027,y+.027,.946,.946,.092,'#fff3ca69','#69362099',.029);
     if(l.posts.includes(y*W+x)){
       box(c,x+.04,y+.04,.92,.92,.099,'#576374',ink,.05);
       box(c,x+.095,y+.092,.80,.72,.1,'#8999a5',ink,.035);
       for(let k=0;k<3;k++)line(c,[x+.26,y+.31+.143*k,x+.74,y+.31+.143*k],ink,.055);
       for(const xx of [.16,.84])for(const yy of [.16,.73])dot(c,x+xx,y+yy,.031,paper,ink,.017)
     }else dot(c,x+.5,y+.5,.036,'#92583a8c')
   }
   // Anak tangga dan marka pintu selalu mengikuti dua baris jalur keluar.
   const top=door[0];
   box(c,4.01,top,.656,2,.085,'#3c5260',ink,.048);
   for(let j=0;j<10;j++)line(c,[4.086,top+.12+j*.192,4.585,top+.12+j*.192],'#79939b',.057);
   for(let y of [top,top+2])line(c,[4.02,y,4.74,y],'#ffdc45',.082);
   box(c,4.007,1.789,1.118,.419,.055,ink);
   label(c,'PINTU',4.57,2.014,.292,'#ffde47','Bangers');
 }
 function vehicle(l,ride,stuck,glance,passenger){
   const scale=unit*ratio;
   const key=[l.n,unit,ratio,boardWidth,boardHeight,bus.naturalWidth,document.fonts.status].join('/');
   if(shellKey!==key){buildShell(l,scale);shellKey=key}
   c.save();
   c.drawImage(shell,(-bleed-ox*ratio)/scale,(-bleed-oy*ratio)/scale,shell.width/scale,shell.height/scale);
   c.save();c.translate(3.06,-.53);
   box(c,-.44,-.1,.88,.44,.18,'#ffdda5',ink,.042);
   c.save();c.rotate(-.13+ride*.17+.025*Math.sin(clock*2));
   head(c,0,-.025-.073*glance,-.184,.86,-glance,-glance*.095,stuck);c.restore();
   c.translate(.015,.253);c.scale(1,.44);c.rotate(ride*.3+.08*Math.sin(clock*1.5));
   dot(c,0,0,.353,'#0000',ink,.115);
   line(c,[-.32,-.1,0,.042,.32,-.1],ink,.074);line(c,[0,.04,0,.32],ink,.073);
   for(const sign of [-1,1]){
     c.save();c.translate(sign*.33,.02);c.scale(1,2.05);
     dot(c,0,0,.104,'#ffab59',ink,.039);line(c,[-.034,-.037,-.03,.009],'#ac521c',.015);c.restore()
   }
   c.restore();
   box(c,.19,-.705,1.27,.5,.083,ink,'#fff3c4',.026);
   label(c,'RT  11',.825,-.44,.362,'#ffce34','Bangers');
   if(glance>.03){
     c.save();c.globalAlpha=glance;
     box(c,.12,-.82,1.48,.68,.14,'#132a3e','#ffe7ae',.035);
     box(c,.184,-.75,1.35,.54,.10,'#93e2ed');c.clip();
     sprite(c,passenger+1,.86,-.376+glance*.04,1.06);
     line(c,[.182,-.24,.5,-.77],'#fffbdb99',.13);
     line(c,[.314,-.22,.647,-.77],'#fffbdb99',.037);
     c.restore()
   }
   for(const n of [1,2]){
    const x=4.13+.056*Math.sin(clock*5),y=n+.5;
    const a=[x,y-.245,x+.29,y,x,y+.245];line(c,a,ink,.18);line(c,a,stuck?'#ff6848':'#ffdb2e',.103)
   }
   c.restore()
 }

 function cross(g,x,y,r=.203){
   g.save();g.translate(x,y);
   dot(g,0,0,r+.055,ink);dot(g,0,0,r,'#b71919','#fff5df',.029);
   const k=r*.485;line(g,[-k,-k,k,k],paper,.061);line(g,[-k,k,k,-k],paper,.061);
   g.restore()
 }
 function guide(l,i,obj,show=false){
   const {p,ok,hits=[]}=obj;
   const off=cells(l,i,p),cutOff=!!obj.entry&&!ok;
   c.save();
   for(const [x,y] of off){
     const hit=hits.some(h=>h.x===x&&h.y===y);
     const col=hit?'#8e1412':cutOff?'#873b0d':'#04513d';
     c.globalAlpha=show?.94:hit?.87:.72;
     box(c,x+.031,y+.031,.938,.938,.09,hit?'#ff876a':cutOff?'#ffcb69':'#8dffc8',col,.051);
     c.setLineDash([.1,.054]);box(c,x+.115,y+.115,.77,.77,.06,'#ffffff30',col,.027);c.setLineDash([]);
     c.globalAlpha=1;
     if(hit)cross(c,x+.5,y+.51,.24);
     else if(x!==p.x||y!==p.y){
       if(!show&&!cutOff)line(c,[x+.34,y+.52,x+.45,y+.64,x+.674,y+.383],col,.067)
     }
   }
   if(obj.entry&&!ok){
     for(const h of hits)if(!off.some(([x,y])=>x===h.x&&y===h.y))cross(c,h.x+.5,h.y+.5,.20);
     cross(c,4.33,1.5,.267)
   }
   const dx=p.x+.5,dy=p.y+.5;
   if(cutOff){dot(c,dx,dy,.226,ink,paper,.028);label(c,'!',dx,dy+.006,.335,'#ffd54a')}
   else if(!hits.some(h=>h.x===p.x&&h.y===p.y)){
     if(off.length>1){
       // Arah dari kepala menuju bawaan pertama.
       c.save();c.translate(dx,dy);c.rotate(Math.atan2(off[1][1]-p.y,off[1][0]-p.x));
       line(c,[-.19,0,.185,0],ink,.076);
       line(c,[.03,-.164,.188,0,.03,.164],ink,.076);c.restore()
     }else dot(c,dx,dy,.116,'#055740',paper,.038)
   }
   dot(c,p.x+.169,p.y+.146,.226,ink,paper,.036);
   label(c,String(i+1),p.x+.169,p.y+.153,.325,paper);
   c.restore()
 }
 function trail(item,now,poses){
   const pts=item.points;
   if(!pts.length)return;
   const ok=item.ok,accent=ok?'#6affa6':'#ffd550';
   // Jalur mengikuti tepi bawah kepala. Ruang mata dan label pintu tetap terbuka.
   const coords=pts.map((p,k)=>{
     const vertical=k>0&&p.y!==pts[k-1].y||k+1<pts.length&&p.y!==pts[k+1].y;
     return [Math.min(4.36,p.x+(vertical?.833:.54)),p.y+(p.x>=4?.50:.808)]
   });
   const tip=coords.at(-1),hits=item.hits||[];
   c.save();
   if(coords.length>1){
     for(let k=1;k<coords.length;k++){
       const [x,y]=coords[k-1],[X,Y]=coords[k];
       if(x===X&&y===Y)continue;
       const color=accent;
       line(c,[x,y,X,Y],ink,.164);
       line(c,[x,y,X,Y],color,.085);
       c.save();c.translate((x+X)/2,(y+Y)/2);c.rotate(Math.atan2(Y-y,X-x));
       const arrow=[-.102,-.128,.025,0,-.102,.128];
       line(c,arrow,ink,.15);line(c,arrow,color,.067);c.restore()
     }
     if(!reduced){
       const at=((now%2000)/2000)*(coords.length-1);
       const i=Math.min(coords.length-2,Math.floor(at)),k=at-i;
       const a=coords[i],b=coords[i+1];
       if(a&&b)dot(c,a[0]*(1-k)+b[0]*k,a[1]*(1-k)+b[1]*k,.092,paper,ink,.024)
     }
   }
   if(ok){
     dot(c,tip[0],tip[1],.244,'#02654c',ink,.05);
     line(c,[tip[0]-.11,tip[1],tip[0]-.04,tip[1]+.09,tip[0]+.12,tip[1]-.096],'white',.066)
   }else{
     if(item.reason==='tall'){
       const y=pts[0].y;
       for(const off of [1,3])line(c,[3.86,off,4.74,off],'#c92215',.077);
       cross(c,4.34,y>2?2.51:1.49,.242)
     }
     for(const {x,y,id} of hits){
       box(c,x+.034,y+.034,.932,.932,.119,'#ff4b241d',paper,.092);
       box(c,x+.034,y+.034,.932,.932,.119,'#0000','#a81e10',.054);
       if(item.bump){
         const last=pts.at(-1);
         const dx=item.bump.x-last.x,dy=item.bump.y-last.y;
         c.save();c.translate(x+.5-dx*.51,y+.5-dy*.51);c.rotate(Math.atan2(dy,dx));
         const shift=reduced?0:Math.sin(clock*6)*.036;
         c.translate(shift,0);
         const head=[-.086,-.127,.051,0,-.086,.127],stem=[-.235,0,0,0];
         line(c,stem,ink,.15);line(c,head,ink,.15);
         line(c,stem,'#ffb43e',.079);line(c,head,'#ffb43e',.079);c.restore()
       }
       if(poses[id]?.x===x&&poses[id]?.y===y){
         dot(c,x+.17,y+.14,.22,ink,paper,.029);label(c,String(id+1),x+.17,y+.146,.337,paper)
       }
       cross(c,x+.779,y+.769,.179)
     }
   }
   c.restore()
 }
 function lesson(){
   const v=.56+.24*Math.sin(clock*4);
   c.save();c.globalAlpha=v;
   box(c,2.035,1.035,1.93,.93,.14,'#fff9cd','#132235',.046);
   c.setLineDash([.087,.065]);
   box(c,2.119,1.116,1.762,.768,.086,'#ffc83c','#704117',.025);c.setLineDash([]);
   c.globalAlpha=.94;
   dot(c,2.5,1.5,.208,ink,paper,.025);label(c,'1',2.5,1.51,.313,paper);
   // A small footprint for Ucup's water jug.
   sprite(c,6,3.45,1.5,.634);
   c.restore()
 }
 function along(pts,u){
   if(pts.length===1)return pts[0];
   const index=Math.min(.999999,Math.max(0,u))*(pts.length-1),k=Math.floor(index),w=index-k;
   const a=pts[k],b=pts[k+1];
   return {x:a.x+(b.x-a.x)*w,y:a.y+(b.y-a.y)*w,r:a.r}
 }

 function paint(state,now){
  if(!unit)return;
  const {l,poses,selected,drag,hint,hover,sim,blocked,fx,preview,arrival}=state;
  adapt(sim,now);
  clock=reduced?0:now/1000;
  const t=Math.max(0,now-fx.t),bounce=reduced?0:Math.exp(-t/168)*Math.sin(t/44);
  const driving=sim?.phase==='drive',bad=sim?.phase==='stuck',walk=sim?.phase==='walk';
  const review=preview?.item;
  const problem=bad?sim.fail:review?!review.ok&&review:blocked;
  const activeId=sim?.i??review?.i;
  const cause=problem?.blockers?.[0];
  const accel=reduced?0:driving?Math.sin(sim.u*PI):0;
  const hit=reduced?0:bad?Math.sin(sim.u*30)*Math.exp(-sim.u*5):0;
  const ride=accel*Math.sin(clock*21);
  // Gerakan rem berlanjut sesaat setelah kendaraan berhenti.
  const impulse=reduced||!sim?0:driving?Math.max(0,(sim.u-.72)/.28):Math.cos(sim.u*17)*Math.exp(-sim.u*7);
  const glance=reduced?0:bad||blocked?1:driving?Math.min(1,sim.u*2.2):walk?Math.max(0,1-sim.u*2):0;
  const inMirror=problem?.stuck??activeId??selected;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
  c.translate(ox*ratio,oy*ratio);c.scale(unit*ratio,unit*ratio);
  c.save();c.lineCap='round';c.lineJoin='round';
  // Papan hanya boleh bergoyang saat input posisi terkunci.
  if(sim&&!reduced){
    c.translate(2,2);c.rotate(ride*.017+hit*.026);
    c.translate(-2+hit*.107,-2+Math.abs(ride)*.096-accel*.139+impulse*.06)
  }
  vehicle(l,ride,!!problem,glance,l.pieces[inMirror]?.items[0]??1);
  if(accel>.03){
   c.save();c.globalAlpha=.75*accel;
   for(let k=0;k<13;k++){
     const x=k%2?-1.065+(k%5)*.066:4.78+(k%5)*.056;
     const y=-2.7+((clock*22+k*2.13)%8.8);
     line(c,[x,y,x+.01,y+.33+(k%4)*.24],k%3?paper:'#ffcf3d',.018+k%3*.009)
   }
   c.restore()
  }
  if(!l.n&&!sim&&!review&&!state.moves&&!state.hints&&!drag&&!hover&&selected===0)lesson();
  const filled=poses.filter(Boolean).length;
  for(let i=poses.length-1;i>=0;i--){
    const p=poses[i];
    if(!p||activeId!==undefined&&i<activeId)continue;
    if(i===sim?.i&&walk||arrival?.i===i)continue;
    const focus=!!problem&&(i===(problem.stuck??problem.i)||problem.blockers?.includes(i));
    const other=poses[i===cause?problem?.stuck??problem?.i:cause];
    const lookAt=other?Math.sign(other.x-p.x)||Math.sign(other.y-p.y):1;
    const active=!sim&&(review?i===review.i:i===selected);
    const nudge=fx.i===i?bounce:.19*bounce;
    c.save();
    if(drag?.moving&&i===drag.i)c.globalAlpha=.28;
    else if(review&&i!==review.i&&!focus)c.globalAlpha=.59;
    else if(!review&&blocked?.points&&i<blocked.stuck&&!hover&&!drag&&!hint)c.globalAlpha=.24;
    const jolt=focus&&!reduced?Math.sin(clock*16+i)*.21:0;
    const look=focus?lookAt*(.76+.2*Math.sin(clock*6)):driving?Math.sin(clock*3+i*2)*.26:0;
    const start=bad&&sim.i===i&&sim.path.length>1&&!reduced?along(sim.path,Math.min(1,sim.u*2.7)):p;
    piece(c,l.pieces[i],start,{selected:active,block:focus,source:focus&&i===(problem.stuck??problem.i)&&problem.blockers?.length,scale:1+.039*nudge,kick:nudge*2-ride,
      lean:ride*1.51+hit*2.2+nudge+jolt,tight:filled>=4&&driving,brake:impulse,look});
    c.restore()
  }
  if(walk||arrival){
    const pts=walk?sim.path:arrival.points;
    const i=walk?sim.i:arrival.i;
    const u=walk?sim.u:Math.max(0,Math.min(1,(now-arrival.t)/510));
    const w=u*(pts.length-1);
    const p=along(pts,reduced?0:u);
    const fade=walk?Math.max(0,(u-.78)/.22):Math.max(0,(.22-u)/.22);
    c.save();c.globalAlpha=1-fade;
    piece(c,l.pieces[i],p,{scale:reduced?1:1-fade*.27,lean:reduced?0:Math.cos(w*PI),kick:reduced?0:-Math.abs(Math.sin(PI*w))*2,
      gait:reduced?0:Math.cos(PI*w),look:walk?.73:-.7,brake:impulse});c.restore()
  }
  if(review)trail(review,now-preview.t,poses);
  else if(!sim){
    if(blocked?.points&&!hover&&!drag&&!hint)trail(blocked,now,poses);
    if(hint&&!drag?.moving)guide(l,hint.i,{p:hint.p,ok:true},true);
    if(drag?.moving&&drag.target)guide(l,drag.i,drag.target);
    else if(hover&&!hint)guide(l,selected,hover);
    else if(state.refused&&!drag&&!hint&&!blocked)guide(l,state.refused.i,state.refused)
  }else if(bad&&sim.u>.4)trail(sim.fail,now,poses);
  if(t<450&&fx.pos&&!reduced&&!review&&!arrival&&!sim){
    const k=t/450;
    c.save();c.globalAlpha=1-k;
    for(let i=0;i<9;i++){
     const a=PI*2*i/9,r=.48+k*.57;
     c.save();c.translate(fx.pos.x+.5+Math.cos(a)*r,fx.pos.y+.5+Math.sin(a)*r+k*k*.2);
     c.rotate(a+1.2*k);box(c,0,0,.14,.07,.012,i%2?paper:'#ffd336',ink,.013);c.restore();
    }
    c.restore()
  }
  c.restore();carryPiece(state)
 }
 return {canvas,resize,coords,ticket,paint,colors,ready,get reduced(){return reduced}};
})();
