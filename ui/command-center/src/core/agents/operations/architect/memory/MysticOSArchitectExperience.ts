export interface MysticOSArchitectExperience {

    experienceId:string;

    cycleId:string;

    phasesCompleted:string[];

    capabilitiesInvoked:string[];

    governanceDecision?:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    executionAuthorized:boolean;

    verificationCompleted:boolean;

    learningCompleted:boolean;

    outcome:
        | "SUCCESS"
        | "HALTED"
        | "FAILED";

    lesson:string;

    timestamp:number;

}
