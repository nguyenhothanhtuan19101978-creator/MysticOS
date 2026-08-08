export interface ConstitutionExecutionCoordinatorRequest {


    entityId:

        string;


    planId:

        string;


    objective:

        string;


    requirements:

        string[];


    confidence:

        number;


    createdAt:

        number;

}



export interface ConstitutionExecutionCoordinatorResult {


    entityId:

        string;


    planId:

        string;


    readinessStatus:

        string;


    boundaryState:

        string;


    governanceEvidenceCreated:

        boolean;


    confidence:

        number;


    generatedAt:

        number;

}