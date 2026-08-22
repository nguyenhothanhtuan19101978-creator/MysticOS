import {

    MysticTempleEvolutionOrchestrationEngine

} from "./MysticTempleEvolutionOrchestrationEngine";


import type {

    MysticEvolutionOrchestrationInput

} from "./MysticTempleEvolutionOrchestrationContract";



export class MysticTempleEvolutionOrchestrationRuntime {


    private engine =
        new MysticTempleEvolutionOrchestrationEngine();



    execute(

        input:
        MysticEvolutionOrchestrationInput

    ){

        return this.engine.orchestrate(
            input
        );

    }

}