import type { RealityIssueContract } from "../contracts/RealityIssueContract";


import type { RealityRepairDecision } from "../contracts/RealityRepairDecision";


export class RealityRepairDecisionEngine {



decide(

issue:RealityIssueContract

):RealityRepairDecision {


return {


issue:
issue.id,


diagnosis:
issue.message,


action:

issue.id === "WEBGL_CONTEXT_LOST"

?

"ENABLE_WEBGL_RECOVERY"

:

"NO_ACTION",



automation:

issue.id === "WEBGL_CONTEXT_LOST"

?

"MCK-UI-REALIZATION-008.2.3"

:

"NONE"


};


}



}

