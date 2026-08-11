import {
    CivilizationStrategicPlanningDecisionExecutionGate
} from "./CivilizationStrategicPlanningDecisionExecutionGate";

import {
    CivilizationStrategicPlanningGovernanceBoundary
} from "./CivilizationStrategicPlanningGovernanceBoundary";

import type {
    StrategicPlanContract
} from "./CivilizationStrategicPlanningContract";

const gate =
    new CivilizationStrategicPlanningDecisionExecutionGate();

const allowedPlan:
    StrategicPlanContract = {
        planId: "CSP-126-17-ALLOW",
        context: {
            civilizationId: "CIV-001",
            knowledgeContextIds: ["KNOW-001"],
            memoryContextIds: ["MEM-001"],
            createdAt: Date.now()
        },
        objective: {
            objectiveId: "OBJ-126-17",
            title: "Governed Strategic Execution",
            description:
                "Execute only after governance approval.",
            priority: "HIGH"
        },
        status: "PROPOSED",
        rationale:
            "Governed execution boundary verification.",
        evidenceIds: ["EVIDENCE-126"],
        createdAt: Date.now(),
        updatedAt: Date.now()
    };

const reviewPlan = {
    ...allowedPlan,
    planId: "CSP-126-17-REVIEW",
    evidenceIds: []
};

const denyPlan = {
    ...allowedPlan,
    planId: "CSP-126-17-DENY",
    objective: {
        ...allowedPlan.objective,
        objectiveId: "",
        title: ""
    }
};

const request = {
    decisionId: "DEC-CSP-126-17",
    intent: "Execute governed strategic plan.",
    requester: "CIVILIZATION_STRATEGIC_PLANNING",
    contextId: "CSP-126-17",
    priority: "HIGH" as const,
    timestamp: Date.now()
};

const allowed =
    await gate.execute(
        allowedPlan,
        request
    );

const review =
    await gate.execute(
        reviewPlan,
        {
            ...request,
            decisionId: "DEC-CSP-126-17-REVIEW"
        }
    );

const denied =
    await gate.execute(
        denyPlan,
        {
            ...request,
            decisionId: "DEC-CSP-126-17-DENY"
        }
    );

console.log(
    JSON.stringify({
        success:
            allowed.outcome === "APPROVE" &&
            review.outcome === "DEFER" &&
            denied.outcome === "REJECT",

        allowedOutcome:
            allowed.outcome,

        reviewOutcome:
            review.outcome,

        deniedOutcome:
            denied.outcome
    })
);
