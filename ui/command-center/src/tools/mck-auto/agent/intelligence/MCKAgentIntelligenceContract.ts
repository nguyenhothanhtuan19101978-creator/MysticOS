export type MCKAgentInsightType =

    | "OBSERVATION"

    | "ANALYSIS"

    | "RECOMMENDATION"

    | "RISK";



export interface MCKAgentInsight {


    insightId:

        string;


    type:

        MCKAgentInsightType;


    mckId:

        string;


    description:

        string;


    confidence:

        number;


    timestamp:

        number;

}



export interface MCKAgentIntelligenceContext {


    sessionId:

        string;


    mckId:

        string;


    runtimeState:

        string;


    evidenceCount:

        number;


}