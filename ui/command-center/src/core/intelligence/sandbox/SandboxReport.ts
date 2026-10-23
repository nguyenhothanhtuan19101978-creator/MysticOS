/**
 * Mystic Intelligence Framework (MIF)
 *
 * SandboxReport
 *
 * Converts sandbox execution output
 * into readable validation evidence.
 *
 * MCK-008
 */


import type {
    StageResult
} from "../contracts/StageResult";


import type {
    Artifact
} from "../contracts/Artifact";


import type {
    Diagnostic
} from "../contracts/Diagnostics";





export interface SandboxReport {


    success: boolean;



    stages: StageResult[];



    artifacts:
        Artifact[];



    diagnostics:
        Diagnostic[];



}



export function createSandboxReport(

    results: StageResult[],

    artifacts: Map<
        string,
        Artifact
    >,

    diagnostics: Diagnostic[]

):
SandboxReport {


    return {


        success:
            results.every(
                item =>
                    item.success
            ),



        stages:
            results,



        artifacts:
            Array.from(
                artifacts.values()
            ),



        diagnostics

    };


}