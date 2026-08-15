import type {
    MysticOSArchitectCognitivePhase
} from "../cognition/MysticOSArchitectCognitivePhase";

export interface MysticOSArchitectOrchestrationContext {

    cycleId:string;

    currentPhase:
        MysticOSArchitectCognitivePhase;

    governanceDecision?:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    executionAuthorized:boolean;

    verificationCompleted:boolean;

    learningCompleted:boolean;

}
