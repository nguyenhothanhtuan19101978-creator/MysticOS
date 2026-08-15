import type {
    MysticOSArchitectExperience
} from "../memory/MysticOSArchitectExperience";

import {
    MysticOSArchitectMemoryEngine
} from "../memory/MysticOSArchitectMemoryEngine";

import {
    MysticOSArchitectExperienceReasoningEngine
} from "./MysticOSArchitectExperienceReasoningEngine";

export class MysticOSArchitectReasoningAdapter {

    private readonly engine:
        MysticOSArchitectExperienceReasoningEngine;

    constructor(
        memory:
            MysticOSArchitectMemoryEngine
    ){

        this.engine =
            new MysticOSArchitectExperienceReasoningEngine(
                memory
            );

    }

    reasonFromExperience(
        cycleId:string,
        limit:number = 10
    ){

        const context =
            this.engine.buildContext(
                cycleId,
                limit
            );

        return this.engine.reason(
            context
        );

    }

    inspectExperience(
        experience:
            MysticOSArchitectExperience
    ){

        return {

            experienceId:
                experience.experienceId,

            outcome:
                experience.outcome,

            governanceDecision:
                experience.governanceDecision,

            lesson:
                experience.lesson

        };

    }

}
