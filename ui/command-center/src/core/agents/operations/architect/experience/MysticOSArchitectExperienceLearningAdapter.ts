import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

export interface MysticOSArchitectExperienceSummary {

    pairId:string;

    total:number;

    successful:number;

    modified:number;

    failed:number;

    escalated:number;

    successRate:number;

    lessons:string[];

}

export class MysticOSArchitectExperienceLearningAdapter {

    summarize(
        pairId:string,
        experiences:MysticOSArchitectExperience[]
    ):MysticOSArchitectExperienceSummary {

        const relevant =
            experiences.filter(
                experience =>
                    experience.pairId ===
                    pairId
            );

        const total =
            relevant.length;

        const successful =
            relevant.filter(
                experience =>
                    experience.outcome ===
                    "SUCCESS"
            ).length;

        const modified =
            relevant.filter(
                experience =>
                    experience.outcome ===
                    "MODIFIED"
            ).length;

        const failed =
            relevant.filter(
                experience =>
                    experience.outcome ===
                    "FAILED"
            ).length;

        const escalated =
            relevant.filter(
                experience =>
                    experience.outcome ===
                    "ESCALATED"
            ).length;

        return {

            pairId,

            total,

            successful,

            modified,

            failed,

            escalated,

            successRate:
                total === 0
                    ? 0
                    : successful / total,

            lessons:
                relevant.map(
                    experience =>
                        experience.counterfactualLesson
                )

        };

    }

}
