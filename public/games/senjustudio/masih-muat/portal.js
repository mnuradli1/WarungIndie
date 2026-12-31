// Jembatan katalog. Tidak membaca data pemain ataupun memerlukan katalog saat main sendiri.
const Portal=(()=>{
 'use strict';
 const params=new URLSearchParams(location.search.replaceAll('&amp;','&'));
 const raw=params.get('ggMode'),querySeed=params.get('ggSeed');
 const mode=['day','friend','story','premium'].includes(raw)?raw:'classic';
 const seed=Istimewa.seedOk(querySeed)?querySeed:mode==='day'?Istimewa.today():mode==='friend'?'KAWAN11':mode==='classic'?'':'RT11';
 const look=['senja','festival'].includes(params.get('ggLook'))?params.get('ggLook'):'classic';
 document.documentElement.dataset.look=look;
 const embedded=window.parent!==window,file=location.protocol==='file:';
 const sent=new Set();
 const emit=(event,data={})=>{
   if(!embedded)return;
   window.parent.postMessage({type:'gg:'+event,game:'masih-muat',...data},
     location.origin==='null'||file?'*':location.origin)
 };
 window.addEventListener('message',e=>{
   if(!embedded||e.source!==window.parent||e.data?.type!=='gg:mix')return;
   if(file?e.origin!=='null'&&e.origin!=='file://':e.origin!==location.origin||e.origin==='null')return;
   SFX.mix(e.data)
 });
 const info=s=>({mode:s.challenge?.mode||'classic',seed:s.challenge?.seed||(mode==='classic'?seed:'')});
 function start(s){
   sent.clear();s.reported=false;
   emit('start',{...info(s),title:s.l.title})
 }
 function moment(s,cue,title){
   if(sent.has(title))return;
   sent.add(title);emit('moment',{...info(s),title,cue})
 }
 function finish(s,success,score,title,detail){
   if(s.reported)return;
   s.reported=true;
   emit('result',{...info(s),success:!!success,score:Math.max(0,Math.round(score)||0),title,detail,practice:false})
 }
 let current=()=>null;
 const backdrop=new Image();backdrop.src='assets/pasar.webp';
 const $=id=>document.getElementById(id);
 function ready(getState){
   current=getState;
   Promise.allSettled([Art.ready,backdrop.decode(),$('bang').decode(),document.fonts.ready]).then(()=>emit('ready'))
 }
 function draw(g,w,h){
   if(!g||!(w>0&&h>0))return;
   const s=current(),canvas=Art.canvas,wide=w>=h*1.10;
   const m=Math.min(w,h),ink='#101b2c',paper='#fff5d5',yellow='#ffce2f';
   g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
   g.globalCompositeOperation='source-over';g.fillStyle='#223342';g.fillRect(0,0,w,h);
   if(backdrop.naturalWidth){
     const k=Math.max(w/backdrop.naturalWidth,h/backdrop.naturalHeight);
     const W=k*backdrop.naturalWidth,H=k*backdrop.naturalHeight;
     g.drawImage(backdrop,(w-W)/2,(h-H)/2,W,H)
   }
   g.fillStyle=look==='senja'?'#5c224175':look==='festival'?'#05263475':'#09142861';
   g.fillRect(0,0,w,h);g.lineJoin='round';g.textBaseline='middle';g.textAlign='center';
   function text(str,x,y,max,size,color=paper,font='Lilita',edge=false){
     g.font=size+'px '+font+',sans-serif';
     if(edge){g.lineWidth=size*.14;g.strokeStyle=ink;g.strokeText(str,x,y,max)}
     g.fillStyle=color;g.fillText(str,x,y,max)
   }
   function slab(x,y,W,H,color=paper){
     g.fillStyle=color;g.strokeStyle=ink;g.lineWidth=m*.007;
     g.beginPath();g.roundRect(x-W/2,y-H/2,W,H,m*.027);g.fill();g.stroke()
   }
   function face(x,y,size){
     const inset=$('closeUp');
     if(s?.sim&&!inset.hidden){g.drawImage(inset,x-size/2,y-size/2,size,size);return}
     const img=$('bang');if(!img.naturalWidth)return;
     g.drawImage(img,x-size/2,y-size/2,size,size*img.naturalHeight/img.naturalWidth)
   }
   if(!s){
     face(w/2,h*.35,m*.53);
     text('MASIH MUAT, BANG!',w/2,h*.72,w*.87,m*.135,yellow,'Bangers',true);
     text(mode==='classic'?'Kampung Apes · RT 11':'Rute Istimewa · '+seed,w/2,h*.86,w*.8,m*.058,paper,'Lilita',true);
     g.restore();return
   }
   const isJob=!!s.challenge,title=$('title').textContent,dialog=$('modal').open;
   const action=dialog?$('heading')?.textContent:!$('pop').hidden?$('pop').textContent:s.preview?'Cek Jalur':s.sim?'Berangkat!':isJob?'Rute Istimewa':'Masih Muat, Bang!';
   const caption=dialog?$('content').querySelector('p')?.textContent||$('advice').textContent:$('advice').textContent;
   const rect=Art.replayRect(),usable=wide?w*.58:w*.995;
   const scale=Math.min(usable/rect.w,(wide?h*.975:h*.684)/rect.h);
   const cw=rect.w*scale,ch=rect.h*scale;
   const cx=wide?w*.303:w/2,cy=wide?h*.5:h*.446;
   const x=cx-cw/2,y=cy-ch/2;
   g.drawImage(canvas,rect.x,rect.y,rect.w,rect.h,x,y,cw,ch);
   const carry=$('carry');
   if(!carry.hidden&&carry.width){
     const c=canvas.getBoundingClientRect(),a=carry.getBoundingClientRect();
     if(c.width&&c.height){
       const dx=canvas.width*scale/c.width,dy=canvas.height*scale/c.height;
       g.drawImage(carry,x-rect.x*scale+(a.x-c.x)*dx,y-rect.y*scale+(a.y-c.y)*dy,a.width*dx,a.height*dy)
     }
   }
   const tx=wide?w*.786:w*.5,max=wide?w*.37:w*.91;
   const label=isJob?'Target '+s.l.minimum+' · '+s.moves+' langkah':$('episode').textContent+' · '+$('load').textContent;
   if(wide){
     text(title,tx,h*.096,max,m*.091,yellow,'Bangers',true);
     face(tx,h*.34,m*.34);
     text(action,tx,h*.545,max,m*.076,paper,'Bangers',true);
   }else{
     text(title,w/2,h*.056,w*.77,m*.079,yellow,'Bangers',true);
     face(w*.10,h*.818,m*.148);
     text(action,w*.558,h*.813,w*.748,m*.072,paper,'Bangers',true)
   }
   const by=h*(wide?.695:.902),bh=wide?.186*h:.095*h;
   slab(tx,by,max,bh);
   const mid=Math.floor(caption.length/2),idx=caption.indexOf(' ',Math.max(0,mid-4));
   const rows=caption.length>30&&idx>0?[caption.slice(0,idx),caption.slice(idx+1)]:[caption];
   rows.forEach((row,i)=>text(row,tx,by+(i-(rows.length-1)/2)*bh*.395,max*.928,Math.min(bh*.35,m*.049),ink));
   const py=wide?h*.887:h*.974;
   text(label,tx,py,max,m*(wide?.049:.042),yellow,'Lilita',true);
   if(isJob&&wide)text('RT 11  /  '+s.challenge.seed,tx,h*.955,max,m*.033,paper,'Lilita',true);
   g.restore()
 }
 window.ggDrawReplay=draw;
 return {mode,seed,look,start,moment,finish,ready,mute:muted=>emit('mute',{muted:!!muted})}
})();
