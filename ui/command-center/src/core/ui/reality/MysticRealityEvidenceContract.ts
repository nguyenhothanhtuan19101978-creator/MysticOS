// src/core/ui/reality/MysticRealityEvidenceContract.ts


export interface MysticRealityEvidenceContract {


    evidenceId: string;


    realityId: string;


    status:

        | "HEALTHY"

        | "DEGRADED"

        | "INACTIVE";



    layers: string[];



    observers:

    {

        eyes: boolean;

        brain: boolean;

    };



    timestamp: number;


}