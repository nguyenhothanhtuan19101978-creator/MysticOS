import type {
MysticOSRealityArbitrationRequestContract
}
from "./MysticOSRealityArbitrationRequestContract";


export class MysticOSRealityArbitrationEngine {



evaluate(
requests:MysticOSRealityArbitrationRequestContract[]
){


const winner =
requests.sort(
(a,b)=>
b.priority-a.priority
)[0];


return {


winner:
winner.layerId,


action:
winner.request,


confidence:
winner.confidence,


state:
"approved"


};


}



}
