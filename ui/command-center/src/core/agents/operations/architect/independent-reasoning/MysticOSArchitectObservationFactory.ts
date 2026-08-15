export class MysticOSArchitectObservationFactory {

    create(
        pairId:string,
        architectId:string,
        sourceId:string,
        realitySnapshot:string,
        observations:string[],
        evidenceIds:string[] = []
    ){

        return {

            observationId:
                architectId +
                "-observation-" +
                Date.now(),

            pairId,

            architectId,

            sourceId,

            realitySnapshot,

            observations:[
                ...observations
            ],

            evidenceIds:[
                ...evidenceIds
            ],

            observedAt:
                Date.now()

        };

    }

}
