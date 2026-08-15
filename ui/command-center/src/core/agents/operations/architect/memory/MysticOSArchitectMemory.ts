export type MysticOSMemoryStatus =
    | "ACTIVE"
    | "DECAYING"
    | "ARCHIVED";

export interface MysticOSArchitectMemory {

    memoryId:string;

    architectId:string;

    pairId:string;

    lessonId:string;

    principle:string;

    confidence:number;

    relevance:number;

    reinforcementCount:number;

    contradictionCount:number;

    status:MysticOSMemoryStatus;

    lastReinforcedAt:number;

    createdAt:number;

    sealed:boolean;

}
