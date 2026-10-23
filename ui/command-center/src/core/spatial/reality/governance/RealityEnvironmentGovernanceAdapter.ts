import type {
RealityEnvironmentGovernanceRequest
}
from "./RealityEnvironmentGovernanceRequest";


import type {
RealityEnvironmentGovernanceDecision
}
from "./RealityEnvironmentGovernanceDecision";


import {
RealityEnvironmentGovernancePolicy
}
from "./RealityEnvironmentGovernancePolicy";



export class RealityEnvironmentGovernanceAdapter {



    evaluate(
        request:
        RealityEnvironmentGovernanceRequest
    ):
    RealityEnvironmentGovernanceDecision {



        if(
            RealityEnvironmentGovernancePolicy.requireEvidence
            &&
            !request.evidenceId
        ){

            return "REVIEW";

        }



        if(
            RealityEnvironmentGovernancePolicy.maxAutonomousAuthority === 0
        ){

            return "REVIEW";

        }



        return "ALLOW";

    }



}
