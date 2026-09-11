import type {

    ThreatSignal

}
from "../events/ThreatSignalTypes";



import type {

    ThreatGovernanceReviewRequest

}
from "./ThreatGovernanceReviewTypes";





export class ThreatGovernanceBridgeService {



    createReviewRequest(

        signal:ThreatSignal

    ):ThreatGovernanceReviewRequest {


        return {


            id:

                crypto.randomUUID(),


            signal,


            status:

                "PENDING",
            scope: {
    capability:
        "MACHINE_INTERVENTION",
    resource:
        signal.sourceEventId,
},

            createdAt:

                Date.now()


        };


    }


}





export const threatGovernanceBridgeService =

    new ThreatGovernanceBridgeService();
