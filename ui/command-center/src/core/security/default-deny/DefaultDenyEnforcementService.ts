import type {
    DefaultDenyRequest,
    DefaultDenyResult
} from "./DefaultDenyTypes";


export class DefaultDenyEnforcementService {


    evaluate(
        request: DefaultDenyRequest
    ): DefaultDenyResult {


        const denied =
            (
                reason: string
            ): DefaultDenyResult => ({

                allowed:
                    false,

                reason,

                capability:
                    request.capability,

                resource:
                    request.resource,

                timestamp:
                    Date.now(),

            });


        if(
            !request.context
        ){

            return denied(
                "Default deny: security context is missing"
            );

        }


        if(
            request.context.status !==
            "VALID"
        ){

            return denied(
                "Default deny: security context is not valid"
            );

        }


        if(
            request.context.authentication.status !==
            "AUTHENTICATED"
        ){

            return denied(
                "Default deny: identity is not authenticated"
            );

        }


        if(
            request.context.session.status !==
            "ACTIVE"
        ){

            return denied(
                "Default deny: security session is not active"
            );

        }


        const hasCapability =
            request.context.authorization.capabilities.includes(
                request.capability
            );


        if(
            !hasCapability
        ){

            return denied(
                "Default deny: capability is not explicitly granted"
            );

        }


        return {

            allowed:
                true,

            reason:
                "Authorization explicitly granted",

            capability:
                request.capability,

            resource:
                request.resource,

            timestamp:
                Date.now(),

        };

    }

}


export const defaultDenyEnforcementService =
    new DefaultDenyEnforcementService();
