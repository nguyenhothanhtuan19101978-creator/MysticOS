export interface OperationalLearningMemoryRecord {


    learningId:string;


    routeId:string;


    learnedPattern:string;


    confidence:number;


    evidenceCount:number;


}


export type OperationalLearningPattern =

    | "HIGH_STABILITY"

    | "DELAY_TENDENCY"

    | "VARIABLE_OPERATION"

    | "INSUFFICIENT_DATA";
