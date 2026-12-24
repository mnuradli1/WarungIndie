"use strict";
// Optional offline voice pack. Only the active cue is decoded on a phone.
const recordings = {/*VOICE_PACK*/};
let talking = null, speakerRevision=0;
function stopDialogue(){
 speakerRevision++;
 if(talking){talking.stop();talking=null}
}
async function sayLine(line){
 stopDialogue();
 if(!opt.sound||!audioCtx||!Object.hasOwn(recordings,line))return;
 const ticket=speakerRevision;
 try{
  const clip=await audioCtx.decodeAudioData(decodeTrack(recordings[line]));
  if(ticket!==speakerRevision||document.hidden||!opt.sound)return;
  const src=audioCtx.createBufferSource();
  src.buffer=clip;
  const mic=audioCtx.createBiquadFilter();
  mic.type="highpass";mic.frequency.value=line.includes(" · ")?285:90;
  const gain=audioCtx.createGain();
  gain.gain.value=.93;
  src.connect(mic);mic.connect(gain);gain.connect(master);
  talking=src;
  src.onended=()=>{if(talking===src)talking=null};
  src.start();
 }catch{ /* Text and effects remain available if the device cannot decode a clip. */ }
}
