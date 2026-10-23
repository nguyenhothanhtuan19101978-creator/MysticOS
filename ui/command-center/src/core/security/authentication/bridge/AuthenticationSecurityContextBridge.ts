import type {
    AuthenticationResult
} from "../AuthenticationTypes";

import type {
    SecurityContext
} from "../../context/SecurityContextTypes";


export class AuthenticationSecurityContextBridge {


    apply(
        context: SecurityContext,
        result: AuthenticationResult
    ): SecurityContext {


        const now =
            Date.now();


        if(
            !result.authenticated ||
            !result.identityId ||
            !result.authenticatedAt
        ){

            return {

                ...context,

                authentication: {

                    ...context.authentication,

                    status:
                        "UNAUTHENTICATED",

                },

                updatedAt:
                    now,

            };

        }


        if(
            context.identity &&
            context.identity.id !== result.identityId
        ){

            return {

                ...context,

                authentication: {

                    ...context.authentication,

                    status:
                        "UNAUTHENTICATED",

                },

                updatedAt:
                    now,

            };

        }


        return {

            ...context,

            authentication: {

                status:
                    "AUTHENTICATED",

                provider:
                    result.provider,

                authenticatedAt:
                    result.authenticatedAt,

            },

            updatedAt:
                now,

        };

    }

}


export const authenticationSecurityContextBridge =
    new AuthenticationSecurityContextBridge();