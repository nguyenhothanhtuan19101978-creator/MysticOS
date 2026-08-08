import type {
    WorldStateContract
} from "../state/WorldStateContract";


import type {
    WorldObservationContract,
    ObservationSeverity
} from "./WorldObservationContract";



export interface IntelligenceResult {


    observation:
        WorldObservationContract;


    confidence:
        number;

}



export class WorldStateIntelligenceEngine {



    analyze(
        state: WorldStateContract

    ):
        IntelligenceResult {



        const severity =
            this.resolveSeverity(
                state.status
            );



        const observation:
            WorldObservationContract =
        {

            observationId:
                `OBS-${state.stateId}`,



            world:
                state.world,



            observationType:
                "STATE_HEALTH_ANALYSIS",



            severity,



            description:
                `World state analyzed: ${state.status}`,



            evidenceId:
                state.evidenceId,



            timestamp:
                Date.now()

        };



        return {


            observation,


            confidence:
                this.resolveConfidence(
                    state.status
                )

        };

    }




    private resolveSeverity(
        status:
            WorldStateContract["status"]

    ):
        ObservationSeverity {


        switch(status) {


            case "ACTIVE":

                return "INFO";


            case "SYNCING":

                return "INFO";


            case "DEGRADED":

                return "WARNING";


            default:

                return "CRITICAL";

        }

    }




    private resolveConfidence(
        status:
            WorldStateContract["status"]

    ):
        number {


        switch(status) {


            case "ACTIVE":

                return 0.95;


            case "SYNCING":

                return 0.85;


            case "DEGRADED":

                return 0.75;


            default:

                return 0.50;

        }

    }

}