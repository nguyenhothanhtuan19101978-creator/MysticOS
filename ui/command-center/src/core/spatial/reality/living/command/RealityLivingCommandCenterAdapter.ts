import type {
RealityLivingCommandCenterState
}
from "./RealityLivingCommandCenterState";


import {
RealityLivingEvidenceAdapter
}
from "../evidence/RealityLivingEvidenceAdapter";



export class RealityLivingCommandCenterAdapter {


    private evidence =
        new RealityLivingEvidenceAdapter();



    getState():
    RealityLivingCommandCenterState {


        const data =
            this.evidence.generate();



        return {


            realityId:
                data.realityId,


            intelligenceStatus:
                "ACTIVE",


            evidenceStatus:
                data.governanceReady
                ?
                "AVAILABLE"
                :
                "MISSING",


            evolutionState:
                data.evolutionState


        };


    }


}
