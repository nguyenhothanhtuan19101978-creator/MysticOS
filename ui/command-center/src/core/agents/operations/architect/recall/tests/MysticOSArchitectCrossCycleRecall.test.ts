import {
    MysticOSArchitectCrossCycleRecallEngine
} from "../MysticOSArchitectCrossCycleRecallEngine";

import {
    MysticOSArchitectRecallBoundary
} from "../MysticOSArchitectRecallBoundary";

import {
    MysticOSArchitectRecallContextAdapter
} from "../MysticOSArchitectRecallContextAdapter";

export function MysticOSArchitectCrossCycleRecallTest(){

    const engine =
        new MysticOSArchitectCrossCycleRecallEngine();

    const boundary =
        new MysticOSArchitectRecallBoundary();

    const adapter =
        new MysticOSArchitectRecallContextAdapter();

    const memories = [

        {

            memoryId:
                "memory-critical",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            pattern:
                "REGRESSION",

            lesson:
                "Previous autonomous execution caused regression when evidence was incomplete.",

            evidenceIds:
                [
                    "verification-001"
                ],

            confidence:
                95,

            recurrence:
                4,

            importance:
                "CRITICAL" as const,

            firstObservedAt:
                1000,

            lastObservedAt:
                2000,

            accessCount:
                0,

            sealed:true

        },

        {

            memoryId:
                "memory-success",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            pattern:
                "SUCCESS",

            lesson:
                "Dual review with strong evidence improved decision quality.",

            evidenceIds:
                [
                    "verification-002"
                ],

            confidence:
                90,

            recurrence:
                3,

            importance:
                "HIGH" as const,

            firstObservedAt:
                1000,

            lastObservedAt:
                2000,

            accessCount:
                0,

            sealed:true

        },

        {

            memoryId:
                "memory-other-pair",

            pairId:
                "pair-002",

            capabilityId:
                "reasoning",

            pattern:
                "REGRESSION",

            lesson:
                "Other architect pair experience.",

            evidenceIds:
                [
                    "verification-other"
                ],

            confidence:
                95,

            recurrence:
                5,

            importance:
                "CRITICAL" as const,

            firstObservedAt:
                1000,

            lastObservedAt:
                2000,

            accessCount:
                0,

            sealed:true

        }

    ];

    const query = {

        queryId:
            "query-001",

        pairId:
            "pair-001",

        capabilityId:
            "reasoning",

        topic:
            "regression",

        requiredConfidence:
            60,

        createdAt:
            Date.now(),

        sealed:true

    };

    const results =
        engine.recall(
            query,
            memories
        );

    if (
        results.length !==
        2
    ){

        throw new Error(
            "Recall must remain isolated to the active architect pair."
        );

    }

    if (
        results[0].memoryId !==
        "memory-critical"
    ){

        throw new Error(
            "Relevant critical memory must rank first."
        );

    }

    const deliberation =
        boundary.selectForDeliberation(
            results
        );

    if (
        deliberation.length !==
        2
    ){

        throw new Error(
            "Evidence-backed memories must enter deliberation context."
        );

    }

    const warnings =
        boundary.getCriticalWarnings(
            results
        );

    if (
        warnings.length !==
        1
    ){

        throw new Error(
            "Critical architectural warnings must be surfaced."
        );

    }

    if (
        !boundary.mustAcknowledge(
            warnings[0]
        )
    ){

        throw new Error(
            "Critical memory must require acknowledgement."
        );

    }

    const context =
        adapter.create(
            "pair-001",
            "reasoning",
            deliberation
        );

    if (
        !context.sealed
    ){

        throw new Error(
            "Deliberation recall context must be sealed."
        );

    }

    if (
        context.recalledMemoryIds.length !==
        2
    ){

        throw new Error(
            "Deliberation context must retain recalled memories."
        );

    }

    if (
        context.criticalWarnings.length !==
        1
    ){

        throw new Error(
            "Critical warnings must enter deliberation context."
        );

    }

    const unsealedQuery = {

        ...query,

        sealed:false

    };

    let rejected = false;

    try {

        engine.recall(
            unsealedQuery,
            memories
        );

    } catch {

        rejected = true;

    }

    if (
        !rejected
    ){

        throw new Error(
            "Unsealed recall query must be rejected."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-043 PASS";

}
