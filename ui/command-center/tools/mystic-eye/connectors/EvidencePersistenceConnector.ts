/**
 * Evidence Persistence Connector
 *
 * MXA-EYE-015.A.3
 *
 * Responsibility:
 * Persist runtime evidence into
 * Mystic Eye telemetry and perception memory.
 *
 * No reasoning authority.
 */

import { EyeTelemetryStore } from "../telemetry/EyeTelemetryStore";
import { PerceptionHistoryStore } from "../memory/PerceptionHistoryStore";


export class EvidencePersistenceConnector {


    private telemetry:
        EyeTelemetryStore;


    private memory:
        PerceptionHistoryStore;



    constructor(){


        this.telemetry =
            new EyeTelemetryStore();


        this.memory =
            new PerceptionHistoryStore();


    }



    persist(
        evidence:any
    ){


        const telemetryRecord =
            this.telemetry.save(
                evidence
            );


        const perceptionRecord =
            this.memory.save(
                evidence
            );



        return {

            telemetry:
                telemetryRecord,


            perception:
                perceptionRecord,


            authority:
                "PERCEPTION_ONLY"

        };


    }


}
