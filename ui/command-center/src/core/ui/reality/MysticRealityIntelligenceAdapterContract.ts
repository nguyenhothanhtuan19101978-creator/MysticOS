// src/core/ui/reality/MysticRealityIntelligenceAdapterContract.ts


export interface MysticRealityIntelligenceAdapterContract {


    source:

        | "MYSTIC_EYES"

        | "MYSTIC_BRAIN"

        | "CONSTITUTION";


    capability: string;


    connected: boolean;


    timestamp: number;


}