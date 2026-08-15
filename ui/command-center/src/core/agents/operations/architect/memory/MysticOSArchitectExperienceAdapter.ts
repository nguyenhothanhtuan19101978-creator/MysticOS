import type {
    MysticOSArchitectOrchestrationResult
} from "../orchestration/MysticOSArchitectOrchestrationResult";

import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

import {
    MysticOSArchitectMemoryEngine
} from "./MysticOSArchitectMemoryEngine";

export class MysticOSArchitectExperienceAdapter {

    private readonly memory:
        MysticOSArchitectMemoryEngine;

    constructor(
        memory?:
            MysticOSArchitectMemoryEngine
    ){

        this.memory =
            memory ??
            new MysticOSArchitectMemoryEngine();

    }

    record(
        result:
            MysticOSArchitectOrchestrationResult
    ):MysticOSArchitectExperience {

        const outcome =
            result.completed
                ? "SUCCESS"
                : result.halted
                    ? "HALTED"
                    : "FAILED";

        const experience:
            MysticOSArchitectExperience = {

            experienceId:
                "experience-" +
                Date.now(),

            cycleId:
                result.cycleId,

            phasesCompleted:
                [...result.phasesCompleted],

            capabilitiesInvoked:
                [...result.capabilitiesInvoked],

            governanceDecision:
                result.governanceDecision,

            executionAuthorized:
                result.executionAuthorized,

            verificationCompleted:
                result.verificationCompleted,

            learningCompleted:
                result.learningCompleted,

            outcome,

            lesson:"",

            timestamp:
                Date.now()

        };

        experience.lesson =
            this.memory.deriveLesson(
                experience
            );

        this.memory.remember(
            experience
        );

        return experience;

    }

    getMemory(){

        return this.memory.getSnapshot();

    }

    getRecent(limit:number = 10){

        return this.memory.recent(
            limit
        );

    }

}
