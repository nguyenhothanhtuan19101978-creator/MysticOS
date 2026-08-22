export interface IntelligenceNodeInput {


    nodeId:
    string;


    knowledgeWeight:
    number;


    observationQuality:
    number;


    learningContribution:
    number;

}



export interface CollectiveIntelligenceInput {


    realityId:
    string;


    nodes:
    IntelligenceNodeInput[];

}



export interface CollectiveIntelligenceState {


    realityId:
    string;


    intelligenceResonance:
    number;


    activeNodes:
    number;


    collectiveConfidence:
    number;


    explanation:
    string;


    timestamp:
    number;

}