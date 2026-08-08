import {
    FounderEmergencyAuthorityKernel
} from "../emergency/FounderEmergencyAuthorityKernel";

import {
    FounderEmergencyProtectionDecisionEngine
} from "../emergency/FounderEmergencyProtectionDecisionEngine";

import {
    FounderEmergencyGovernanceBoundary
} from "../emergency/FounderEmergencyGovernanceBoundary";


export interface FounderEmergencyIntegrationResult {

    success: boolean;

    checks: string[];
}


export class FounderEmergencyProtectionIntegrationTest {


    run():
        FounderEmergencyIntegrationResult {


        const checks: string[] = [];


        const request = {

            id:
                "emergency-001",

            level:
                "CRITICAL" as const,

            reason:
                "Protect MysticOS continuity",

            requestedAction:
                "PRESERVE_CONTINUITY" as const,

            authority:
                "FOUNDER" as const,

            timestamp:
                Date.now()
        };



        const authorityKernel =
            new FounderEmergencyAuthorityKernel();



        const context =
            authorityKernel.validate(
                request
            );


        if (
            context.approved
        ) {

            checks.push(
                "Emergency authority validated"
            );
        }



        const decisionEngine =
            new FounderEmergencyProtectionDecisionEngine();



        const strategy =
            decisionEngine.evaluate(
                context
            );


        if (
            strategy.strategy ===
            "PRESERVE_CONTINUITY"
        ) {

            checks.push(
                "Protection strategy generated"
            );
        }



        const governance =
            new FounderEmergencyGovernanceBoundary();



        const result =
            governance.evaluate(
                strategy
            );


        if (
            result.allowed
        ) {

            checks.push(
                "Emergency governance accepted"
            );
        }



        return {

            success:
                checks.length === 3,

            checks

        };
    }
}