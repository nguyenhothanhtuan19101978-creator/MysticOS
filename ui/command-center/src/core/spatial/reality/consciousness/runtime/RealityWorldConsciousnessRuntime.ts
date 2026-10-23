import type {
RealityWorldConsciousnessSignal
}
from "../RealityWorldConsciousnessSignal";


export class RealityWorldConsciousnessRuntime {


private signals:
RealityWorldConsciousnessSignal[]=[];


ingest(
signal:RealityWorldConsciousnessSignal
){

this.signals.push(signal);

}


project(
civilizationId:string
){


const items =
this.signals.filter(
s=>s.civilizationId===civilizationId
);


return {


civilizationId,


coherence:
items.length
?
items.reduce(
(a,b)=>a+b.stability,
0
)/items.length
:
0,


stability:
items.length
?
items.reduce(
(a,b)=>a+b.adaptation,
0
)/items.length
:
0,


evolution:
items.length>10
?"advanced"
:
items.length>3
?"developing"
:
"initial",


timestamp:
Date.now()


};


}

}
