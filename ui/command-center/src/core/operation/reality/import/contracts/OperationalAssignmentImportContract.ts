export interface OperationalAssignmentRecord {


    mst:string;


    routeName:string;


    driver:string;


    departureTime:string;


    arrivalTime:string;


}


export interface OperationalAssignmentImportResult {


    source:string;


    importedAt:string;


    records:
        OperationalAssignmentRecord[];


}
