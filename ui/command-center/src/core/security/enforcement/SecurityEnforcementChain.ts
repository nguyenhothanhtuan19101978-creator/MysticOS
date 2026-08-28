
import type {
    SecurityEnforcementRequest,
    SecurityEnforcementResult
} from "./SecurityEnforcementTypes";

import {
    securityContextIntegrityGate
} from "../context/integrity/SecurityContextIntegrityGate";

import {
    capabilityGate
} from "../capability/CapabilityGate";

import {
    securityGovernanceDecisionService
} from "../governance/SecurityGovernanceDecisionService";


export class SecurityEnforcementChain {


    enforce(
        request:
            SecurityEnforcementRequest
    ):
        SecurityEnforcementResult {


        const timestamp =
            Date.now();


        const integrity =
            securityContextIntegrityGate.check(
                request.context
            );


        if (
            !integrity.allowed
        ) {

            return {

                allowed:
                    false,

                reason:
                    integrity.reason,

                capability:
                    request.capability,

                resource:
                    request.resource,

                contextId:
                    request.context?.contextId ??
                    null,

                identityId:
                    request.context?.identity?.id ??
                    null,

                timestamp,

                stage:
                    "INTEGRITY",

            };

        }


        const capability =
            capabilityGate.enforce({

                context:
                    request.context,

                capability:
                    request.capability,

                resource:
                    request.resource,

            });


        if (
            !capability.allowed
        ) {

            return {

                allowed:
                    false,

                reason:
                    capability.reason,

                capability:
                    request.capability,

                resource:
                    request.resource,

                contextId:
                    capability.contextId,

                identityId:
                    capability.identityId,

                timestamp:
                    capability.timestamp,

                stage:
                    "CAPABILITY",

            };

        }


        if (
            request.capability ===
            "MACHINE_INTERVENTION"
        ) {

            const governanceDecisionId =
                request.governanceDecisionId;


            if (
                !governanceDecisionId
            ) {

                const governanceRequest =
                    securityGovernanceDecisionService
                        .createDecision({

                            id:
                                crypto.randomUUID(),

                            signal: {

                                id:
                                    crypto.randomUUID(),

                                sourceEventId:
                                    `security-enforcement-${Date.now()}`,

                                level:
                                    "HIGH",

                                description:
                                    `Founder governance approval required for MACHINE_INTERVENTION on ${request.resource}`,

                                timestamp:
                                    Date.now(),

                            },

                            status:
                                "PENDING",

                            createdAt:
                                Date.now(),

                        });


                return {

                    allowed:
                        false,

                    reason:
                        "Awaiting Founder governance review",

                    capability:
                        request.capability,

                    resource:
                        request.resource,

                    contextId:
                        request.context?.contextId ??
                        null,

                    identityId:
                        request.context?.identity?.id ??
                        null,

                    timestamp,

                    stage:
                        "GOVERNANCE",

                    governanceRequestId:
                        governanceRequest.reviewRequest.id,

                };

            }


            const governanceDecision =
                securityGovernanceDecisionService
                    .getDecision(
                        governanceDecisionId
                    );


            if (
                !governanceDecision
            ) {

                return {

                    allowed:
                        false,

                    reason:
                        "Founder governance decision not found",

                    capability:
                        request.capability,

                    resource:
                        request.resource,

                    contextId:
                        request.context?.contextId ??
                        null,

                    identityId:
                        request.context?.identity?.id ??
                        null,

                    timestamp,

                    stage:
                        "GOVERNANCE",

                    governanceRequestId:
                        governanceDecisionId,

                };

            }


            if (
                governanceDecision.status !==
                "APPROVED"
            ) {

                return {

                    allowed:
                        false,

                    reason:
                        governanceDecision.rationale,

                    capability:
                        request.capability,

                    resource:
                        request.resource,

                    contextId:
                        request.context?.contextId ??
                        null,

                    identityId:
                        request.context?.identity?.id ??
                        null,

                    timestamp,

                    stage:
                        "GOVERNANCE",

                    governanceRequestId:
                        governanceDecision.reviewRequest.id,

                };

            }


            return {

                allowed:
                    true,

                reason:
                    "Approved by Founder governance",

                capability:
                    request.capability,

                resource:
                    request.resource,

                contextId:
                    request.context?.contextId ??
                    null,

                identityId:
                    request.context?.identity?.id ??
                    null,

                timestamp,

                stage:
                    "GOVERNANCE",

                governanceRequestId:
                    governanceDecision.reviewRequest.id,

            };

        }


        return {

            allowed:
                true,

            reason:
                capability.reason,

            capability:
                request.capability,

            resource:
                request.resource,

            contextId:
                capability.contextId,

            identityId:
                capability.identityId,

            timestamp:
                capability.timestamp,

            stage:
                "CAPABILITY",

        };

    }

}


export const securityEnforcementChain =
    new SecurityEnforcementChain();
