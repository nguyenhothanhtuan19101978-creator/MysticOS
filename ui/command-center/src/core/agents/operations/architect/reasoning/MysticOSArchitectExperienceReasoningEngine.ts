import type {
    MysticOSArchitectExperience
} from "../memory/MysticOSArchitectExperience";

import {
    MysticOSArchitectMemoryEngine
} from "../memory/MysticOSArchitectMemoryEngine";

import type {
    MysticOSArchitectExperienceReasoningContext
} from "./MysticOSArchitectExperienceReasoningContext";

import type {
    MysticOSArchitectReasoningInsight
} from "./MysticOSArchitectReasoningInsight";

export class MysticOSArchitectExperienceReasoningEngine {

    private readonly memory:
        MysticOSArchitectMemoryEngine;

    constructor(
        memory:
            MysticOSArchitectMemoryEngine
    ){

        this.memory =
            memory;

    }

    buildContext(
        cycleId:string,
        limit:number = 10
    ):MysticOSArchitectExperienceReasoningContext {

        const experiences =
            this.memory.recent(
                limit
            );

        const historicalSuccessCount =
            experiences.filter(
                experience =>
                    experience.outcome ===
                    "SUCCESS"
            ).length;

        const historicalHaltCount =
            experiences.filter(
                experience =>
                    experience.outcome ===
                    "HALTED"
            ).length;

        const experienceInfluence =
            experiences.length === 0
                ? 0
                : Math.min(
                    100,
                    experiences.length * 10
                );

        return {

            currentCycleId:
                cycleId,

            relevantExperiences:
                experiences,

            historicalSuccessCount,

            historicalHaltCount,

            experienceInfluence

        };

    }

    reason(
        context:
            MysticOSArchitectExperienceReasoningContext
    ):MysticOSArchitectReasoningInsight {

        const patterns:string[] = [];

        const recommendations:string[] = [];

        if (
            context.relevantExperiences.length ===
            0
        ){

            patterns.push(
                "No historical experience is available."
            );

            recommendations.push(
                "Use baseline reasoning and collect evidence."
            );

        } else {

            if (
                context.historicalSuccessCount >
                0
            ){

                patterns.push(
                    "Previous cycles contain verified successful outcomes."
                );

                recommendations.push(
                    "Reuse verified execution patterns as candidate evidence."
                );

            }

            if (
                context.historicalHaltCount >
                0
            ){

                patterns.push(
                    "Previous cycles contain governance or execution halts."
                );

                recommendations.push(
                    "Inspect historical halt causes before recommending execution."
                );

            }

        }

        const confidence =
            context.relevantExperiences.length ===
            0
                ? 30
                : Math.min(
                    95,
                    40 +
                    context.relevantExperiences.length * 5
                );

        return {

            insightId:
                "reasoning-insight-" +
                Date.now(),

            cycleId:
                context.currentCycleId,

            sourceExperienceIds:
                context.relevantExperiences.map(
                    experience =>
                        experience.experienceId
                ),

            patterns,

            recommendations,

            confidence,

            timestamp:
                Date.now()

        };

    }

}
