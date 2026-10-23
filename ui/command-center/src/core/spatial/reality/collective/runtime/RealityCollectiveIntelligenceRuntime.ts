import type {
RealityCollectiveIntelligenceSignal
}
from "../RealityCollectiveIntelligenceSignal";


export class RealityCollectiveIntelligenceRuntime {


private signals:
RealityCollectiveIntelligenceSignal[]=[];


ingest(
signal:RealityCollectiveIntelligenceSignal
){

this.signals.push(signal);

}



evaluate(
civilizationId:string
){


const members =
this.signals.filter(
s=>s.civilizationId===civilizationId
);



return {


civilizationId,


memberCount:
members.length,


collectiveScore:
members.length
?
members.reduce(
(sum,item)=>
sum+
item.knowledge+
item.experience+
item.adaptation,
0
) /
members.length
:
0,


intelligenceLevel:
members.length>10
?"transformative"
:
members.length>3
?"adaptive"
:
"stable",


timestamp:
Date.now()


};


}

}
