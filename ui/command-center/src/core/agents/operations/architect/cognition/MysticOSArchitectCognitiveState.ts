import type {
    MysticOSArchitectCognitivePhase
} from "./MysticOSArchitectCognitivePhase";

export interface MysticOSArchitectCognitiveState {

    phase:MysticOSArchitectCognitivePhase;

    cycleId:string;

    observationId?:string;

    reasoningId?:string;

    recommendationId?:string;

    governanceDecision?:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    executionAuthorized:boolean;

    verificationCompleted:boolean;

    learningCompleted:boolean;

}
