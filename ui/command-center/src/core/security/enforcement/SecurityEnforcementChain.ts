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


        if(
            !integrity.allowed
        ){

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


        return {

            allowed:
                capability.allowed,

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
