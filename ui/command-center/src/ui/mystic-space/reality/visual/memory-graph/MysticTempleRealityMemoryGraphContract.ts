export type MysticRealityMemoryNodeType =
    | "EVENT"
    | "DECISION"
    | "EVOLUTION"
    | "GOVERNANCE"
    | "EXECUTION";


export type MysticRealityMemoryRelation =
    | "CAUSED_BY"
    | "EVOLVED_FROM"
    | "APPROVED_BY"
    | "RESULTED_IN";


export interface MysticTempleRealityMemoryNode {


    id:
    string;


    realityId:
    string;


    type:
    MysticRealityMemoryNodeType;


    content:
    string;


    timestamp:
    number;

}



export interface MysticTempleRealityMemoryEdge {


    from:
    string;


    to:
    string;


    relation:
    MysticRealityMemoryRelation;


    timestamp:
    number;

}