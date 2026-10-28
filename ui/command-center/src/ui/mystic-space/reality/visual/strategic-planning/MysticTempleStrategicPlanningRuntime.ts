import {

    MysticTempleStrategicPlanningEngine

} from "./MysticTempleStrategicPlanningEngine";


import type {

    MysticRealityStrategicContext

} from "./MysticTempleStrategicPlanningContract";



export class MysticTempleStrategicPlanningRuntime {


    private engine =
        new MysticTempleStrategicPlanningEngine();



    plan(

        context:
        MysticRealityStrategicContext

    ){

        return this.engine.createPlan(
            context
        );

    }

}