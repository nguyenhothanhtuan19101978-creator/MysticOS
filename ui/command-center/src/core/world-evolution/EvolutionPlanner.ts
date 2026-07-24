// src/core/world-evolution/EvolutionPlanner.ts


import type {

    EvolutionRule

}

from "./EvolutionRule";





export interface EvolutionPlan {


    action:string;


    impact:number;


    priority:number;


}





export class EvolutionPlanner {



createPlan(

    rule:EvolutionRule

):EvolutionPlan {



    return {


        action:

        rule.improvement,



        impact:

        rule.impact,



        priority:

        rule.priority



    };



}



}