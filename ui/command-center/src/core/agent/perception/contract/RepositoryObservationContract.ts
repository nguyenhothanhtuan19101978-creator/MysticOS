export type RepositoryObservationType =

    "STRUCTURE_SCAN" |
    "ARCHITECTURE_SCAN" |
    "BUILD_ANALYSIS" |
    "DEPENDENCY_ANALYSIS";



export interface RepositoryObservationRequest {


    observationId:

        string;



    repositoryPath:

        string;



    type:

        RepositoryObservationType;



    requestedAt:

        number;
}



export interface RepositorySnapshot {


    repositoryPath:

        string;



    files:

        number;



    modules:

        number;



    domains:

        string[];



    signals:

        string[];



    timestamp:

        number;
}



export interface RepositoryObservationContract {


    observe(

        request:

            RepositoryObservationRequest

    ): RepositorySnapshot;
}