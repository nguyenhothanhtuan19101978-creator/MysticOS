import {
    FounderRuntimeAuthorityGateway
} from "../runtime/FounderRuntimeAuthorityGateway";

import {
    FounderRuntimeProtectionEnforcement
} from "../runtime/FounderRuntimeProtectionEnforcement";


export interface FounderRuntimeIntegrationResult {

    success: boolean;

    checks: string[];
}



export class FounderRuntimeGovernanceIntegrationTest {


    run():
        FounderRuntimeIntegrationResult {


        const checks: string[] = [];



        const authorityGateway =
            new FounderRuntimeAuthorityGateway();



        const authorization =
            authorityGateway.authorize(

                {
                    action:
                        "runtime-operation",

                    requiresProtectionCheck:
                        true
                },

                {
                    founderAuthorityActive:
                        true,

                    protectedMode:
                        true,

                    intentSource:
                        "FOUNDER",

                    timestamp:
                        Date.now()
                }
            );



        if (
            authorization.allowed
        ) {

            checks.push(
                "Founder runtime authority verified"
            );
        }



        const protection =
            new FounderRuntimeProtectionEnforcement();



        const decision =
            protection.evaluate(

                {
                    operation:
                        "runtime-operation",

                    critical:
                        false
                },

                {
                    mode:
                        "PROTECTED",

                    emergencyActive:
                        true,

                    authority:
                        "FOUNDER",

                    timestamp:
                        Date.now()
                }
            );



        if (
            decision.allowed
        ) {

            checks.push(
                "Runtime protection enforcement verified"
            );
        }



        return {

            success:
                checks.length === 2,

            checks

        };
    }
}