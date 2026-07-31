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


            createdAt:

                Date.now()


        };


    }


}





export const threatGovernanceBridgeService =

    new ThreatGovernanceBridgeService();
