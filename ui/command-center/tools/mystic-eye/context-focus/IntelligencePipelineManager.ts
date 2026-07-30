import { ContextFlowCoordinator }
from "./ContextFlowCoordinator";


export class IntelligencePipelineManager {


    private coordinator =
        new ContextFlowCoordinator();



    process(payload: unknown) {


        const stages = [

            "observation",

            "reasoning",

            "memory",

            "prediction",

            "insight",

            "governance"

        ];


        return stages.map(stage =>

            this.coordinator.execute(
                stage,
                payload
            )

        );

    }


}
