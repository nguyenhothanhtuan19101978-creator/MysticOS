import {
RealityDecisionEvaluationEngine
}
from "../evaluation/RealityDecisionEvaluationEngine";


export class RealityDecisionIntelligenceRuntime {


analyze(
evidence:any[]
){


const result =
RealityDecisionEvaluationEngine.evaluate(
evidence
);



return {


decision:
result.evidenceScore>0.8
?
"proceed"
:
result.evidenceScore>0.4
?
"reconsider"
:
"observe",


confidence:
result.evidenceScore,


requiresGovernance:true,


timestamp:
result.timestamp


};


}

}
