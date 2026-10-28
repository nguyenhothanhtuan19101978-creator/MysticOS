export type MysticRealityEvidenceType =
    | "DECISION"
    | "EXECUTION"
    | "EVOLUTION"
    | "GOVERNANCE";


export interface MysticTempleRealityEvidenceRecord {


    realityId:
    string;


    type:
    MysticRealityEvidenceType;


    action:
    string;


    authority:
    string;


    status:
    "SUCCESS"
    | "REJECTED"
    | "PENDING";


    reason:
    string;


    timestamp:
    number;

}