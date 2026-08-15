export type MysticOSArchitectLearningOutcome =
    | "SUCCESS"
    | "PARTIAL"
    | "FAILED";

export interface MysticOSArchitectLearningFeedback {

    feedbackId:string;

    planId:string;

    cycleId:string;

    outcome:
        MysticOSArchitectLearningOutcome;

    realityAlignment:number;

    verifiedSteps:string[];

    failedSteps:string[];

    lessons:string[];

    reusablePatterns:string[];

    improvementSignals:string[];

    memoryEligible:boolean;

    createdAt:number;

}
