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
(()=>{
  const list=$("parkScripts17");
  if(renderer){
    // Acquire before thousands of canvas and buffer uploads can queue a
    // synchronous driver flush. Keep full link diagnostics in the source build.
    renderer.extensions.has("KHR_parallel_shader_compile");
    renderer.capabilities.getMaxAnisotropy();
    if(typeof packedSound!=="undefined")renderer.debug.checkShaderErrors=false;
    // Ordered classic scripts keep the local development and single-file
    // editions identical. External scripts may download in parallel.
    for(const source of list.content.querySelectorAll("script")){
      const script=document.createElement("script");
      if(source.src){
        script.async=false;
        script.src=source.src;
        script.onerror=()=>retryGate17("Part of the park is missing.","Reopen the complete Kalang file.");
      }else script.text=source.text;
      document.body.append(script);
      source.remove();
    }
  }
  list.remove();
})();
