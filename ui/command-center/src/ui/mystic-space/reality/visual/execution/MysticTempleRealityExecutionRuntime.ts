import {

    MysticTempleRealityExecutionBoundaryEngine

} from "./MysticTempleRealityExecutionBoundaryEngine";


import type {

    MysticTempleRealityExecutionRequest

} from "./MysticTempleRealityExecutionContract";


import {

    MysticTempleRealityEvidenceRuntime

} from "../evidence/MysticTempleRealityEvidenceRuntime";



export class MysticTempleRealityExecutionRuntime {


    private engine =
        new MysticTempleRealityExecutionBoundaryEngine();



    private evidence =
        new MysticTempleRealityEvidenceRuntime();



    evaluate(

        request:
        MysticTempleRealityExecutionRequest

    ){


        const decision =
            this.engine.evaluate(request);



        this.evidence.record({

            realityId:
            request.realityId,


            type:
            "EXECUTION",


            action:
            request.action,


            authority:
            decision.mode,


            status:
            decision.executable
            ? "SUCCESS"
            : "REJECTED",


            reason:
            decision.reason,


            timestamp:
            Date.now()

        });



        return {

            ...decision,

            evidence:
            this.evidence.history(
                request.realityId
            )

        };


    }


}