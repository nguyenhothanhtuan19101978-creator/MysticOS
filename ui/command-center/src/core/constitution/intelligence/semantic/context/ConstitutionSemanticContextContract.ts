export interface ConstitutionSemanticContextRequest {


    entityId:

        string;


    relatedMeanings:

        string[];


}



export interface ConstitutionSemanticContextResult {


    entityId:

        string;


    understanding:

        string;


    semanticConfidence:

        number;


    createdAt:

        number;

}