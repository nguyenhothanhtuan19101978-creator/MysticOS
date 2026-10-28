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

        "✨ MysticOS Genesis Activation Starting..."

    );




    try {



        /*
         * Runtime Layer
         */

        console.log(

            "⚙ Initializing Runtime..."

        );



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

            "👁 Starting Observer..."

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

            "🧠 Activating Awareness..."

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

            "🔮 Starting Intelligence Loop..."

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

            "🧠 Activating Cognitive Core..."

        );



        if(

            cognitiveCoordinator &&

            typeof cognitiveCoordinator.activate === "function"

        ){

            cognitiveCoordinator.activate();

        }







        console.log(

            "✨ MysticOS Genesis Activation COMPLETE"

        );



        return {


            success:true,


            status:"ONLINE"


        };




    }



    catch(error){



        console.error(

            "❌ MysticOS Genesis Activation Failed",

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