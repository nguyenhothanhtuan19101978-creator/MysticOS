// src/core/ui/reality/MysticRealityMemoryContract.ts


import type {
    MysticRealityEvidenceContract
} from "./MysticRealityEvidenceContract";



export interface MysticRealityMemoryContract {


    memoryId: string;


    evidence:

        MysticRealityEvidenceContract;



    storedAt: number;


}