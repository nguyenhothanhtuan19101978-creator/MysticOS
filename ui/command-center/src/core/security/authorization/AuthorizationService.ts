import type {
    SecurityCapability
} from "../context/SecurityContextTypes";

import type {
    AuthorizationRequest,
    AuthorizationResult
} from "./AuthorizationTypes";


export class AuthorizationService {


    authorize(
        request: AuthorizationRequest
    ): AuthorizationResult {


        const timestamp =
            Date.now();


        if(
            !request.context
        ){

            return {

                allowed:
                    false,

                capability:
                    request.capability,

                resource:
                    request.resource,

                reason:
                    "Authorization denied: security context is missing",

                timestamp,

            };

        }


        if(
            request.context.status !==
            "VALID"
        ){

            return {

                allowed:
                    false,

                capability:
                    request.capability,

                resource:
                    request.resource,

                reason:
                    "Authorization denied: security context is not valid",

                timestamp,

            };

        }


        if(
            request.context.authentication.status !==
            "AUTHENTICATED"
        ){

            return {

                allowed:
                    false,

                capability:
                    request.capability,

                resource:
                    request.resource,

                reason:
                    "Authorization denied: identity is not authenticated",

                timestamp,

            };

        }


        if(
            request.context.session.status !==
            "ACTIVE"
        ){

            return {

                allowed:
                    false,

                capability:
                    request.capability,

                resource:
                    request.resource,

                reason:
                    "Authorization denied: security session is not active",

                timestamp,

            };

        }


        const capabilities:
            SecurityCapability[] =
            request.context.authorization.capabilities;


        if(
            !capabilities.includes(
                request.capability
            )
        ){

            return {

                allowed:
                    false,

                capability:
                    request.capability,

                resource:
                    request.resource,

                reason:
                    "Authorization denied: capability not granted",

                timestamp,

            };

        }


        return {

            allowed:
                true,

            capability:
                request.capability,

            resource:
                request.resource,

            reason:
                "Authorization granted",

            timestamp,

        };

    }

}


export const authorizationService =
    new AuthorizationService();