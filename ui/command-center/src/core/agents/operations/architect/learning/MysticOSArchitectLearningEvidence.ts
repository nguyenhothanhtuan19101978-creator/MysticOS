import type {
    MysticOSArchitectLearningFeedback
} from "./MysticOSArchitectLearningFeedback";

export interface MysticOSArchitectLearningEvidence {

    feedbackId:string;

    planId:string;

    cycleId:string;

    outcome:string;

    alignment:number;

    lessonCount:number;

    reusablePatternCount:number;

    improvementSignalCount:number;

    generatedAt:number;

}

export function createLearningEvidence(
    feedback:
        MysticOSArchitectLearningFeedback
):MysticOSArchitectLearningEvidence {

    return {

        feedbackId:
            feedback.feedbackId,

        planId:
            feedback.planId,

        cycleId:
            feedback.cycleId,

        outcome:
            feedback.outcome,

        alignment:
            feedback.realityAlignment,

        lessonCount:
            feedback.lessons.length,

        reusablePatternCount:
            feedback.reusablePatterns.length,

        improvementSignalCount:
            feedback.improvementSignals.length,

        generatedAt:
            Date.now()

    };

}
