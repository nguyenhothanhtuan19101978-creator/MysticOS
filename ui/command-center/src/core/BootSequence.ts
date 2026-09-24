
import {
    securityRuntimeCoordinatorListener
}
from "./security";

// src/core/BootSequence.ts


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
    StartObserver
}
from "./runtime/SystemObserver";


import {
    ActivateLegacyRuntimeEventAdapter
}
from "./events/LegacyRuntimeEventAdapter";


import {
    RuntimeMonitor
}
from "../runtime/RuntimeMonitor";


import {
    RuntimeEventProbe
}
from "./events/RuntimeEventProbe";


import {
    runtimeSecurityEventListener
}
from "./security/bridge/RuntimeSecurityEventListener";


import {
    StartMysticEyeRuntimeBridge
}
from "./founder/perception/bridge/startMysticEyeRuntimeBridge";


import {
    StartTemporalPerception
}
from "./founder/perception/temporal/startTemporalPerception";


import {
    StartAwarenessPipelineRuntime
}
from "./founder/perception/context/startAwarenessPipelineRuntime";

import {
    councilAutonomousWorkRuntime,
} from "./council/work/CouncilAutonomousWorkRuntime";

import {
    StrategicAwarenessDemandProducer,
} from "./council/work/StrategicAwarenessDemandProducer";

import {
    strategicAwarenessSurfaceSignal,
} from "./world/constitution/StrategicAwarenessSurfaceSignal";

import {
    ProductionDemandFormationBoundary,
} from "./council/work/ProductionDemandFormationBoundary";

import {
    councilWorkIntentQueue,
} from "./council/work/CouncilWorkIntentSource";

import {
  productionCouncilObjectiveActivation,
} from "./council/work/ProductionCouncilObjectiveActivation";

export const strategicAwarenessDemandProducer =
    new StrategicAwarenessDemandProducer(
        strategicAwarenessSurfaceSignal,
        new ProductionDemandFormationBoundary(),
        councilWorkIntentQueue,
    );




/**
 * MysticOS Genesis Activation
 *
 * Runtime already booted by Kernel Bootstrap.
 *
 * This layer activates:
 *
 * - Observer
 * - Awareness
 * - Intelligence Loop
 * - Cognitive Core
 *
 */



export async function GenesisActivation(){



    console.log(

        "âœ¨ MysticOS Genesis Activation Starting..."

    );




    try {



        /*
         * Runtime Layer
         */

        console.log(

            "âš™ Initializing Runtime..."

        );


        /*
         * Runtime Event Perception Bridge
         */

        ActivateLegacyRuntimeEventAdapter();


        runtimeSecurityEventListener.start();


        /*
         * Runtime Monitor
         */

        const runtimeMonitor =
            new RuntimeMonitor();


        runtimeMonitor.start();


        /*
         * Runtime Event Verification Probe
         */

        RuntimeEventProbe();


        StartMysticEyeRuntimeBridge();


        StartTemporalPerception();


        StartAwarenessPipelineRuntime();


        securityRuntimeCoordinatorListener.start();



        if(

            runtimeService &&

            typeof runtimeService.initialize === "function"

        ){

            await runtimeService.initialize();

        }






        /*
         * Observer
         */

        console.log(

            "ðŸ‘ Starting Observer..."

        );



        if(

            typeof StartObserver === "function"

        ){

            StartObserver();

        }







        /*
         * Awareness Layer
         */

        console.log(

            "ðŸ§  Activating Awareness..."

        );



        if(

            typeof ActivateAwareness === "function"

        ){

            ActivateAwareness();

        }








        /*
         * Intelligence Loop
         */

        console.log(

            "ðŸ”® Starting Intelligence Loop..."

        );



        if(

            intelligenceLoop &&

            typeof intelligenceLoop.start === "function"

        ){

            intelligenceLoop.start();

        }








        /*
         * Cognitive Core
         */

        console.log(

            "ðŸ§  Activating Cognitive Core..."

        );



        if(

            cognitiveCoordinator &&

            typeof cognitiveCoordinator.activate === "function"

        ){

            cognitiveCoordinator.activate();

        }


                /*
         * Council Autonomous Work
         *
         * Security remains authoritative inside
         * CouncilAutonomousActivation.
         *
         * No work is consumed when the security
         * context is not authenticated/valid.
         */

        console.log(
            "🏛 Activating Council Autonomous Work..."
        );
strategicAwarenessDemandProducer.start();
productionCouncilObjectiveActivation.start();

        councilAutonomousWorkRuntime.start();




        console.log(

            "âœ¨ MysticOS Genesis Activation COMPLETE"

        );



        return {


            success:true,


            status:"ONLINE"


        };




    }



    catch(error){



        console.error(

            "âŒ MysticOS Genesis Activation Failed",

            error

        );



        return {


            success:false,


            status:"FAILED",


            error


        };


    }


}






/**
 * Backward compatibility
 *
 * Older modules use GenesisBoot()
 *
 */


export async function GenesisBoot(){


    return GenesisActivation();


}












