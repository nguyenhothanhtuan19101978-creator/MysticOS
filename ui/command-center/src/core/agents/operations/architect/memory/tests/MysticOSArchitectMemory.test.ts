import {
    MysticOSArchitectMemoryEngine
} from "../MysticOSArchitectMemoryEngine";

import {
    MysticOSArchitectExperienceAdapter
} from "../MysticOSArchitectExperienceAdapter";

export function MysticOSArchitectMemoryTest(){

    const memory =
        new MysticOSArchitectMemoryEngine();

    const adapter =
        new MysticOSArchitectExperienceAdapter(
            memory
        );

    const result = {

        cycleId:"cycle-memory-001",

        completed:true,

        halted:false,

        phasesCompleted:[
            "OBSERVE",
            "INTERPRET",
            "REASON",
            "RECOMMEND",
            "GOVERN",
            "EXECUTE",
            "VERIFY",
            "LEARN"
        ],

        capabilitiesInvoked:[
            "WORKSHEET_INGESTION",
            "WORKSHEET_SEMANTIC_INTERPRETATION",
            "CAPABILITY_GAP_DETECTION",
            "IMPROVEMENT_IMPACT_PREDICTION",
            "UPGRADE_GOVERNANCE",
            "UPGRADE_EXECUTION_BOUNDARY",
            "UPGRADE_VERIFICATION",
            "REALITY_FEEDBACK"
        ],

        governanceDecision:"ALLOW" as const,

        executionAuthorized:true,

        verificationCompleted:true,

        learningCompleted:true

    };

    const experience =
        adapter.record(
            result
        );

    if (
        experience.outcome !==
        "SUCCESS"
    ){

        throw new Error(
            "Successful cycle was not stored as SUCCESS"
        );

    }

    if (
        memory.getSnapshot().totalCycles !==
        1
    ){

        throw new Error(
            "Memory cycle count is invalid"
        );

    }

    if (
        memory.getSnapshot().successfulCycles !==
        1
    ){

        throw new Error(
            "Successful cycle count is invalid"
        );

    }

    const recalled =
        memory.recall(
            "cycle-memory-001"
        );

    if (
        !recalled
    ){

        throw new Error(
            "Experience recall failed"
        );

    }

    if (
        recalled.lesson.length ===
        0
    ){

        throw new Error(
            "Experience lesson was not derived"
        );

    }

    const blocked = {

        ...result,

        cycleId:
            "cycle-memory-002",

        completed:false,

        halted:true,

        governanceDecision:
            "BLOCK" as const,

        executionAuthorized:false,

        verificationCompleted:false,

        learningCompleted:false,

        phasesCompleted:[
            "OBSERVE",
            "INTERPRET",
            "REASON",
            "RECOMMEND",
            "GOVERN"
        ]

    };

    const blockedExperience =
        adapter.record(
            blocked
        );

    if (
        blockedExperience.outcome !==
        "HALTED"
    ){

        throw new Error(
            "Blocked cycle was not stored as HALTED"
        );

    }

    if (
        memory.getSnapshot().haltedCycles !==
        1
    ){

        throw new Error(
            "Halted cycle count is invalid"
        );

    }

    if (
        memory.getSnapshot().totalCycles !==
        2
    ){

        throw new Error(
            "Total cycle count is invalid"
        );

    }

    return
        "MysticOS Architect Memory & Experience PASS";

}
