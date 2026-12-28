"use strict";
// The two knocks Ratri taught us work on a pair of contacts. Hit tests
// always use the last painted needle position, including on a slow display.
const line17=(()=>{
  let board;
  const point=(n,r)=>{
    const angle=(n-5)*.205;
    return [(230+r*Math.sin(angle)).toFixed(2),(194-r*Math.cos(angle)).toFixed(2)];
  };
  function gauge(){
    let ticks="";
    for(let i=0;i<=40;i++){
      const a=point(i/4,151),b=point(i/4,i%4===0?132:142),n=point(i/4,116);
      ticks+='<path d="M'+a+' L'+b+'" stroke-width="'+(i%4===0?3:1)+'"/>';
      if(!(i%4)) ticks+='<text x="'+n[0]+'" y="'+(+n[1]+6)+'">'+i/4+'</text>';
    }
    return '<svg viewBox="0 0 460 218" aria-hidden="true">'+
      '<path d="M32 111 Q230 -90 428 111 L365 196 H95Z" fill="#171715"/>'+
      '<path d="M42 112 Q230 -76 418 112 L359 190 H101Z" fill="#ecd9ab"/>'+
      '<path id="lane17" stroke="#32735a" stroke-width="26" fill="none"/>'+
      '<g font-size="17" fill="#211e16" text-anchor="middle" stroke="#31281c">'+ticks+'</g>'+
      '<g font-family="Georgia" text-anchor="middle" fill="#5b3c21"><text x="230" y="137" font-size="20">K • 17</text>'+
      '<text x="230" y="155" font-size="12" letter-spacing="3">CONTACT</text></g>'+
      '<g id="needle17"><path d="M226 194 L229 33 L231 33 L234 194Z" fill="#b32719" stroke="#671912"/></g>'+
      '<circle cx="230" cy="193" r="19" fill="#36271e"/><circle cx="230" cy="193" r="12" fill="#b49460"/>'+
      '<path d="M224 197l12 -8" stroke="#483018" stroke-width="3"/></svg>';
  }
  function active(){
    return !!(board && mode==="book" && board.panel.isConnected);
  }
  function open(){
    const q=run.route, spot=missionStop();
    const action=pad17.using?"Press A":mobile?"Tap":"Press "+control17("KeyE");
    const armed=!!(q.contacts & (1<<q.step));
    const body='<div id="dialBox17"><div id="meter17">'+gauge()+
      '<i></i><i></i></div><div class="legend17"><b>01</b><b>02</b><strong id="target17"></strong></div>'+
      '<div id="dialInfo17" role="status"></div></div>';
    sheet("NIGHT 5   /   CIRCUIT 0"+(q.step+1),spot.label,body,[
      ["TAP CONTACT",hit],["MANUAL",toggle],["BACK",resume]
    ]);
    const panel=$("dialBox17"),buttons=$("card").querySelectorAll(":scope > button");
    const b=board={panel,manual:reduce||!!config.manualDial,second:armed,
      cursor:0,action,buttons,miss:0,dir:1,spot,q};
    b.tap=buttons[0];
    // Pointer down gives immediate contact. Ignore the matching synthesized click.
    b.tap.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();
      b.tap.focus({preventScroll:true});hit();
    };
    b.tap.onclick=e=>{if(!e.detail)hit()};
    b.tap.id="tap17";
    ["+","−"].forEach((symbol,i)=>{
      const arrow=document.createElement("button");
      arrow.textContent=symbol;arrow.setAttribute("aria-label",i?"Decrease":"Increase");
      arrow.onclick=()=>step(i?-1:1);arrow.className="jog17";
      b.tap.after(arrow);
    });
    configure();
    b.tap.focus({preventScroll:true});
  }
  function configure(){
    const b=board;
    b.error="";
    b.panel.parentNode.classList.toggle("manual17",b.manual);
    b.buttons[1].textContent=b.manual?"AUTO SWEEP":"MANUAL";
    b.target=[[3,7],[8,4],[2,6]][b.q.step][+b.second];
    b.size=(b.manual?.45:run.difficulty==="easy"?1.22:run.difficulty==="hard"?.66:.91)+Math.min(.65,b.miss*.17);
    $("lane17").setAttribute("d","M"+point(b.target-b.size,148)+" A148 148 0 0 1 "+point(b.target+b.size,148));
    b.panel.querySelector("b").classList.toggle("lit",b.second);
    b.instruction=(b.second?"One more tap. ":"Two taps. ")+
      (b.manual?"Use − / + to match "+b.target+", then tap contact.":b.action+" when the needle crosses "+b.target+".");
    paint();
  }
  function toggle(){
    const b=board;
    b.manual=!b.manual;
    config.manualDial=b.manual;
    try{localStorage.setItem(settingsKey,JSON.stringify(config))}catch{}
    b.cursor=Math.round(b.cursor);configure();b.tap.focus({preventScroll:true});
  }
  function step(dir){
    if(!board.manual)return;
    board.cursor=Math.min(10,Math.max(0,board.cursor+dir));paint();
  }
  function paint(){
    const b=board;
    $("needle17").setAttribute("transform","rotate("+((b.cursor-5)*.205*180/pi)+" 230 194)");
    const on=Math.abs(b.cursor-b.target)<=b.size;
    b.panel.classList.toggle("live",on);
    if(on)b.error="";
    const info=on ? (b.second?"Second contact. Tap now.":"First contact. Tap now.") : b.error||b.instruction;
    if($("dialInfo17").textContent!==info)$("dialInfo17").textContent=info;
    const text=(b.manual?b.cursor+" / ":"")+(on?"TAP  ":"SET  ")+b.target;
    if($("target17").textContent!==text)$("target17").textContent=text;
  }
  function tick(dt){
    if(!active() || board.manual || document.hidden)return;
    const b=board;
    const speed=(run.difficulty==="easy"?2.9:run.difficulty==="hard"?4.9:3.9)+b.q.step*.29;
    b.cursor+=b.dir*Math.min(.06,dt)*speed/(1+.09*Math.min(4,b.miss));
    if(b.cursor>=10||b.cursor<=0){b.dir*=-1;b.cursor=Math.max(0,Math.min(10,b.cursor))}
    paint();
  }
  function hit(){
    if(!active())return;
    const b=board;
    if(Math.abs(b.cursor-b.target)>b.size) {
      ambience.paper("deny");
      if(!b.manual)b.miss++;
      configure();
      b.error=$("dialInfo17").textContent=(b.cursor<b.target?"Below ":"Above ")+b.target+". "+
        (b.manual?"Adjust with − / +.":b.miss>=2?"Try Manual for a stationary needle.":"Wait for the return sweep.");
      return;
    }
    if(!b.second){
      b.second=true;
      b.q.contacts=(b.q.contacts||0)|(1<<b.q.step);
      b.miss=0;configure();ambience.paper("contact");
      saveShift(true);
      return;
    }
    const q=b.q;
    board=null;
    resume();
    q.step++;
    run.bag.cell=Math.min(100,run.bag.cell+23);
    grace=Math.max(grace,2);
    if(q.step===3)chapterOpen(6);
    else{
      ambience.sound("saklar",.5,b.spot,.88);
      notify(fuseReply(q.step),7);
      saveShift(true);
    }
  }
  function key(code){
    if(!active())return false;
    if(code==="Space" || (config.bindings[code]||code)==="KeyE"){hit();return true}
    if(board.manual && (code==="ArrowLeft"||code==="ArrowRight")){
      step(code==="ArrowRight"?1:-1);return true;
    }
    return false;
  }
  return {open,tick,key,active};
})();
