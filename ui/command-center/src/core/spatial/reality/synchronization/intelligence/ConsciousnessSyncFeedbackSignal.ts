export interface ConsciousnessSyncFeedbackSignal {


    signal:
        | "STABLE"
        | "DRIFT"
        | "EVOLUTION";


    confidence:number;


    timestamp:number;


}
