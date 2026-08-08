import {
    UnifiedStateRegistry
} from "../UnifiedStateRegistry";


import {
    StateSynchronizationEngine
} from "../StateSynchronizationEngine";


import {
    StateGovernanceBoundary
} from "../StateGovernanceBoundary";


import type {
    WorldStateContract
} from "../WorldStateContract";



export class ThreeWorldsStateIntegrationTest {



    run() {


        const registry =
            new UnifiedStateRegistry();



        const syncEngine =
            new StateSynchronizationEngine(
                registry
            );



        const governance =
            new StateGovernanceBoundary();



        const machineState:
            WorldStateContract =
        {

            stateId:
                "MACHINE-STATE-001",


            world:
                "MACHINE_WORLD",


            status:
                "ACTIVE",


            version:
                1,


            data:
            {
                runtime:
                    "READY"
            },


            evidenceId:
                "EXECUTION-EVIDENCE-001",


            updatedAt:
                Date.now()

        };



        const governanceResult =
            governance.evaluate(

                "MACHINE_WORLD",

                machineState

            );



        const syncResult =
            syncEngine.synchronize(

                machineState

            );



        const stored =
            registry.get(

                "MACHINE_WORLD"

            );



        return {


            governance:
                governanceResult.allowed,


            synchronized:
                syncResult.synchronized,


            stored:
                !!stored,


            version:
                stored?.version ?? 0

        };

    }

}