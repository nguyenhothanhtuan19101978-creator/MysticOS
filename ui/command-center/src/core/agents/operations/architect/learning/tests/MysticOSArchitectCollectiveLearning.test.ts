import {
    MysticOSArchitectCollectiveLearningEngine
} from "../MysticOSArchitectCollectiveLearningEngine";

import {
    MysticOSArchitectCollectiveKnowledgeRegistry
} from "../MysticOSArchitectCollectiveKnowledgeRegistry";

import {
    MysticOSArchitectLearningBoundary
} from "../MysticOSArchitectLearningBoundary";

export function MysticOSArchitectCollectiveLearningTest(){

    const engine =
        new MysticOSArchitectCollectiveLearningEngine();

    const registry =
        new MysticOSArchitectCollectiveKnowledgeRegistry();

    const boundary =
        new MysticOSArchitectLearningBoundary();

    const now =
        Date.now();

    const signals = [

        {

            signalId:
                "signal-success-001",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            type:
                "SUCCESS" as const,

            sourceExecutionId:
                "execution-001",

            sourceVerificationId:
                "verification-001",

            sourceDeliberationId:
                "deliberation-001",

            lesson:
                "Evidence-backed reasoning produced a verified improvement.",

            confidence:
                90,

            createdAt:
                now,

            sealed:true

        },

        {

            signalId:
                "signal-success-002",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            type:
                "SUCCESS" as const,

            sourceExecutionId:
                "execution-002",

            sourceVerificationId:
                "verification-002",

            sourceDeliberationId:
                "deliberation-002",

            lesson:
                "Dual review before execution reduced decision risk.",

            confidence:
                85,

            createdAt:
                now + 1,

            sealed:true

        },

        {

            signalId:
                "signal-dissent-001",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            type:
                "DISSENT" as const,

            sourceExecutionId:
                "execution-003",

            sourceVerificationId:
                null,

            sourceDeliberationId:
                "deliberation-003",

            lesson:
                "Unresolved evidence should block autonomous evolution.",

            confidence:
                95,

            createdAt:
                now + 2,

            sealed:true

        }

    ];

    const knowledge =
        engine.learn(
            "pair-001",
            "reasoning",
            signals
        );

    if (
        knowledge.length !==
        2
    ){

        throw new Error(
            "Learning engine must create one knowledge pattern per signal type."
        );

    }

    for (
        const entry
        of knowledge
    ){

        registry.register(
            entry
        );

    }

    const success =
        knowledge.find(
            entry =>
                entry.pattern ===
                "SUCCESS"
        );

    if (
        !success
    ){

        throw new Error(
            "SUCCESS collective knowledge was not created."
        );

    }

    if (
        success.occurrences !==
        2
    ){

        throw new Error(
            "Repeated success signals must be consolidated."
        );

    }

    if (
        success.confidence !==
        87.5
    ){

        throw new Error(
            "Collective confidence must be aggregated from evidence."
        );

    }

    const relevant =
        boundary.selectRelevantKnowledge(
            knowledge
        );

    if (
        relevant.length !==
        2
    ){

        throw new Error(
            "High-confidence knowledge must be available for future reasoning."
        );

    }

    const allowed =
        boundary.canInfluenceDecision(
            success
        );

    if (
        !allowed.allowed
    ){

        throw new Error(
            "Verified collective knowledge must be allowed to influence decisions."
        );

    }

    const pairKnowledge =
        registry.getForPair(
            "pair-001"
        );

    if (
        pairKnowledge.length !==
        2
    ){

        throw new Error(
            "Registry must expose collective pair knowledge."
        );

    }

    const otherPair =
        registry.getForPair(
            "pair-002"
        );

    if (
        otherPair.length !==
        0
    ){

        throw new Error(
            "Knowledge must remain isolated between architect pairs."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-039 PASS";

}
