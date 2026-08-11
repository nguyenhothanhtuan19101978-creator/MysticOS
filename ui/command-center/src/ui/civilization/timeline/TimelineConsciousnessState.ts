export type TimelineEra =

    | "GENESIS"
    | "AWAKENING"
    | "INTELLIGENCE"
    | "EVOLUTION"
    | "HORIZON";


export interface TimelineConsciousnessState {

    currentEra:TimelineEra;

    activeMilestone:string;

    timelineEnergy:number;

}



export const CurrentTimelineState:

TimelineConsciousnessState =

{

currentEra:
"EVOLUTION",

activeMilestone:
"Adaptive Civilization Growth",

timelineEnergy:
97

};
