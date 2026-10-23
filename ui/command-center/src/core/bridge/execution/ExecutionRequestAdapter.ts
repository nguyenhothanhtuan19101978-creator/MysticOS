import type {
    GovernanceDecisionContract
}
from "../contracts/GovernanceDecisionContract";


import type {
    ExecutionRequestContract
}
from "../contracts/ExecutionRequestContract";


export class ExecutionRequestAdapter {


    adapt(
        decision:GovernanceDecisionContract,
        command:string
    )
    :
    ExecutionRequestContract
    {

        return {

            executionId:
            `EXEC-${Date.now()}`,

            command,

            authority:
            decision.decisionId,

            requireEvidence:
            decision.evidenceRequired

        };

    }

}
