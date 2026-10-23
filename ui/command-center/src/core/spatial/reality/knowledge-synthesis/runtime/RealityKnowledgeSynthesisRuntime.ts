import type {
RealityKnowledgeSignal
}
from "../RealityKnowledgeSignal";


export class RealityKnowledgeSynthesisRuntime {


private signals:
RealityKnowledgeSignal[]=[];


ingest(
signal:RealityKnowledgeSignal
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
(item.knowledgeValue*item.reliability),
0
)/data.length
:
0;



return {


civilizationId,


signalCount:
data.length,


knowledgeScore:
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
