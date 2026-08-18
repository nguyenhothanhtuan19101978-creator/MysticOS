export interface ArchitectureViolation {


    ruleId:string;


    message:string;


    severity:
        | "LOW"
        | "MEDIUM"
        | "HIGH";


    detected:boolean;


}