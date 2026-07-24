// src/core/world-evolution/SpatialEvolutionEngine.ts


import {
    EvolutionPlanner
} from "./EvolutionPlanner";


import type {
    EvolutionRule
} from "./EvolutionRule";


import type {
    EvolutionState
} from "./EvolutionState";





export class SpatialEvolutionEngine {


    private rules: EvolutionRule[] = [];


    private planner: EvolutionPlanner;





    constructor(){


        this.planner = new EvolutionPlanner();


    }






    addRule(

        rule: EvolutionRule

    ){


        this.rules.push(rule);


    }







    evolve(

        state: EvolutionState

    ){



        const rule = this.rules[0];



        if(!rule){


            return null;


        }






        const plan =

            this.planner.createPlan(

                rule

            );







        return {


            worldId:

            state.worldId,



            previousGeneration:

            state.generation,



            generation:

            state.generation + 1,



            evolutionPlan:

            plan,



            timestamp:

            Date.now()



        };



    }







    rulesCount(){


        return this.rules.length;


    }





}