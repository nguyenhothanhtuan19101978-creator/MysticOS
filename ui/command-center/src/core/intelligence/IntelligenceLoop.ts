// src/core/intelligence/IntelligenceLoop.ts


import type {

    IntelligenceState

}

from "./IntelligenceState";





export class IntelligenceLoop {



    private state: IntelligenceState = {


        active: false,


        processedEvents: 0,


        decisions: 0,


        actions: 0,


        lastUpdate: Date.now()


    };





    start(): void {



        this.state.active = true;



        this.state.lastUpdate =

        Date.now();



        console.log(

            "🧠 Intelligence Loop Started"

        );


    }





    stop(): void {



        this.state.active = false;



        this.state.lastUpdate =

        Date.now();



        console.log(

            "🧠 Intelligence Loop Stopped"

        );


    }





    recordEvent(): void {


        this.state.processedEvents++;


        this.state.lastUpdate =

        Date.now();


    }





    recordDecision(): void {


        this.state.decisions++;


        this.state.lastUpdate =

        Date.now();


    }





    recordAction(): void {


        this.state.actions++;


        this.state.lastUpdate =

        Date.now();


    }





    getState(): IntelligenceState {


        return this.state;


    }



}





export const intelligenceLoop =

new IntelligenceLoop();