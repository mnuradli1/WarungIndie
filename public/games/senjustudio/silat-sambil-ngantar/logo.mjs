// Layered enamel lettering, drawn once at high resolution.
export function drawLogo(canvas) {
  const g=canvas.getContext('2d');
  g.clearRect(0,0,1250,920);
  g.save(); g.scale(2,2); g.translate(312,242); g.rotate(-.095);
  g.lineJoin='round'; g.textAlign='center';
  const ink='#141322', cream='#fff9d6', red='#ee301b';
  const path=(pts,fill,border=ink,w=0)=>{
    g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();
    if(w){g.lineWidth=w;g.strokeStyle=border;g.stroke()}
    g.fillStyle=fill;g.fill();
  };
  const label=(name,w,h,y,colors,extra=0)=>{
    g.save();
    g.translate(0,y);
    g.font='200px Komik, Impact, sans-serif';g.letterSpacing='4px';
    const m=g.measureText(name);
    g.scale(w/m.width,h/m.actualBoundingBoxAscent);
    const outline=(y,color,size)=>{
      g.strokeStyle=color;g.lineWidth=size;g.strokeText(name,0,y);
    };
    outline(15,cream,41+extra);outline(0,cream,38+extra);
    outline(15,ink,32+extra);
    outline(11,'#ad2118',22+extra);outline(3,ink,26+extra);
    outline(0,ink,22+extra);
    g.fillStyle='#e6591b';g.fillText(name,0,5);
    const paint=g.createLinearGradient(0,-m.actualBoundingBoxAscent,0,5);
    colors.forEach(([offset,color])=>paint.addColorStop(offset,color));
    g.fillStyle=paint;g.fillText(name,0,0);
    g.restore();
  };
  // Impact wedges and broken speed lines around the silhouette.
  for(const sign of [-1,1]) {
    g.save();g.scale(sign,1);
    path([138,-25,222,-156,216,-93,265,-125,216,-49,275,-48,197,-12,252,6,151,44],ink,cream,9);
    path([168,-18,211,-117,207,-73,243,-100,206,-45,252,-43,193,-21,158,4],'#ffb60f');
    path([232,-67,289,-98,249,-69],cream,ink,4);
    path([219,-16,286,-36,278,-26],red,ink,5);
    g.restore();
  }
  label('SILAT',375,156,-29,[[0,'#ffffff'],[.52,cream],[.53,'#ffe5ae'],[1,'#ffcf65']]);
  label('NGANTAR',531,130,136,[[0,'#ffff86'],[.46,'#ffd727'],[.47,'#ffbe14'],[1,'#ff8313']],2);
  g.save();g.translate(0,-10);g.rotate(.047);
  path([-209,-12,-144,-20,-137,-30,131,-34,132,-21,218,-30,187,-5,212,9,110,17,104,26,-150,27,-150,15,-228,24,-193,3], '#b51c1c',ink,9);
  path([-143,-30,140,-35,120,22,-151,28],red,ink,6);
  path([-141,-28,136,-32,-132,-23],'#ff8750');
  g.font='54px Komik,Impact,sans-serif';g.letterSpacing='3px';
  g.fillStyle=ink;g.fillText('SAMBIL',0,19);g.fillStyle=cream;g.fillText('SAMBIL',0,15);
  for(let s of [-1,1]){
    g.save();g.translate(s*105,-5);
    path([0,-12,3,-4,12,-4,5,2,6,10,0,6,-9,11,-5,2,-11,-4,-3,-4],'#ffdf3e');
    g.restore();
  }
  g.restore();g.restore();
}
