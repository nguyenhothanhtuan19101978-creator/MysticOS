export interface CapabilityGrowthRecord {


    recordId:

        string;


    constitutionId:

        string;


    capabilityId:

        string;


    capabilityName:

        string;


    score:

        number;


    timestamp:

        number;

}



export interface CapabilityGrowthHistory {


    constitutionId:

        string;


    records:

        CapabilityGrowthRecord[];


    currentScore:

        number;


    generatedAt:

        number;

}