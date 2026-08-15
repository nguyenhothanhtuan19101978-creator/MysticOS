export type MysticOSArchitectResolutionStatus =
    | "RESOLVED"
    | "CONDITIONAL"
    | "UNCERTAIN"
    | "ARBITRATION_REQUIRED";

export interface MysticOSArchitectDissentResolution {

    resolutionId:string;

    pairId:string;

    dissentId:string;

    status:MysticOSArchitectResolutionStatus;

    acceptedProposition:string | null;

    rejectedProposition:string | null;

    evidenceIds:string[];

    unresolvedQuestions:string[];

    conditions:string[];

    rationale:string;

    confidence:number;

    arbitrationRequired:boolean;

    createdAt:number;

    sealed:boolean;

}
