import type {
    SecurityEventRecord
}
from "../events/SecurityEventTypes";


import {
    threatSignalAnalyzer
}
from "../events/ThreatSignalAnalyzer";


import {
    threatGovernanceBridgeService
}
from "../governance/ThreatGovernanceBridgeService";


import {
    securityGovernanceDecisionService
}
from "../governance/SecurityGovernanceDecisionService";



export class SecurityThreatPipeline {



    process(

        event:SecurityEventRecord

    ){


        const signal =

            threatSignalAnalyzer.analyze(
                event
            );



        const reviewRequest =

            threatGovernanceBridgeService.createReviewRequest(
                signal
            );



        const decision =

            securityGovernanceDecisionService.createDecision(
                reviewRequest
            );



        return {

            signal,

            reviewRequest,

            decision

        };


    }


}



export const securityThreatPipeline =

    new SecurityThreatPipeline();
