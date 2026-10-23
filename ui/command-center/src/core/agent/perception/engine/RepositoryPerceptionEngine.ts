import type {

    RepositoryObservationContract,

    RepositoryObservationRequest,

    RepositorySnapshot

} from "../contract/RepositoryObservationContract";


import type {

    RepositoryEvidenceContract

} from "../contract/RepositoryEvidenceContract";



export class RepositoryPerceptionEngine

    implements RepositoryObservationContract {



    observe(

        request:

            RepositoryObservationRequest

    ): RepositorySnapshot {



        return {


            repositoryPath:

                request.repositoryPath,


            files:

                0,


            modules:

                0,


            domains:

                [


                    "unknown"


                ],



            signals:

                [


                    `Observation type: ${request.type}`


                ],



            timestamp:

                Date.now()

        };
    }




    createEvidence(

        snapshot:

            RepositorySnapshot,

        observationId:

            string

    ): RepositoryEvidenceContract {



        return {


            evidenceId:

                `evidence-${Date.now()}`,



            observationId,



            snapshot,



            level:

                snapshot.signals.length > 0

                    ? "INFO"

                    : "WARNING",



            findings:

                snapshot.signals,



            confidence:

                0.5,



            createdAt:

                Date.now()
        };
    }
}