export interface MCKGovernanceRequest {


    mckId:
        string;


    stepId:
        string;


    authority:
        "SYSTEM"
        |
        "FOUNDER";


    timestamp:
        number;


}