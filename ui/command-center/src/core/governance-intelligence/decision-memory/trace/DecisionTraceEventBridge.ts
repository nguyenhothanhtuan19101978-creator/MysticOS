import {
    decisionMemoryEventBus
} from "../events/DecisionMemoryEventBus";


import {
    decisionTraceCapture
} from "./DecisionTraceCapture";




export class DecisionTraceEventBridge {



    initialize(): void {



        decisionMemoryEventBus.subscribe(
            event => {



                switch(
                    event.type
                ){



                    case "DECISION_CREATED":


                        decisionTraceCapture
                            .captureCreated(
                                event.decision
                            );


                        break;




                    case "DECISION_APPROVED":


                        decisionTraceCapture
                            .captureApproved(
                                event.decision
                            );


                        break;




                    case "DECISION_UPDATED":


                        decisionTraceCapture
                            .captureUpdated(
                                event.decision
                            );


                        break;




                    case "DECISION_DEPRECATED":


                        decisionTraceCapture
                            .captureDeprecated(
                                event.decision
                            );


                        break;




                    case "DECISION_REJECTED":


                        decisionTraceCapture
                            .captureRejected(
                                event.decision
                            );


                        break;



                }


            }
        );


    }



}



export const decisionTraceEventBridge =
    new DecisionTraceEventBridge();

