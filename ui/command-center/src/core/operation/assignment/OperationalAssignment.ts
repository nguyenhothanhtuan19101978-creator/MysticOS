export interface OperationalAssignment {

    id:string;

    journey:string;

    owner:string;

    status:
        | "PLANNED"
        | "ACTIVE"
        | "COMPLETED"
        | "BLOCKED";

    source:
        | "EXCEL"
        | "FOUNDER_UI";

    updatedAt:string;

}