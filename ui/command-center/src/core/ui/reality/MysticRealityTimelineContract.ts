// src/core/ui/reality/MysticRealityTimelineContract.ts


import type {
    MysticRealityMemoryContract
} from "./MysticRealityMemoryContract";



export interface MysticRealityTimelineContract {


    realityId: string;


    events:

        MysticRealityMemoryContract[];



    generatedAt: number;


}