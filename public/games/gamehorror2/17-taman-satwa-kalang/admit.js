"use strict";
// Start a single graphics context before the park allocates its models,
// canvases and audio. Failed starts stay on a functional admission ticket.
const T=window.THREE,$=id=>document.getElementById(id),pi=Math.PI;
let compactGPU=matchMedia("(pointer:coarse)").matches||navigator.deviceMemory<=4;
function retryGate17(reason,advice){
  const gate=$("intake17");
  if(!gate || gate.querySelector("button"))return;
  $("sound").hidden=true;
  gate.querySelector("p").textContent=reason;
  gate.querySelector("div").className="";
  gate.querySelector("div").textContent=advice;
  const retry=document.createElement("button");
  retry.textContent="RETRY";
  retry.onclick=()=>location.reload();
  gate.append(retry);
}
const renderer=(()=>{
  if(!T){
    retryGate17("The 3D engine is missing.","Reopen the complete Kalang file.");
    return null;
  }
  try {return new T.WebGLRenderer({antialias:!compactGPU})}
  catch {
    if(!compactGPU)try{
      const lite=new T.WebGLRenderer({antialias:false,powerPreference:"low-power"});
      compactGPU=true;
      return lite;
    }catch{}
    retryGate17("The 3D view could not start.",
      "Try a browser with WebGL and hardware acceleration enabled. If memory is low, close other tabs before retrying.");
    return null;
  }
})();
(async()=>{
  const list=$("parkScripts17"),gate=$("intake17");
  if(!renderer){list.remove();return}
  const nodes=list.content.querySelectorAll("script, [data-entry]");
  const local=!list.content.querySelector("script[src]");
  const phases=list.content.querySelectorAll("[data-entry]").length;
  let meter,seq=0,failed=false,writing=false;
  function missing(){
    failed=true;
    retryGate17("Part of the park is missing.","Reopen the complete Kalang file.");
  }
  // A thrown classic script reports through the document, not append().
  function interrupted(event){if(writing && event.error)missing()}
  try{
    renderer.extensions.has("KHR_parallel_shader_compile");
    renderer.capabilities.getMaxAnisotropy();
    if(typeof packedSound!=="undefined")renderer.debug.checkShaderErrors=false;
    if(local){
      window.addEventListener("error",interrupted);
      meter=gate.querySelector("div");
      meter.className="turnstile17";
      meter.innerHTML='<strong></strong><i aria-hidden="true"></i>';
    }
    // Source scripts still download in parallel and execute in order.
    // In a single-file copy, give the compositor and input queue a turn
    // between expensive tasks. Do not wait for a frame on a hidden page.
    let since=-Infinity;
    for(const source of nodes){
      if(failed)break;
      if(source.hasAttribute("data-entry")){
        if(local){
          gate.querySelector("p").textContent=source.dataset.entry;
          meter.firstChild.textContent=String(++seq).padStart(2,"0")+" / "+String(phases).padStart(2,"0");
          meter.lastChild.style.setProperty("--tickets",seq/phases);
          // Make the last status observable even on a fast CPU.
          since=-Infinity;
        }
        continue;
      }
      const script=document.createElement("script");
      if(source.src){
        script.async=false;
        script.src=source.src;
        script.onerror=missing;
      }else{
        if(!document.hidden && (performance.now()-since>42)){
          await new Promise(done=>setTimeout(done,0));
          since=performance.now();
        }
        script.text=source.text;
      }
      writing=true;
      document.body.append(script);
      writing=false;
      source.remove();
    }
  }catch{missing()}
  finally{
    window.removeEventListener("error",interrupted);
    list.remove();
  }
})();
