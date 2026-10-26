// src/core/BootSequence.ts



import {
    councilAutonomousWorkRuntime
} from "./council/work/CouncilAutonomousWorkRuntime";

import {
    productionCouncilObjectiveActivation
} from "./council/work/ProductionCouncilObjectiveActivation";

import {
    councilWorkIntentQueue
} from "./council/work/CouncilWorkIntentSource";

import {
    ProductionDemandFormationBoundary
} from "./council/work/ProductionDemandFormationBoundary";

import {
    StrategicAwarenessDemandProducer
} from "./council/work/StrategicAwarenessDemandProducer";

import {
    strategicAwarenessSurfaceSignal
} from "./world/constitution/StrategicAwarenessSurfaceSignal";
import {
    runtimeService
}
from "./services";



import {
    cognitiveCoordinator
}
from "./cognitive";



import {
    intelligenceLoop
}
from "./intelligence";



import {
    ActivateAwareness
}
from "../companion/Awareness";



import {
    registerWorld
}
from "./world/registerWorld";



import {
    StartObserver
}
from "./runtime/SystemObserver";





export async function GenesisBoot(){

    console.log(
        "🚀 MysticOS Genesis Boot Starting..."
    );



    try {


        console.log(
            "⚙️ Initializing Runtime..."
        );


        if(
            runtimeService &&
            typeof runtimeService.initialize === "function"
        ){

            await runtimeService.initialize();

        }



        console.log(
            "🌎 Registering World..."
        );


        if(
            typeof registerWorld === "function"
        ){

            registerWorld();

        }



        console.log(
            "👁 Starting Observer..."
        );


        if(
            typeof StartObserver === "function"
        ){

            StartObserver();

        }



        console.log(
            "🧠 Activating Awareness..."
        );


        if(
            typeof ActivateAwareness === "function"
        ){

            ActivateAwareness();

        }



        console.log(
            "🔮 Starting Intelligence Loop..."
        );


        if(
            intelligenceLoop &&
            typeof intelligenceLoop.start === "function"
        ){

            intelligenceLoop.start();

        }



        console.log(
            "🧠 Activating Cognitive Core..."
        );


        if(
            cognitiveCoordinator &&
            typeof cognitiveCoordinator.activate === "function"
        ){

            cognitiveCoordinator.activate();

        }



        console.log(
            "✨ MysticOS Genesis Boot COMPLETE"
        );



        return {


            success:true,


            status:"ONLINE"


        };



    }

    catch(error){


        console.error(

            "❌ MysticOS Boot Failed",

            error

        );



        return {


            success:false,


            status:"FAILED",


            error


        };


    }



}
export const strategicAwarenessDemandProducer =
    new StrategicAwarenessDemandProducer(
        strategicAwarenessSurfaceSignal,
        new ProductionDemandFormationBoundary(),
        councilWorkIntentQueue,
    );

export async function GenesisActivation(): Promise<{ success: boolean }> {
    await councilAutonomousWorkRuntime.start();
    strategicAwarenessDemandProducer.start();
    productionCouncilObjectiveActivation.start();
    return { success: true };
}
