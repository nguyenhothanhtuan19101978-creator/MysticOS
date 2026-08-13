export interface ConsciousnessSyncIntelligenceState {


    worldId:string;


    stability:number;


    driftLevel:number;


    evolutionDirection:
        | "STABLE"
        | "DRIFTING"
        | "EVOLVING";


}
