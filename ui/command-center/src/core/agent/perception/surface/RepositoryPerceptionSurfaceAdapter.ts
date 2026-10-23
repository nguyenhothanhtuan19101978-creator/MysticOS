import type {

    RepositoryObservationRequest

} from "../contract/RepositoryObservationContract";


import {

    RepositoryPerceptionEngine

} from "../engine/RepositoryPerceptionEngine";



export class RepositoryPerceptionSurfaceAdapter {



    private readonly engine:

        RepositoryPerceptionEngine;



    constructor(

        engine?:

            RepositoryPerceptionEngine

    ) {

        this.engine =

            engine ??

            new RepositoryPerceptionEngine();
    }



    analyzeRepository(

        request:

            RepositoryObservationRequest

    ) {


        const snapshot =

            this.engine.observe(request);



        return this.engine.createEvidence(

            snapshot,

            request.observationId

        );
    }
}