import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

import type {
    MysticOSArchitectCounterfactualLesson
} from "./MysticOSArchitectCounterfactualLesson";

export class MysticOSArchitectCounterfactualLearningEngine {

    derive(
        experience:MysticOSArchitectExperience,
        alternativePath:string
    ):MysticOSArchitectCounterfactualLesson {

        if (
            !experience.sealed
        ){

            throw new Error(
                "Unsealed experience cannot produce a counterfactual lesson."
            );

        }

        if (
            !alternativePath.trim()
        ){

            throw new Error(
                "Counterfactual alternative path is required."
            );

        }

        return {

            lessonId:
                experience.experienceId +
                "-lesson-" +
                Date.now(),

            experienceId:
                experience.experienceId,

            pairId:
                experience.pairId,

            question:
                "What should the architect pair change if the same architectural situation occurs again?",

            observedOutcome:
                experience.outcome,

            alternativePath,

            expectedDifference:
                experience.outcome ===
                "SUCCESS"

                    ? "Maintain the successful reasoning path while validating evidence freshness."

                    : "The alternative path should address the governance or evidence weakness identified by the observed outcome.",

            lesson:
                experience.counterfactualLesson,

            confidence:
                experience.confidence,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
