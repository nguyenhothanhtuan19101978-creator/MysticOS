import type {
    CapabilityGateRequest,
    CapabilityGateResult
} from "./CapabilityGateTypes";

import {
    defaultDenyEnforcementService
} from "../default-deny/DefaultDenyEnforcementService";

import {
    securityAudit
} from "../SecurityAudit";


export class CapabilityGate {


    enforce(
        request:
            CapabilityGateRequest
    ):
        CapabilityGateResult {


        const result =
            defaultDenyEnforcementService.evaluate(
                request
            );


        const context =
            request.context;


        const identityId =
            context?.identity?.id ??
            null;


        securityAudit.record({

            type:
                result.allowed
                    ? "access_granted"
                    : "access_denied",

            actorId:
                identityId ??
                "anonymous",

            description:
                `${request.capability} on ${request.resource}: ${result.reason}`,

        });


        return {

            allowed:
                result.allowed,

            capability:
                request.capability,

            resource:
                request.resource,

            reason:
                result.reason,

            contextId:
                context?.contextId ??
                null,

            identityId,

            timestamp:
                result.timestamp,

        };

    }

}


export const capabilityGate =
    new CapabilityGate();