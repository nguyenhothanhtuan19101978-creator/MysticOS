import {
    MysticOSArchitectMemoryEngine
} from "../../memory/MysticOSArchitectMemoryEngine";

import type {
    MysticOSArchitectExperience
} from "../../memory/MysticOSArchitectExperience";

import {
    MysticOSArchitectExperienceReasoningEngine
} from "../MysticOSArchitectExperienceReasoningEngine";

export function MysticOSArchitectExperienceReasoningTest(){

    const memory =
        new MysticOSArchitectMemoryEngine();

    const engine =
        new MysticOSArchitectExperienceReasoningEngine(
            memory
        );

    const emptyContext =
        engine.buildContext(
            "cycle-reasoning-001"
        );

    if (
        emptyContext.experienceInfluence !==
        0
    ){

        throw new Error(
            "Empty memory must have zero experience influence"
        );

    }

    const emptyInsight =
        engine.reason(
            emptyContext
        );

    if (
        emptyInsight.confidence !==
        30
    ){

        throw new Error(
            "Baseline reasoning confidence is invalid"
        );

    }

    const success:
        MysticOSArchitectExperience = {

        experienceId:
            "experience-success-001",

        cycleId:
            "cycle-success-001",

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

        capabilitiesInvoked:[],

        governanceDecision:
            "ALLOW",

        executionAuthorized:true,

        verificationCompleted:true,

        learningCompleted:true,

        outcome:
            "SUCCESS",

        lesson:
            "Verified successful operational execution.",

        timestamp:
            Date.now()

    };

    memory.remember(
        success
    );

    const halted:
        MysticOSArchitectExperience = {

        experienceId:
            "experience-halted-001",

        cycleId:
            "cycle-halted-001",

        phasesCompleted:[
            "OBSERVE",
            "INTERPRET",
            "REASON",
            "RECOMMEND",
            "GOVERN"
        ],

        capabilitiesInvoked:[],

        governanceDecision:
            "BLOCK",

        executionAuthorized:false,

        verificationCompleted:false,

        learningCompleted:false,

        outcome:
            "HALTED",

        lesson:
            "Governance blocked unsafe execution.",

        timestamp:
            Date.now()

    };

    memory.remember(
        halted
    );

    const context =
        engine.buildContext(
            "cycle-reasoning-002"
        );

    if (
        context.historicalSuccessCount !==
        1
    ){

        throw new Error(
            "Historical success was not detected"
        );

    }

    if (
        context.historicalHaltCount !==
        1
    ){

        throw new Error(
            "Historical halt was not detected"
        );

    }

    if (
        context.experienceInfluence <=
        0
    ){

        throw new Error(
            "Experience must influence reasoning context"
        );

    }

    const insight =
        engine.reason(
            context
        );

    if (
        insight.sourceExperienceIds.length !==
        2
    ){

        throw new Error(
            "Reasoning insight must reference historical experiences"
        );

    }

    if (
        insight.patterns.length <
        2
    ){

        throw new Error(
            "Historical patterns were not identified"
        );

    }

    if (
        insight.recommendations.length <
        2
    ){

        throw new Error(
            "Experience-informed recommendations were not generated"
        );

    }

    if (
        insight.confidence <=
        30
    ){

        throw new Error(
            "Historical experience must improve reasoning confidence"
        );

    }

    return
        "MysticOS Architect Experience-Informed Reasoning PASS";

}
