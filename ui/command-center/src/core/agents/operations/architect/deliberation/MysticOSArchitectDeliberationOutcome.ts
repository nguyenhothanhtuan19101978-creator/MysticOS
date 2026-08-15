export type MysticOSDeliberationOutcome =
    | "CONSENSUS"
    | "QUALIFIED_CONSENSUS"
    | "DISSENT"
    | "INCONCLUSIVE";

export interface MysticOSArchitectDeliberationOutcome {

    proposalId:string;

    outcome:MysticOSDeliberationOutcome;

    rounds:number;

    supportingArchitects:string[];

    challengingArchitects:string[];

    unresolvedObjections:string[];

    consensusConfidence:number;

    createdAt:number;

    sealed:boolean;

}
