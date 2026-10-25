export type MissionIntelligenceStatus =

    | "OBSERVING"
    | "ANALYZING"
    | "RECOMMENDING"
    | "GUIDING";


export interface MissionIntelligenceState {

    status:MissionIntelligenceStatus;

    currentMission:string;

    recommendedMission:string;

    confidence:number;

}



export const CurrentMissionIntelligence:

MissionIntelligenceState =

{

status:
"RECOMMENDING",

currentMission:
"Intelligence Awakening",

recommendedMission:
"Evolution Horizon",

confidence:
92

};
