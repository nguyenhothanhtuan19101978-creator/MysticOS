import {
    FounderEmergencyProtectionGateway
} from "../emergency/FounderEmergencyProtectionGateway";


import {
    FounderEmergencyProtectionEnforcement
} from "../emergency/FounderEmergencyProtectionEnforcement";


import {
    FounderEmergencyProtectionEvidenceLedger
} from "../emergency/FounderEmergencyProtectionEvidenceLedger";


import {
    FounderEmergencyProtectionCommandCenterSurface
} from "../emergency/FounderEmergencyProtectionCommandCenterSurface";



export interface FounderEmergencyProtectionLifecycleResult {

    success:
        boolean;


    checks:
        string[];

}



export class FounderEmergencyProtectionFullLifecycleTest {


    run():
        FounderEmergencyProtectionLifecycleResult {


        const checks: string[] = [];



        const gateway =
            new FounderEmergencyProtectionGateway();



        const gatewayDecision =
            gateway.authorize({

                action:
                    "protect-runtime-state",

                reason:
                    "Founder emergency protection request",

                emergencyApproved:
                    true,

                authority:
                    "FOUNDER",

                timestamp:
                    Date.now()
            });



        if (
            gatewayDecision.allowed
        ) {

            checks.push(
                "Emergency protection gateway approved"
            );
        }



        const enforcement =
            new FounderEmergencyProtectionEnforcement();



        const executionDecision =
            enforcement.evaluate({

                action:
                    gatewayDecision.action,

                gatewayApproved:
                    gatewayDecision.allowed,

                constitutionValidated:
                    true,

                authority:
                    "FOUNDER",

                timestamp:
                    Date.now()
            });



        if (
            executionDecision.allowed
        ) {

            checks.push(
                "Protection enforcement completed"
            );
        }



        const ledger =
            new FounderEmergencyProtectionEvidenceLedger();



        ledger.append({

            id:
                "emergency-protection-evidence-001",

            event:
                "PROTECTION_ENFORCED",

            action:
                executionDecision.action,

            status:
                executionDecision.status,

            reason:
                executionDecision.reason,

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        });



        if (
            ledger.latest()
        ) {

            checks.push(
                "Protection evidence stored"
            );
        }



        const surface =
            new FounderEmergencyProtectionCommandCenterSurface();



        const state =
            surface.present(
                ledger.getAll()
            );



        if (
            state.authority ===
            "FOUNDER"
        ) {

            checks.push(
                "Command center protection surface connected"
            );
        }



        return {

            success:
                checks.length === 4,

            checks

        };
    }
}