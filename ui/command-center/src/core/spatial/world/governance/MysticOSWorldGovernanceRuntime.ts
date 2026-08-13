import type {
MysticOSWorldGovernanceDecisionContract
}
from "./MysticOSWorldGovernanceDecisionContract";


export class MysticOSWorldGovernanceRuntime {



evaluate(
decision:MysticOSWorldGovernanceDecisionContract
){

if(
decision.action === "destroy-world-state"
){

return {


...decision,

decision:
"DENY"


};

}



return {


...decision,

decision:
"ALLOW"


};


}



}
