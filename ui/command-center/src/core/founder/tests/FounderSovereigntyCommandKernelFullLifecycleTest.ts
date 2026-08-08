import {
    FounderSovereigntyAuthorityValidationEngine
} from "../kernel/FounderSovereigntyAuthorityValidationEngine";

import {
    FounderSovereigntyCommandKernel
} from "../kernel/FounderSovereigntyCommandKernel";

import {
    FounderSovereigntyCommandEvidenceLedger
} from "../kernel/FounderSovereigntyCommandEvidenceLedger";

import {
    FounderSovereigntyCommandCenterSurface
} from "../kernel/FounderSovereigntyCommandCenterSurface";



export interface FounderSovereigntyLifecycleResult {

    success:
        boolean;


    checks:
        string[];
}



export class FounderSovereigntyCommandKernelFullLifecycleTest {


    run():
        FounderSovereigntyLifecycleResult {


        const checks: string[] = [];



        const validator =
            new FounderSovereigntyAuthorityValidationEngine();



        const validation =
            validator.validate({

                command:
                    "protect-mysticos-state",

                founderIdentityConfirmed:
                    true,

                sovereigntyTokenValid:
                    true,

                timestamp:
                    Date.now()
            });



        if (
            validation.valid
        ) {

            checks.push(
                "Founder authority validated"
            );
        }



        const kernel =
            new FounderSovereigntyCommandKernel();



        const decision =
            kernel.execute({

                command:
                    "protect-mysticos-state",

                domain:
                    "EMERGENCY",

                founderAuthorized:
                    validation.valid,

                timestamp:
                    Date.now()
            });



        if (
            decision.accepted
        ) {

            checks.push(
                "Founder command accepted by kernel"
            );
        }



        const ledger =
            new FounderSovereigntyCommandEvidenceLedger();



        ledger.append({

            id:
                "founder-command-evidence-001",

            event:
                "COMMAND_ACCEPTED",

            command:
                decision.command,

            domain:
                decision.domain,

            accepted:
                decision.accepted,

            reason:
                decision.reason,

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        });



        if (
            ledger.latest()
        ) {

            checks.push(
                "Command evidence recorded"
            );
        }



        const surface =
            new FounderSovereigntyCommandCenterSurface();



        const dashboard =
            surface.present(
                ledger.getAll()
            );



        if (
            dashboard.authority ===
            "FOUNDER"
        ) {

            checks.push(
                "Founder command surface connected"
            );
        }



        return {

            success:
                checks.length === 4,

            checks

        };
    }
}