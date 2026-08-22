import {

    MysticTempleEvolutionGovernanceLoopEngine

} from "./MysticTempleEvolutionGovernanceLoopEngine";


import type {

    EvolutionGovernanceLoopInput

} from "./MysticTempleEvolutionGovernanceLoopContract";



export class MysticTempleEvolutionGovernanceLoopRuntime {


    private engine =
        new MysticTempleEvolutionGovernanceLoopEngine();



    review(

        input:
        EvolutionGovernanceLoopInput

    ){

        return this.engine.evaluate(
            input
        );

    }

}