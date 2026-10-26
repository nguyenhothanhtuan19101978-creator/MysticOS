export type TempleGovernanceRuntimeState =

    | "REQUEST"
    | "VALIDATING"
    | "HUMAN_APPROVED"
    | "SAFETY_APPROVED"
    | "GOVERNED"
    | "EXECUTABLE";



export interface TempleHumanAIGovernanceRuntimeDecision {


    requestId:string;


    surfaceId:string;


    state:

    TempleGovernanceRuntimeState;


    message:string;


    timestamp:number;


}
