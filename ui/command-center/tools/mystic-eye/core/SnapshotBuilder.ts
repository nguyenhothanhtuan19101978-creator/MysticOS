/**
 * Mystic Eye Snapshot Builder
 *
 * MXA-EYE-001.A.1
 */


export class SnapshotBuilder {



    create(
        source:string,
        signals:any
    ){


        return {


            id:
                `eye-${Date.now()}`,


            source,


            observedAt:
                new Date()
                .toISOString(),


            signals,


            status:
                "OBSERVED"


        };


    }


}
