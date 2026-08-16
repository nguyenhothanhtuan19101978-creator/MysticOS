export type MysticOSInteractionAction =
    | "OPEN_SURFACE"
    | "CLOSE_SURFACE"
    | "FOCUS_SURFACE"
    | "EXECUTE_COMMAND";


export type MysticOSInteractionTarget =
    | "TEMPLE"
    | "FOUNDER"
    | "RUNTIME"
    | "INTELLIGENCE"
    | "GOVERNANCE"
    | "EVOLUTION"
    | "STRATEGIC_PLANNING";


export interface MysticOSInteractionEvent {


    id:string;


    action:
        MysticOSInteractionAction;


    target:
        MysticOSInteractionTarget;


    source:
        string;


    timestamp:
        number;


    payload?:
        unknown;

}