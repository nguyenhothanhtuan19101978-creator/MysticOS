export type CollectiveFieldStatus =

    | "DORMANT"
    | "CONNECTING"
    | "ACTIVE"
    | "EVOLVING";


export interface CollectiveIntelligenceState {

    status:CollectiveFieldStatus;

    connectedNodes:number;

    awarenessLevel:number;

    sharedKnowledge:number;

}



export const CurrentCollectiveIntelligence:

CollectiveIntelligenceState =

{

status:
"ACTIVE",

connectedNodes:
42,

awarenessLevel:
97,

sharedKnowledge:
95

};
