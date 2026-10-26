export type TempleInteractionPermission =

    | "ALLOW"
    | "LIMIT"
    | "DENY";



export interface TempleInteractionGovernanceDecision {


    surfaceId:string;


    permission:
    TempleInteractionPermission;


    reason:string;


}
