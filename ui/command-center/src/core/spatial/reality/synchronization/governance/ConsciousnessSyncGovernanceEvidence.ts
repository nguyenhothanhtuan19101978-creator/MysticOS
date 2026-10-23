export interface ConsciousnessSyncGovernanceEvidence {


    evidenceId:string;


    worldId:string;


    syncHealth:number;


    driftLevel:number;


    evolutionDirection:string;


    governanceState:
        | "HEALTHY"
        | "REVIEW"
        | "CRITICAL";


    createdAt:number;


}
