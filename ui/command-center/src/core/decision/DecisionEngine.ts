import type { Decision }
from "./Decision";

import { evaluateDecision }
from "./DecisionPolicy";

import { decisionHistory }
from "./DecisionHistory";

export class DecisionEngine {

    async evaluate(
        decision: Decision
    ) {

        const result =
            evaluateDecision(decision);

        decisionHistory.add(result);

        console.log(result);

        if(result.approved){

            await decision.execute();

        }

        return result;

    }

}

export const decisionEngine =
    new DecisionEngine();