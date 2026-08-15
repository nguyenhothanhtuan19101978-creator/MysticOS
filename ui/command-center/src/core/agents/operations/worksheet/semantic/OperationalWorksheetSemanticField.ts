export interface OperationalWorksheetSemanticField {

    sourceColumn:string;

    semanticType:
        | "TIME"
        | "VEHICLE"
        | "DRIVER"
        | "PHONE"
        | "ROUTE"
        | "UNKNOWN";

}
