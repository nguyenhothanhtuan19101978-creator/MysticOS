import {
    FounderRuntimeAuthorityGateway
} from "../runtime/FounderRuntimeAuthorityGateway";

import {
    FounderRuntimeProtectionEnforcement
} from "../runtime/FounderRuntimeProtectionEnforcement";

import {
    FounderRuntimeGovernanceEvidenceLedger
} from "../runtime/FounderRuntimeGovernanceEvidenceLedger";


export interface FounderRuntimeLifecycleResult {

    success: boolean;

    checks: string[];
}



export class FounderRuntimeGovernanceFullLifecycleTest {


    run():
        FounderRuntimeLifecycleResult {


        const checks: string[] = [];



        const gateway =
            new FounderRuntimeAuthorityGateway();



        const authorization =
            gateway.authorize(

                {
                    action:
                        "runtime-execution",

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
                "Founder authority propagated"
            );
        }



        const enforcement =
            new FounderRuntimeProtectionEnforcement();



        const decision =
            enforcement.evaluate(

                {
                    operation:
                        "runtime-execution",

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
                "Protection policy evaluated"
            );
        }



        const ledger =
            new FounderRuntimeGovernanceEvidenceLedger();



        ledger.append({

            id:
                "runtime-evidence-001",

            event:
                "RUNTIME_ALLOWED",

            operation:
                "runtime-execution",

            result:
                "ALLOWED",

            authority:
                "FOUNDER",

            reason:
                decision.reason,

            timestamp:
                Date.now()
        });



        if (
            ledger.latest()
        ) {

            checks.push(
                "Runtime evidence recorded"
            );
        }



        return {

            success:
                checks.length === 3,

            checks

        };
    }
}