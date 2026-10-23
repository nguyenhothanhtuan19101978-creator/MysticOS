export type ArchitectureSeverity =
    | "INFO"
    | "WARNING"
    | "ERROR";


export interface ArchitectureRule {


    id:string;


    name:string;


    description:string;


    severity:ArchitectureSeverity;



    evaluate(
        context:ArchitectureContext
    ):
    ArchitectureResult;

}



export interface ArchitectureContext {


    files:string[];


    components:string[];


    graphSize:number;


}




export interface ArchitectureResult {


    rule:string;


    status:
        | "PASS"
        | "FAIL";


    message:string;


}