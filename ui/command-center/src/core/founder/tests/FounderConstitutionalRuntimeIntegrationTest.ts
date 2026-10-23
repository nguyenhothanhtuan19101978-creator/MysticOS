import {
    FounderConstitutionalRuntimeBoundary
} from "../constitution/FounderConstitutionalRuntimeBoundary";

import {
    FounderConstitutionalAuthorityEvidenceLedger
} from "../constitution/FounderConstitutionalAuthorityEvidenceLedger";


export interface FounderConstitutionalRuntimeResult {

    success: boolean;

    checks: string[];
}



export class FounderConstitutionalRuntimeIntegrationTest {


    run():
        FounderConstitutionalRuntimeResult {


        const checks: string[] = [];



        const boundary =
            new FounderConstitutionalRuntimeBoundary();



        const decision =
            boundary.evaluate({

                founderAuthority:
                    true,

                constitutionValidated:
                    true,

                runtimeRequest:
                    "execute-runtime-operation",

                timestamp:
                    Date.now()
            });



        if (
            decision.allowed
        ) {

            checks.push(
                "Constitutional runtime boundary approved"
            );
        }



        const ledger =
            new FounderConstitutionalAuthorityEvidenceLedger();



        ledger.append({

            id:
                "constitutional-runtime-evidence-001",

            event:
                "RUNTIME_APPROVED",

            founderAuthority:
                "FOUNDER",

            constitutionValidated:
                true,

            runtimeAction:
                "execute-runtime-operation",

            result:
                "APPROVED",

            reason:
                decision.reason,

            timestamp:
                Date.now()
        });



        if (
            ledger.latest()
        ) {

            checks.push(
                "Constitutional evidence recorded"
            );
        }



        return {

            success:
                checks.length === 2,

            checks
        };
    }
}