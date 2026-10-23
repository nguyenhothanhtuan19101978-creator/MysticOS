import {
    FounderSovereigntyAuthority
} from "../sovereignty/FounderSovereigntyKernel";


import type {
    FounderSovereigntyKernel
} from "../sovereignty/FounderSovereigntyKernel";



export interface FounderSovereigntyIntegrationResult {

    success:
        boolean;


    checks:
        string[];

}



export class FounderSovereigntyFullIntegrationTest {


    run():
        FounderSovereigntyIntegrationResult {


        const checks: string[] = [];



        const authority =
            new FounderSovereigntyAuthority(
                "founder-primary"
            );



        const sovereigntyKernel:
            FounderSovereigntyKernel =
                authority.getKernel();



        if (
            sovereigntyKernel.sovereigntyLevel ===
            "ABSOLUTE"
        ) {

            checks.push(
                "Founder sovereignty kernel initialized"
            );
        }



        if (
            authority.hasCapability(
                "DEFINE_INTENT"
            )
        ) {

            checks.push(
                "Founder intent authority verified"
            );
        }



        if (
            authority.hasCapability(
                "OBSERVE_SYSTEM_STATE"
            )
        ) {

            checks.push(
                "Founder observation capability verified"
            );
        }



        return {

            success:
                checks.length === 3,

            checks

        };
    }
}