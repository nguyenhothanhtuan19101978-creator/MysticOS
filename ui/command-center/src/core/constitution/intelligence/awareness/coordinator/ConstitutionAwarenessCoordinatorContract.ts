export interface ConstitutionAwarenessCoordinatorRequest {


    constitutionId:

        string;


    timestamp:

        number;

}



export interface ConstitutionAwarenessCoordinatorResult {


    constitutionId:

        string;


    awarenessLevel:

        string;


    confidence:

        number;


    governanceSignalCreated:

        boolean;


    generatedAt:

        number;

}