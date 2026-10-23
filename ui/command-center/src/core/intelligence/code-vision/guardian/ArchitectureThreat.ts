export interface ArchitectureThreat {


    id:string;


    category:
        | "BOUNDARY"
        | "DEPENDENCY"
        | "RUNTIME"
        | "PERFORMANCE";


    description:string;


    severity:
        | "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";



}