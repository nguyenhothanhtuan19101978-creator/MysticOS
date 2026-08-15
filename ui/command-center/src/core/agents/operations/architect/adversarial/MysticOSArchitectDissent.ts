export type MysticOSArchitectDissentSeverity =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";

export interface MysticOSArchitectDissent {

    dissentId:string;

    pairId:string;

    propositionId:string;

    advocateArgumentId:string;

    challengerArgumentId:string;

    severity:MysticOSArchitectDissentSeverity;

    conflict:string;

    counterexample:string;

    evidenceIds:string[];

    unresolved:boolean;

    requiresArbitration:boolean;

    createdAt:number;

    sealed:boolean;

}
