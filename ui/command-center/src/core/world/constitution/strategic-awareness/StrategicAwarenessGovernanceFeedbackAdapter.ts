import type {
    StrategicAwarenessEvolutionState
}
from "./StrategicAwarenessEvolutionState";


import type {
    StrategicAwarenessGovernanceLoopContract
}
from "./StrategicAwarenessGovernanceLoopContract";


export class StrategicAwarenessGovernanceFeedbackAdapter
implements StrategicAwarenessGovernanceLoopContract {


    recordGovernanceFeedback(
        feedback:
            StrategicAwarenessEvolutionState
    ):
        StrategicAwarenessEvolutionState {


        return {

            awarenessId:
                feedback.awarenessId,


            governanceDecision:
                feedback.governanceDecision,


            evidence:
                feedback.evidence,


            confidenceDelta:
                feedback.confidenceDelta,


            evolutionTimestamp:
                feedback.evolutionTimestamp

        };

    }

}
