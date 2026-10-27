/**
 * Mystic Intelligence Framework (MIF)
 *
 * Sandbox CLI Runner
 *
 * MCK-008
 */


import {
    runSandbox
} from "../../src/core/intelligence/sandbox/SandboxRunner";




async function main(){


    const report =
        await runSandbox();



    console.log(
        "=== MIF Sandbox Validation ==="
    );



    console.log(
        `Success: ${report.success}`
    );



    console.log(
        "Artifacts:"
    );



    report.artifacts.forEach(
        artifact =>
        {

            console.log(
                `- ${artifact.key}:`,
                artifact.value
            );

        }
    );



    console.log(
        "Diagnostics:"
    );



    report.diagnostics.forEach(
        diagnostic =>
        {

            console.log(
                `- ${diagnostic.level}: ${diagnostic.message}`
            );

        }
    );


}



main();