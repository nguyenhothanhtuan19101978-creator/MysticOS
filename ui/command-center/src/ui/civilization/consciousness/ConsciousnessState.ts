export type ConsciousnessSyncState =

    | "DORMANT"
    | "SYNCING"
    | "CONNECTED"
    | "HARMONIZED";


export interface CivilizationConsciousnessState {

    syncState:ConsciousnessSyncState;

    founderIntent:string;

    globalPulse:number;

    realmConnections:number;

}


export const initialConsciousnessState:

CivilizationConsciousnessState =

{

syncState:"CONNECTED",

founderIntent:
"Observe Civilization",

globalPulse:100,

realmConnections:5

};
