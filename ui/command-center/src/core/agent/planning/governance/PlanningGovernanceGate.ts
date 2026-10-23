import type { PlanningStrategyContract } from "../contract/PlanningStrategyContract";
import type { PlanningEvidenceContract } from "../contract/PlanningEvidenceContract";

import type {
    PlanningGovernanceContract,
    PlanningGovernanceResult
}
from "./PlanningGovernanceContract";


export class PlanningGovernanceGate
    implements PlanningGovernanceContract {


    private state:
        "READY" |
        "APPROVED" |
        "REJECTED" = "READY";



    validatePlan(
        strategy: PlanningStrategyContract,
        evidence: PlanningEvidenceContract
    ): PlanningGovernanceResult {


        const confidence =
            Math.min(
                strategy.confidence,
                evidence.confidence
            );


        if (
            confidence >= 0.7 &&
            strategy.steps.length > 0
        ) {

            this.state = "APPROVED";


            return {

                approved: true,

                confidence,

                reason:
                    "Planning strategy satisfies governance requirements",

                timestamp:
                    Date.now()
            };
        }



        this.state = "REJECTED";


        return {

            approved: false,

            confidence,

            reason:
                "Planning confidence below governance threshold",

            timestamp:
                Date.now()
        };
    }



    getGovernanceState():

        "READY" |
        "APPROVED" |
        "REJECTED" {

        return this.state;
    }
}