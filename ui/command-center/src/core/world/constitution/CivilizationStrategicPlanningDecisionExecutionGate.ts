import type {
    DecisionRequest,
    DecisionResult
} from "../../agent/decision/contract";

import type {
    StrategicPlanContract
} from "./CivilizationStrategicPlanningContract";

import {
    CivilizationStrategicPlanningGovernanceBoundary
} from "./CivilizationStrategicPlanningGovernanceBoundary";

import {
    CivilizationStrategicPlanningDecisionRuntimeAdapter
} from "./CivilizationStrategicPlanningDecisionRuntimeAdapter";

export class CivilizationStrategicPlanningDecisionExecutionGate {

    private readonly governance:
        CivilizationStrategicPlanningGovernanceBoundary;

    private readonly runtime:
        CivilizationStrategicPlanningDecisionRuntimeAdapter;

    constructor(
        governance:
            CivilizationStrategicPlanningGovernanceBoundary =
            new CivilizationStrategicPlanningGovernanceBoundary(),

        runtime:
            CivilizationStrategicPlanningDecisionRuntimeAdapter =
            new CivilizationStrategicPlanningDecisionRuntimeAdapter()
    ) {
        this.governance = governance;
        this.runtime = runtime;
    }

    async execute(
        plan: StrategicPlanContract,
        request: DecisionRequest
    ): Promise<DecisionResult> {

        const governance =
            this.governance.evaluate(plan);

        if (governance.decision === "DENY") {
            return {
                decisionId: request.decisionId,
                outcome: "REJECT",
                confidence: 1,
                rationale:
                    `Strategic planning execution denied: ${governance.reason}`
            };
        }

        if (governance.decision === "REVIEW") {
            return {
                decisionId: request.decisionId,
                outcome: "DEFER",
                confidence: 0,
                rationale:
                    `Strategic planning execution requires review: ${governance.reason}`
            };
        }

        return this.runtime.execute(request);
    }
}
