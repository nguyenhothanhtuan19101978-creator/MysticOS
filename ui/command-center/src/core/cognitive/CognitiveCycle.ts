// src/core/cognitive/CognitiveCycle.ts


import {

    intelligenceLoop

}

from "../intelligence";



export class CognitiveCycle {



    start(){


        console.log(

            "🧠 Cognitive Cycle Starting..."

        );



        intelligenceLoop.start();



        console.log(

            "🧠 Cognitive Cycle READY"

        );


    }





    stop(){


        intelligenceLoop.stop();



        console.log(

            "🧠 Cognitive Cycle STOPPED"

        );


    }



}





export const cognitiveCycle =

new CognitiveCycle();