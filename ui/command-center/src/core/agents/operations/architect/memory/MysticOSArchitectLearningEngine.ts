import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

import type {
    MysticOSArchitectLesson,
    MysticOSLessonStrength
} from "./MysticOSArchitectLesson";

export class MysticOSArchitectLearningEngine {

    extractLesson(
        experience:MysticOSArchitectExperience,
        principle:string,
        evidenceIds:string[],
        applicability:number
    ):MysticOSArchitectLesson {

        if (
            !experience.sealed
        ){

            throw new Error(
                "Only sealed experiences can generate lessons."
            );

        }

        if (
            !principle.trim()
        ){

            throw new Error(
                "Learning principle cannot be empty."
            );

        }

        const signal =
            experience.learningSignal;

        let strength:
            MysticOSLessonStrength;

        if (
            signal >= 90
        ){

            strength =
                "CRITICAL";

        }
        else if (
            signal >= 75
        ){

            strength =
                "STRONG";

        }
        else if (
            signal >= 50
        ){

            strength =
                "MODERATE";

        }
        else {

            strength =
                "WEAK";

        }

        return {

            lessonId:
                experience.experienceId +
                "-lesson-" +
                Date.now(),

            architectId:
                experience.architectId,

            pairId:
                experience.pairId,

            experienceId:
                experience.experienceId,

            principle,

            supportingEvidenceIds:[
                ...evidenceIds
            ],

            strength,

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        signal
                    )
                ),

            applicability:
                Math.max(
                    0,
                    Math.min(
                        100,
                        applicability
                    )
                ),

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
