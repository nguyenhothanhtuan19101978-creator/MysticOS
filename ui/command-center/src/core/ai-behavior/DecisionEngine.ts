// src/core/ai-behavior/DecisionEngine.ts


import type {

    BehaviorModel

}

from "./BehaviorModel";





export class DecisionEngine {



select(

    behaviors:BehaviorModel[]

){



    return behaviors

        .filter(

            b => b.enabled

        )

        .sort(

            (a,b)=>

            b.priority -

            a.priority

        )[0];



}



}