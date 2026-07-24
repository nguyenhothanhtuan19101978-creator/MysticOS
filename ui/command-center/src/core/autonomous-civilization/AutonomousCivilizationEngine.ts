// src/core/autonomous-civilization/AutonomousCivilizationEngine.ts


import {

    CivilizationAnalyzer

}

from "./CivilizationAnalyzer";


import type {

    CivilizationState

}

from "./CivilizationState";


import type {

    AutonomousDecision

}

from "./AutonomousDecision";





export class AutonomousCivilizationEngine {



private analyzer:

CivilizationAnalyzer;





constructor(){


    this.analyzer =

        new CivilizationAnalyzer();



}





evaluate(

    state:CivilizationState

){


    return this.analyzer.analyze(

        state

    );


}





decide(

    health:number

):AutonomousDecision {



    return {


        action:

        health >= 0.7

        ?

        "expand-civilization"

        :

        "optimize-civilization",



        confidence:

        health,



        priority:

        health >= 0.7

        ?

        1

        :

        0.5,



        timestamp:

        Date.now()



    };



}



}