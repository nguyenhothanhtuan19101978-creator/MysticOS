import type {
ConsciousnessSyncGovernanceEvidence
}
from "./ConsciousnessSyncGovernanceEvidence";


import {
ConsciousnessSyncGovernancePolicy
}
from "./ConsciousnessSyncGovernancePolicy";



export class ConsciousnessSyncGovernanceAdapter {



    evaluate(
        health:number,
        drift:number,
        direction:string
    ):
    ConsciousnessSyncGovernanceEvidence {



        let state:
        "HEALTHY" |
        "REVIEW" |
        "CRITICAL";



        if(
            drift >
            ConsciousnessSyncGovernancePolicy.maximumDrift
        ){

            state="CRITICAL";

        }
        else if(
            health <
            ConsciousnessSyncGovernancePolicy.minimumHealth
        ){

            state="REVIEW";

        }
        else{

            state="HEALTHY";

        }



        return {


            evidenceId:
            "sync-governance-" + Date.now(),


            worldId:
            "mysticos-world",


            syncHealth:
            health,


            driftLevel:
            drift,


            evolutionDirection:
            direction,


            governanceState:
            state,


            createdAt:
            Date.now()


        };


    }


}
