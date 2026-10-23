import type {
    RepositorySnapshot
} from "./RepositoryObservationContract";



export type RepositoryEvidenceLevel =

    "INFO" |
    "WARNING" |
    "CRITICAL";



export interface RepositoryEvidenceContract {


    evidenceId:

        string;



    observationId:

        string;



    snapshot:

        RepositorySnapshot;



    level:

        RepositoryEvidenceLevel;



    findings:

        string[];



    confidence:

        number;



    createdAt:

        number;
}