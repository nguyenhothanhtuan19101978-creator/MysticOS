export type FounderIntentAction =
    | "OBSERVE"
    | "ANALYZE"
    | "VERIFY"
    | "EXECUTE"
    | "HEAL";


export interface FounderIntentContract {

    intentId:string;

    action:FounderIntentAction;

    target:string;

    description:string;

    timestamp:number;

}
