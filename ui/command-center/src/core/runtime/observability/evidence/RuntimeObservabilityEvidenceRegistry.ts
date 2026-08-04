/**
 * MysticOS Runtime Observability Evidence Registry
 *
 * MCK-029A.5.9
 *
 * Responsibility:
 * - Store runtime observability evidence
 *
 * Boundary:
 * - No execution logic
 * - No healing logic
 * - No governance logic
 * - No mutation of evidence
 */


import type {
    RuntimeObservabilityEvidence
} from "./RuntimeObservabilityEvidence";







class RuntimeObservabilityEvidenceRegistry {



    private records:

        RuntimeObservabilityEvidence[] = [];







    register(

        evidence:
            RuntimeObservabilityEvidence

    ):
        RuntimeObservabilityEvidence {


        this.records.push(

            evidence

        );


        return evidence;

    }








    list():

    RuntimeObservabilityEvidence[] {


        return [

            ...this.records

        ];

    }








    find(

        id:
            string

    ) {


        return this.records.find(

            item =>

                item.id === id

        );

    }


}







export const runtimeObservabilityEvidenceRegistry =

    new RuntimeObservabilityEvidenceRegistry();







export {

    RuntimeObservabilityEvidenceRegistry

};