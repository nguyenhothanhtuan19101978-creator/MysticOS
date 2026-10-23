/**
 * MysticOS Constitution Evidence Emitter
 *
 * MCK-030.5.2
 *
 * Responsibility:
 *
 * Constitution Decision
 *          ↓
 * Evidence Event
 *
 *
 * This file MUST NOT contain:
 * - authorization logic
 * - governance logic
 * - runtime execution
 * - healing logic
 */



import type {
    ConstitutionDecision
} from "./ConstitutionDecision";



import {
    runtimeEventStore
} from "../../events/RuntimeEventStore";









export interface ConstitutionEvidence {


    id:
        string;



    decision:
        string;



    reason:
        string;



    timestamp:
        number;



    source:
        string;


}









export class ConstitutionEvidenceEmitter {







    emit(

        decision:
            ConstitutionDecision,


        source:
            string

    ):
    ConstitutionEvidence {




        const evidence:
            ConstitutionEvidence =

        {


            id:
                crypto.randomUUID(),



            decision:
                decision.status,



            reason:
                decision.reason,



            timestamp:
                Date.now(),



            source



        };









        runtimeEventStore.publish({


            id:
                evidence.id,



            type:
                "CONSTITUTION_DECISION_EVIDENCE",



            source:
                source,



            message:
                decision.reason,



            timestamp:
                evidence.timestamp,



            payload:
                evidence



        });








        return evidence;


    }





}