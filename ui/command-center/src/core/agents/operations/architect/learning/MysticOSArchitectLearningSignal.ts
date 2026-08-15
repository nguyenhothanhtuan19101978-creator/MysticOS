export type MysticOSArchitectLearningSignalType =
    | "SUCCESS"
    | "FAILURE"
    | "DISSENT"
    | "REGRESSION"
    | "INSUFFICIENT_EVIDENCE";

export interface MysticOSArchitectLearningSignal {

    signalId:string;

    pairId:string;

    capabilityId:string;

    type:MysticOSArchitectLearningSignalType;

    sourceExecutionId:string;

    sourceVerificationId:string | null;

    sourceDeliberationId:string | null;

    lesson:string;

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
