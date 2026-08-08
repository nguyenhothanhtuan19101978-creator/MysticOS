import {
    FounderEmergencyKeyAuthorityGateway
} from "../emergency/FounderEmergencyKeyAuthorityGateway";

import {
    FounderEmergencyCommandCenterAdapter
} from "../command/FounderEmergencyCommandCenterAdapter";


export interface FounderEmergencyCommandCenterTestResult {

    success: boolean;

    checks: string[];
}


export class FounderEmergencyCommandCenterIntegrationTest {


    run():
        FounderEmergencyCommandCenterTestResult {


        const checks: string[] = [];


        const request = {

            keyId:
                "founder-emergency-key-001",

            command:
                "PRESERVE_CONTINUITY" as const,

            mode:
                "ACTIVATED" as const,

            authority:
                "FOUNDER" as const,

            reason:
                "Protect MysticOS continuity",

            timestamp:
                Date.now()
        };



        const gateway =
            new FounderEmergencyKeyAuthorityGateway();



        const context =
            gateway.verify(
                request
            );


        if (
            context.verified
        ) {

            checks.push(
                "Emergency key authority verified"
            );
        }



        const adapter =
            new FounderEmergencyCommandCenterAdapter();



        const surfaceState =
            adapter.map(
                context
            );


        if (
            surfaceState.status ===
            "VERIFIED"
        ) {

            checks.push(
                "Command center surface connected"
            );
        }



        return {

            success:
                checks.length === 2,

            checks

        };
    }
}