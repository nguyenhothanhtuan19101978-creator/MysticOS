export type SpatialEvidenceStatus =
    "PASS"
    |
    "FAIL";



export interface SpatialEvidenceRecord {


    id:
        string;



    module:
        string;



    stage:
        "GENERATE"
        |
        "VALIDATE"
        |
        "BUILD";



    status:
        SpatialEvidenceStatus;



    details:
        string;



    timestamp:
        number;

}