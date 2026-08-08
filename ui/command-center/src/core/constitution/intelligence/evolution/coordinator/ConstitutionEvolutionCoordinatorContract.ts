export interface ConstitutionEvolutionCoordinatorRequest {


    constitutionId:

        string;


    timestamp:

        number;

}



export interface ConstitutionEvolutionCoordinatorResult {


    constitutionId:

        string;


    maturityIndex:

        number;


    maturityStatus:

        string;


    governanceEvidenceCreated:

        boolean;


    generatedAt:

        number;

}