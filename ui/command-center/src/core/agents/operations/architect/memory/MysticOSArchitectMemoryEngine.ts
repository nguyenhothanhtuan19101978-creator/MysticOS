import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

import type {
    MysticOSArchitectMemory
} from "./MysticOSArchitectMemory";

export class MysticOSArchitectMemoryEngine {

    private readonly memory:
        MysticOSArchitectMemory = {

            experiences:[],

            totalCycles:0,

            successfulCycles:0,

            haltedCycles:0

        };

    remember(
        experience:
            MysticOSArchitectExperience
    ):void {

        this.memory.experiences.push(
            experience
        );

        this.memory.totalCycles += 1;

        if (
            experience.outcome ===
            "SUCCESS"
        ){

            this.memory.successfulCycles += 1;

        }

        if (
            experience.outcome ===
            "HALTED"
        ){

            this.memory.haltedCycles += 1;

        }

    }

    recall(
        cycleId:string
    ){

        return this.memory.experiences.find(
            experience =>
                experience.cycleId ===
                cycleId
        );

    }

    recent(
        limit:number = 10
    ){

        return this.memory.experiences
            .slice(-limit);

    }

    getSnapshot():
        MysticOSArchitectMemory {

        return {

            experiences:[
                ...this.memory.experiences
            ],

            totalCycles:
                this.memory.totalCycles,

            successfulCycles:
                this.memory.successfulCycles,

            haltedCycles:
                this.memory.haltedCycles

        };

    }

    deriveLesson(
        experience:
            MysticOSArchitectExperience
    ):string {

        if (
            experience.outcome ===
            "SUCCESS"
        ){

            return (
                "Verified successful cycle: " +
                experience.cycleId
            );

        }

        if (
            experience.governanceDecision ===
            "BLOCK"
        ){

            return (
                "Governance blocked unsafe execution: " +
                experience.cycleId
            );

        }

        if (
            experience.governanceDecision ===
            "REVIEW"
        ){

            return (
                "Governance requires human or higher-level review: " +
                experience.cycleId
            );

        }

        return (
            "Cycle halted before verified completion: " +
            experience.cycleId
        );

    }

}
