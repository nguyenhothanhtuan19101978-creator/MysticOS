export type MysticRealityAuthority =
    | "SYSTEM"
    | "FOUNDER"
    | "MYSTIC_BRAIN"
    | "MYSTIC_EYE";


export interface MysticTempleRealityGovernanceRequest {


    realityId:
    string;


    adaptationLevel:
    number;


    requestedBy:
    MysticRealityAuthority;


    reason:
    string;

}



export interface MysticTempleRealityGovernanceDecision {


    approved:
    boolean;


    authority:
    MysticRealityAuthority;


    realityId:
    string;


    limitation:
    "NONE"
    | "LIMITED"
    | "BLOCKED";


    reason:
    string;


    timestamp:
    number;

}