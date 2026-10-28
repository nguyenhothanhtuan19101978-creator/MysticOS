export interface CivilizationJourneyRecord {

    realmId:string;

    realmName:string;

    visitedAt:string;

    status:
    | "VISITED"
    | "ACTIVE"
    | "DISCOVERED";

}



export const CivilizationJourneyMemory:

CivilizationJourneyRecord[] =

[

{

realmId:
"founder-sanctum",

realmName:
"ðŸ› Founder Sanctum",

visitedAt:
new Date().toISOString(),

status:
"ACTIVE"

}

];
