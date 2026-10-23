export interface ConstitutionHealthMemoryRecord {


    recordId:

        string;


    constitutionId:

        string;


    health:

        string;


    confidence:

        number;


    evidenceCount:

        number;


    timestamp:

        number;

}



export interface ConstitutionHealthTrendHistory {


    constitutionId:

        string;


    records:

        ConstitutionHealthMemoryRecord[];


    latestHealth:

        string;


    averageConfidence:

        number;


    generatedAt:

        number;

}