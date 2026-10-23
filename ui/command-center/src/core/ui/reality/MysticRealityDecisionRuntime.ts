import type { MysticRealityLearningContract } from "../../intelligence/brain/learning/MysticRealityLearningContract";
// src/core/ui/reality/MysticRealityDecisionRuntime.ts


import {
    MysticRealityGovernanceBoundary
} from "./MysticRealityGovernanceBoundary";


export class MysticRealityDecisionRuntime {



    private readonly governance:

        MysticRealityGovernanceBoundary;



    constructor(

        governance:

            MysticRealityGovernanceBoundary

    ){

        this.governance = governance;

    }



    process(

        insight:

            MysticRealityLearningContract

    ){

        return this.governance.evaluate(

            insight

        );

    }


}