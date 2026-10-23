/**
 * Mystic Intelligence Framework (MIF)
 *
 * SandboxRunner
 *
 * Executes first MIF validation flow
 * through Registry and Builder.
 *
 * MCK-011
 */


import {
    IntelligenceRegistry
} from "../registry/IntelligenceRegistry";


import {
    PipelineBuilder
} from "../builder/PipelineBuilder";


import {
    DummyStage
} from "./DummyStage";


import {
    createSandboxReport
} from "./SandboxReport";


import type {
    IntelligenceContext
} from "../contracts/IntelligenceContext";


import type {
    DummyEvidence
} from "./DummyEvidence";





export async function runSandbox(){



    const context:
    IntelligenceContext<DummyEvidence> =
    {


        evidence:
        {

            message:
                "MIF Sandbox",

            value:
                21

        },



        metadata:
        {

            domain:
                "Sandbox",

            version:
                "0.1",

            timestamp:
                new Date()
                .toISOString()

        },



        artifacts:
            new Map(),



        diagnostics:
            []

    };







    const registry =
        new IntelligenceRegistry();





    registry.register(

        new DummyStage()

    );







    const builder =
        new PipelineBuilder(
            registry
        );







    const pipeline =
        builder.build([

            "dummy-stage"

        ]);







    const results =
        await pipeline.execute(
            context
        );







    return createSandboxReport(

        results,

        context.artifacts,

        context.diagnostics

    );


}