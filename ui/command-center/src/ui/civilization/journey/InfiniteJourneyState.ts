export type JourneyPhase =

    | "BEGINNING"
    | "EXPLORING"
    | "DISCOVERING"
    | "EVOLVING";


export interface InfiniteJourneyState {

    phase:JourneyPhase;

    currentRealm:string;

    discoveredRealms:number;

    journeyEnergy:number;

}



export const CurrentInfiniteJourney:

InfiniteJourneyState =

{

phase:
"EXPLORING",

currentRealm:
"Living Civilization Reality",

discoveredRealms:
12,

journeyEnergy:
96

};
