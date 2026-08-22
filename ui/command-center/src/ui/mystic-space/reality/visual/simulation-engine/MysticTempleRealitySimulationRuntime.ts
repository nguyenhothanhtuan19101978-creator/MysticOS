import {

    MysticTempleRealityScenarioEngine

} from "./MysticTempleRealityScenarioEngine";


import type {

    MysticRealitySimulationInput

} from "./MysticTempleRealitySimulationContract";



export class MysticTempleRealitySimulationRuntime {


    private engine =
        new MysticTempleRealityScenarioEngine();



    simulate(

        input:
        MysticRealitySimulationInput

    ){

        return this.engine.simulate(
            input
        );

    }

}