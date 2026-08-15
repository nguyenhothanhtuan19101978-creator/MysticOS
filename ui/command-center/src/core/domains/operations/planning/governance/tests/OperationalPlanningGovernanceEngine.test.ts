import { OperationalPlanningGovernanceEngine }
from "../OperationalPlanningGovernanceEngine";


export function OperationalPlanningGovernanceEngineTest(){


const engine =
new OperationalPlanningGovernanceEngine();


const result =
engine.review({

recommendation:{


id:"recommendation-001",

sourceInsightId:"insight-001",

recommendationType:"MONITOR_ONLY",

confidence:0.8,

status:"PROPOSED"


}


});


if(
result.decision !== "REVIEW"
){

throw new Error(
"Governance review failed"
);

}


return
"Operational Planning Governance PASS";


}
