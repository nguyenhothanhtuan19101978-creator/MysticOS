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

            any

    ){

        return this.governance.evaluate(

            insight

        );

    }


}