export interface MysticOSArchitectLongTermMemory {

    memoryId:string;

    pairId:string;

    capabilityId:string;

    pattern:string;

    lesson:string;

    evidenceIds:string[];

    confidence:number;

    recurrence:number;

    importance:
        "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";

    firstObservedAt:number;

    lastObservedAt:number;

    accessCount:number;

    sealed:boolean;

}
