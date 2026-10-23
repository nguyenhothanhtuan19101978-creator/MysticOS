import type { RealityLiveEvidence } from "../contracts/RealityLiveEvidence";


export class MysticEyesLiveEvidenceCollector {


capture():RealityLiveEvidence {


let webglLost=false;


window.addEventListener(

"webglcontextlost",

()=>{

webglLost=true;

}

);



return {


webglContextLost:webglLost,


consoleErrors:0,


timestamp:
new Date().toISOString(),


source:
"MYSTIC_EYES_BROWSER"


};


}


}

