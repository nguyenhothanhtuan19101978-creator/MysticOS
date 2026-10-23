import type {
RealityWisdomSignal
}
from "../RealityWisdomSignal";


export class RealityWisdomIntelligenceRuntime {


private signals:
RealityWisdomSignal[]=[];


ingest(
signal:RealityWisdomSignal
){

this.signals.push(signal);

}



evaluate(
civilizationId:string
){


const data =
this.signals.filter(
s=>s.civilizationId===civilizationId
);



const score =
data.length
?
data.reduce(
(sum,item)=>
sum+
(
item.experienceDepth+
item.knowledgeDepth+
item.stability
)/3,
0
)/data.length
:
0;



return {


civilizationId,


wisdomScore:
score,


maturity:
score>0.8
?"advanced"
:
score>0.4
?"developing"
:
"initial",


timestamp:
Date.now()


};


}

}
