import { IntelligencePipelineManager }
from "./IntelligencePipelineManager";

import { IntelligenceStateTracker }
from "./IntelligenceStateTracker";


export class ContextOrchestrationEngine {


    private pipeline =
        new IntelligencePipelineManager();


    private tracker =
        new IntelligenceStateTracker();



    orchestrate(context: unknown) {


        this.tracker.update(
            "pipeline",
            "started"
        );


        const result =
            this.pipeline.process(context);


        this.tracker.update(
            "pipeline",
            "completed"
        );


        return {

            result,

            state:
                this.tracker.history()

        };

    }


}
