// src/core/ui/reality/MysticRealityEvidenceBindingContract.ts


export interface MysticRealityEvidenceBindingContract {


    source:

        | "REALITY_RUNTIME"

        | "MYSTIC_EYES"

        | "MYSTIC_BRAIN"

        | "CONSTITUTION";



    eventType: string;



    payload: unknown;



    timestamp: number;


}