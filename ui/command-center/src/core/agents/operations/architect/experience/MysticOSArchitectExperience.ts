export type MysticOSArchitectExperienceOutcome =
    | "SUCCESS"
    | "MODIFIED"
    | "FAILED"
    | "ESCALATED";

export interface MysticOSArchitectExperience {

    experienceId:string;

    pairId:string;

    proposalId:string;

    decisionId:string;

    feedbackId:string;

    outcome:MysticOSArchitectExperienceOutcome;

    originalRationale:string;

    governanceRationale:string;

    conditions:string[];

    requiredChanges:string[];

    evidenceIds:string[];

    learningSignals:string[];

    counterfactualLesson:string;

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
