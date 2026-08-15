export type MysticOSCollectiveMemoryStatus =
    | "ACTIVE"
    | "CONTESTED"
    | "DECAYING"
    | "ARCHIVED";

export interface MysticOSCollectiveMemory {

    collectiveMemoryId:string;

    pairId:string;

    architectIds:string[];

    lessonIds:string[];

    principle:string;

    confidence:number;

    agreement:number;

    disagreement:number;

    reinforcementCount:number;

    contradictionCount:number;

    status:MysticOSCollectiveMemoryStatus;

    lastUpdatedAt:number;

    createdAt:number;

    sealed:boolean;

}
