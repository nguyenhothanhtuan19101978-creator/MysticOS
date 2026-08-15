export interface MysticOSArchitectRecallResult {

    memoryId:string;

    pairId:string;

    capabilityId:string;

    pattern:string;

    lesson:string;

    evidenceIds:string[];

    confidence:number;

    importance:
        "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";

    relevance:number;

    recallReason:string;

}
