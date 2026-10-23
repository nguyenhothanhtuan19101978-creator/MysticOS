/**
 * Mystic Intelligence Framework (MIF)
 *
 * DummyStage
 *
 * First executable Intelligence Stage.
 *
 * MCK-007
 */


import type {
    IntelligenceStage
} from "../contracts/IntelligenceStage";


import type {
    IntelligenceContext
} from "../contracts/IntelligenceContext";


import type {
    StageResult
} from "../contracts/StageResult";


import type {
    DummyEvidence
} from "./DummyEvidence";



export class DummyStage
implements IntelligenceStage<DummyEvidence> {


    readonly id =
        "dummy-stage";


    readonly name =
        "Dummy Validation Stage";



    async execute(
        context:
        IntelligenceContext<DummyEvidence>
    ):
    Promise<StageResult> {


        context.diagnostics.push({

            level:
                "INFO",

            message:
                `Processed: ${context.evidence.message}`,

            timestamp:
                new Date()
                .toISOString(),

            stage:
                this.id

        });



        context.artifacts.set(

            "dummy-result",

            {

                key:
                    "dummy-result",

                value:
                    context.evidence.value * 2,

                producer:
                    this.id,

                timestamp:
                    new Date()
                    .toISOString()

            }

        );



        return {

            success:
                true,

            durationMs:
                0

        };

    }


}