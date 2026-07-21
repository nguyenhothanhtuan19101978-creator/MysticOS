import type { Decision } from "./Decision";

class DecisionEngine {

    async evaluate(
        decision: Decision
    ) {

        console.log(
            `[Decision]
${decision.title}
(${decision.confidence}%)`
        );

        if(decision.confidence>=70){

            await decision.execute();

            return true;

        }

        console.log(
            "Decision skipped."
        );

        return false;

    }

}

export const decisionEngine =
new DecisionEngine();