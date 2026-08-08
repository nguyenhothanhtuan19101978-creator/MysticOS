import type {
    SpatialEvidenceRecord
} from "./SpatialEvidenceRecord";



export class SpatialEvidenceCollector {


    collect(
        module:
            string,

        stage:
            SpatialEvidenceRecord["stage"],

        status:
            SpatialEvidenceRecord["status"],

        details:
            string

    ):
        SpatialEvidenceRecord {


        return {


            id:
                `SPATIAL-EVIDENCE-${Date.now()}`,



            module,


            stage,


            status,


            details,


            timestamp:
                Date.now()

        };


    }

}