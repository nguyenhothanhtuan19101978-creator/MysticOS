export interface OperationalMemoryRecord {

    id:string;

    type:
    | "ASSIGNMENT"
    | "ATTENDANCE"
    | "EXCEPTION"
    | "DECISION";

    referenceId:string;

    createdAt:string;

}
