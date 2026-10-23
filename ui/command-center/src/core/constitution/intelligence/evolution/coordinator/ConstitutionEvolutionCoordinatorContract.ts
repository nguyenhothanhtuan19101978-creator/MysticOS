export interface ConstitutionEvolutionCoordinatorRequest {


    constitutionId:

        string;


    sourceLearning:

        string;


    targetArea:

        string;


    confidence:

        number;


    createdAt:

        number;

}



export interface ConstitutionEvolutionCoordinatorResult {


    constitutionId:

        string;


    proposalId:

        string;


    impactLevel:

        string;


    riskLevel:

        string;


    evidenceLevel:

        string;


    governanceEvidenceCreated:

        boolean;


    confidence:

        number;


    maturityIndex:

        number;


    maturityStatus:

        string;


    generatedAt:

        number;

}