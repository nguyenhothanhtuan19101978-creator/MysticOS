// src/core/ai-behavior/BehaviorExecutor.ts


import type {

    BehaviorModel

}

from "./BehaviorModel";





export class BehaviorExecutor {



run(

    behavior:BehaviorModel

){


    if(

        !behavior.enabled

    )

        return;



    console.log(

        "🧠 Executing Behavior:",

        behavior.name

    );


    behavior.execute();



}



}