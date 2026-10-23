export interface ConstitutionReflectionCoordinatorRequest {


    constitutionId:

        string;


    entityId:

        string;


    planId:

        string;


    expectedOutcome:

        string;


    observedOutcome:

        string;


    evidence:

        string[];


    confidence:

        number;


    createdAt:

        number;

}



export interface ConstitutionReflectionCoordinatorResult {


    constitutionId:

        string;


    entityId:

        string;


    planId:

        string;


    reflectionStatus:

        string;


    learningPatternType:

        string;


    governanceEvidenceCreated:

        boolean;


    confidence:

        number;


    generatedAt:

        number;

}