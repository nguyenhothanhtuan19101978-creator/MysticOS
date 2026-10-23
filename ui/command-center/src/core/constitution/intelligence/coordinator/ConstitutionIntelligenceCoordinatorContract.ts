export interface ConstitutionIntelligenceCoordinatorRequest {


    constitutionId:

        string;


    timestamp:

        number;

}



export interface ConstitutionIntelligenceCoordinatorResult {


    constitutionId:

        string;


    health:

        string;


    confidence:

        number;


    evidenceCount:

        number;


    governanceReady:

        boolean;


    surfaceReady:

        boolean;


    generatedAt:

        number;

}