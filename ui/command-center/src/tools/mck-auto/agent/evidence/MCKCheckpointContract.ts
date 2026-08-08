export interface MCKCheckpointRecord {


    checkpointId:
        string;


    mckId:
        string;


    completedStep:
        string;


    status:
        "ACTIVE"
        |
        "COMPLETED";


    evidenceId:
        string;


    timestamp:
        number;

}