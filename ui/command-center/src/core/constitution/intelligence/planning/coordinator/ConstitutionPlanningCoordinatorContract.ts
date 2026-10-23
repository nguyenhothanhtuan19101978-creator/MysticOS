export interface ConstitutionPlanningCoordinatorRequest {


    entityId:

        string;


    decisionInsight:

        string;


    objective:

        string;


    constraints:

        string[];


    confidence:

        number;


    createdAt:

        number;

}



export interface ConstitutionPlanningCoordinatorResult {


    entityId:

        string;


    planId:

        string;


    validationStatus:

        string;


    governanceEvidenceCreated:

        boolean;


    confidence:

        number;


    generatedAt:

        number;

}