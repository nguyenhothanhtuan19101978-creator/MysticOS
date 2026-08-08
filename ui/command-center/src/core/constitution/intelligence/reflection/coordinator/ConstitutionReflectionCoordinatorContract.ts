export interface ConstitutionReflectionCoordinatorRequest {


    constitutionId:

        string;


    timestamp:

        number;

}



export interface ConstitutionReflectionCoordinatorResult {


    constitutionId:

        string;


    status:

        string;


    intelligenceScore:

        number;


    governanceEvidenceCreated:

        boolean;


    generatedAt:

        number;

}