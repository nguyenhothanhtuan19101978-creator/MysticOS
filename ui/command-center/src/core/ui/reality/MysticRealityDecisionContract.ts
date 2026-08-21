// src/core/ui/reality/MysticRealityDecisionContract.ts


export interface MysticRealityDecisionContract {


    decisionId: string;


    realityId: string;


    approved: boolean;



    action:

        | "OBSERVE"

        | "OPTIMIZE"

        | "NONE";



    reason: string;



    timestamp: number;


}