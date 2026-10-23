export type JSXRefactorAction =
    | "EXTRACT_COMPONENT"
    | "RENAME_SYMBOL"
    | "MOVE_DEPENDENCY"
    | "ISOLATE_STATE"
    | "NO_ACTION";


export type JSXRefactorConfidence =
    | "LOW"
    | "MEDIUM"
    | "HIGH";


export interface JSXRefactorProposal {

    sourceId:string;

    action:
        JSXRefactorAction;


    confidence:
        JSXRefactorConfidence;


    reason:string;


    affectedNodes:
        readonly string[];


    safe:boolean;

}



export interface JSXRefactorReport {

    proposals:
        readonly JSXRefactorProposal[];


    count:number;


    valid:boolean;

}