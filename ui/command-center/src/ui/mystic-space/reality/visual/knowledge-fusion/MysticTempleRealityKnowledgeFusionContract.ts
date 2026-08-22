export type MysticKnowledgeDomain =
    | "REALITY"
    | "CIVILIZATION"
    | "ARCHITECTURE"
    | "EVOLUTION"
    | "GOVERNANCE";


export interface MysticTempleKnowledgeFragment {


    sourceId:
    string;


    realityId:
    string;


    domain:
    MysticKnowledgeDomain;


    concept:
    string;


    confidence:
    number;


    timestamp:
    number;

}



export interface MysticKnowledgeFusionRecord {


    fragmentId:
    string;


    accepted:
    boolean;


    reason:
    string;


    timestamp:
    number;

}