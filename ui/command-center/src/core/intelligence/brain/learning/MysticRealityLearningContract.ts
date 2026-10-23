// src/core/intelligence/brain/learning/MysticRealityLearningContract.ts


export interface MysticRealityLearningContract {


    realityId: string;


    observedEvents: number;



    stableLayers: string[];



    healthTrend:

        | "STABLE"

        | "UNSTABLE";



    generatedAt: number;


}