export interface BridgeFlowResult {

    flowId:string;

    success:boolean;

    stage:
        | "INTENT"
        | "GOVERNANCE"
        | "EXECUTION"
        | "EVIDENCE"
        | "COMPLETE";


    message:string;

    completedAt:number;

}
