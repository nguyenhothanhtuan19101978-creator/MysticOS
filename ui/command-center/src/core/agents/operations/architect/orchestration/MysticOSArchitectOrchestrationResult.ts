export interface MysticOSArchitectOrchestrationResult {

    cycleId:string;

    completed:boolean;

    halted:boolean;

    haltReason?:string;

    phasesCompleted:string[];

    capabilitiesInvoked:string[];

    governanceDecision?:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    executionAuthorized:boolean;

    verificationCompleted:boolean;

    learningCompleted:boolean;

}
