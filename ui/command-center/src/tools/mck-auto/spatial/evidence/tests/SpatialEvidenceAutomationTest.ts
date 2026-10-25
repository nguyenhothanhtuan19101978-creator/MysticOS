import {
    SpatialEvidenceCollector
} from "../SpatialEvidenceCollector";


import {
    SpatialEvidenceStore
} from "../SpatialEvidenceStore";



export class SpatialEvidenceAutomationTest {


    run(){


        const collector =
            new SpatialEvidenceCollector();



        const store =
            new SpatialEvidenceStore();



        const evidence =
            collector.collect(

                "SpatialViewport",

                "VALIDATE",

                "PASS",

                "Spatial architecture validation completed"

            );



        store.add(
            evidence
        );



        return {


            success:
                store.latest()?.status ===
                "PASS",


            evidenceCount:
                store.all().length

        };


    }

}