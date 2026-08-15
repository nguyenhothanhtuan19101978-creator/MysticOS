import {
    MysticOSArchitectStrategyPlanner
} from "../MysticOSArchitectStrategyPlanner";

export function MysticOSArchitectStrategyPlanningTest(){

    const planner =
        new MysticOSArchitectStrategyPlanner();

    const candidate = {

        strategyId:
            "strategy-candidate",

        signature:
            "CAPABILITY_A",

        capabilities:[
            "CAPABILITY_A"
        ],

        supportingCycles:[
            "cycle-001"
        ],

        successCount:1,

        partialCount:0,

        failedCount:0,

        averageAlignment:90,

        confidence:
            "CANDIDATE" as const,

        reusable:false,

        evidenceCount:1,

        createdAt:
            Date.now(),

        updatedAt:
            Date.now()

    };

    const candidateGuidance =
        planner.guide(
            candidate
        );

    if (
        candidateGuidance.applied
    ){

        throw new Error(
            "Candidate strategy must not guide planning"
        );

    }

    const established = {

        ...candidate,

        strategyId:
            "strategy-established",

        supportingCycles:[
            "cycle-001",
            "cycle-002",
            "cycle-003"
        ],

        successCount:3,

        evidenceCount:3,

        confidence:
            "ESTABLISHED" as const,

        reusable:true

    };

    const establishedGuidance =
        planner.guide(
            established
        );

    if (
        !establishedGuidance.applied
    ){

        throw new Error(
            "Established reusable strategy must guide planning"
        );

    }

    if (
        establishedGuidance
            .recommendedCapabilities
            .length === 0
    ){

        throw new Error(
            "Established strategy must provide capabilities"
        );

    }

    const contaminated = {

        ...established,

        strategyId:
            "strategy-contaminated",

        failedCount:1,

        reusable:false

    };

    const contaminatedGuidance =
        planner.guide(
            contaminated
        );

    if (
        contaminatedGuidance.applied
    ){

        throw new Error(
            "Non-reusable strategy must not guide planning"
        );

    }

    return
        "MysticOS Architect Strategy Planning PASS";

}
