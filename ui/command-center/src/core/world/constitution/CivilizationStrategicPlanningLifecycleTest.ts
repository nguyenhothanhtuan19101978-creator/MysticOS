import {
    CivilizationStrategicPlanningLifecycle
} from "./CivilizationStrategicPlanningLifecycle";

import type {
    StrategicPlanContract
} from "./CivilizationStrategicPlanningContract";

const lifecycle =
    new CivilizationStrategicPlanningLifecycle();

const basePlan: StrategicPlanContract = {

    planId:
        "PLAN-126-18",

    context: {
        civilizationId:
            "CIV-126",

        knowledgeContextIds: [
            "KNOWLEDGE-126"
        ],

        memoryContextIds: [
            "MEMORY-126"
        ],

        createdAt:
            Date.now()
    },

    objective: {

        objectiveId:
            "OBJ-126-18",

        title:
            "Strategic civilization planning lifecycle",

        description:
            "Validate governed strategic plan lifecycle transitions.",

        priority:
            "HIGH"
    },

    status:
        "PROPOSED",

    rationale:
        "MCK-126.18 lifecycle validation.",

    evidenceIds: [
        "EVIDENCE-126"
    ],

    createdAt:
        Date.now(),

    updatedAt:
        Date.now()
};

const validTransitions = [

    ["PROPOSED", "APPROVED"],
    ["PROPOSED", "BLOCKED"],
    ["PROPOSED", "CANCELLED"],

    ["APPROVED", "ACTIVE"],
    ["APPROVED", "BLOCKED"],
    ["APPROVED", "CANCELLED"],

    ["ACTIVE", "COMPLETED"],
    ["ACTIVE", "BLOCKED"],
    ["ACTIVE", "CANCELLED"]

] as const;

const invalidTransitions = [

    ["PROPOSED", "ACTIVE"],
    ["PROPOSED", "COMPLETED"],

    ["APPROVED", "PROPOSED"],
    ["APPROVED", "COMPLETED"],

    ["ACTIVE", "PROPOSED"],
    ["ACTIVE", "APPROVED"],

    ["COMPLETED", "ACTIVE"],
    ["COMPLETED", "APPROVED"],

    ["BLOCKED", "ACTIVE"],
    ["BLOCKED", "APPROVED"],

    ["CANCELLED", "ACTIVE"],
    ["CANCELLED", "APPROVED"]

] as const;

const validResults = validTransitions.map(
    ([from, to]) =>
        lifecycle.canTransition(from, to)
);

const invalidResults = invalidTransitions.map(
    ([from, to]) =>
        lifecycle.canTransition(from, to)
);

const approval =
    lifecycle.transition(
        basePlan,
        "APPROVED"
    );

const activation =
    lifecycle.transition(
        approval.plan,
        "ACTIVE"
    );

const completion =
    lifecycle.transition(
        activation.plan,
        "COMPLETED"
    );

const blocked =
    lifecycle.transition(
        basePlan,
        "BLOCKED"
    );

const cancelled =
    lifecycle.transition(
        basePlan,
        "CANCELLED"
    );

const success =
    validResults.every(Boolean) &&
    invalidResults.every(
        value => value === false
    ) &&
    approval.success &&
    approval.plan.status === "APPROVED" &&
    activation.success &&
    activation.plan.status === "ACTIVE" &&
    completion.success &&
    completion.plan.status === "COMPLETED" &&
    blocked.success &&
    blocked.plan.status === "BLOCKED" &&
    cancelled.success &&
    cancelled.plan.status === "CANCELLED" &&
    lifecycle.canTransition(
        "COMPLETED",
        "ACTIVE"
    ) === false &&
    lifecycle.canTransition(
        "BLOCKED",
        "ACTIVE"
    ) === false &&
    lifecycle.canTransition(
        "CANCELLED",
        "ACTIVE"
    ) === false;

console.log(
    JSON.stringify({
        success,
        validTransitionCount:
            validTransitions.length,
        invalidTransitionCount:
            invalidTransitions.length,
        approval:
            approval.plan.status,
        activation:
            activation.plan.status,
        completion:
            completion.plan.status,
        blocked:
            blocked.plan.status,
        cancelled:
            cancelled.plan.status
    })
);

if (!success) {
    process.exit(1);
}
