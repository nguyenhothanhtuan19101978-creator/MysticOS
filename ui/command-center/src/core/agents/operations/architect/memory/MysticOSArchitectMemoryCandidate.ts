export type MysticOSArchitectMemoryImportance =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";

export interface MysticOSArchitectMemoryCandidate {

    candidateId:string;

    pairId:string;

    capabilityId:string;

    pattern:string;

    lesson:string;

    evidenceIds:string[];

    confidence:number;

    recurrence:number;

    importance:MysticOSArchitectMemoryImportance;

    createdAt:number;

    sealed:boolean;

}
