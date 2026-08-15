export type MysticOSExperienceOutcome =
    | "SUCCESS"
    | "PARTIAL_SUCCESS"
    | "FAILURE"
    | "INCONCLUSIVE";

export interface MysticOSArchitectExperience {

    experienceId:string;

    architectId:string;

    pairId:string;

    decisionId:string;

    verificationId:string;

    outcome:MysticOSExperienceOutcome;

    learningSignal:number;

    context:string;

    observedReality:string;

    createdAt:number;

    sealed:boolean;

}
