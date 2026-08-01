/**
 * Mystic Intelligence Framework (MIF)
 *
 * SandboxRunner
 *
 * Executes first MIF validation flow.
 *
 * MCK-007
 */


import {
    IntelligencePipeline
} from "../pipeline/IntelligencePipeline";


import {
    DummyStage
} from "./DummyStage";


import type {
    IntelligenceContext
} from "../contracts/IntelligenceContext";


import type {
    DummyEvidence
} from "./DummyEvidence";


import {
    createSandboxReport
} from "./SandboxReport";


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



    const pipeline =
        new IntelligencePipeline([

            new DummyStage()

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