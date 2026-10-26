import type { DecisionRecommendation } from "./DecisionRecommendation";
import type { DecisionContext } from "./DecisionContext";


export class IntelligenceDecisionEngine {


evaluate(
context:DecisionContext
):DecisionRecommendation {


if(
context.risk
){

return {

action:
"validate affected modules",

priority:
"high"

};

}


return {

action:
"observe",

priority:
"low"

};


}


}
