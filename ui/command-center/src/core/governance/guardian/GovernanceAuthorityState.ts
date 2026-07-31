export type GovernanceAuthorityLevel =

    | "NORMAL"
    | "OBSERVATION"
    | "WARNING"
    | "RESTRICTED"
    | "READ_ONLY";




export interface GovernanceAuthorityState {


    actor:string;


    level:GovernanceAuthorityLevel;


    reason:string;


    evidenceIds:string[];


    updatedAt:number;


}
